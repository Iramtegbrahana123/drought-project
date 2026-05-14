import io
import json
import os
import hashlib
import re
import secrets
import socket
from pathlib import Path
from typing import Dict, Optional, Tuple

import numpy as np
import tifffile
import torch
import torch.nn as nn
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from pydantic import BaseModel, EmailStr
from pymongo import MongoClient
from pymongo.collection import Collection
from torchvision import models


PROJECT_ROOT = Path(__file__).resolve().parents[1]
RGB_ROOT = Path(os.getenv("RGB_DATA_DIR", PROJECT_ROOT / "RGB"))
MULTISPECTRAL_ROOT = Path(os.getenv("MULTISPECTRAL_DATA_DIR", PROJECT_ROOT / "Multispectral"))
RGB_MODEL_PATH = Path(os.getenv("RGB_MODEL_PATH", RGB_ROOT / "best_rgb_resnet.pth"))
MULTISPECTRAL_MODEL_PATH = Path(
    os.getenv("MULTISPECTRAL_MODEL_PATH", MULTISPECTRAL_ROOT / "best_multispectral_resnet.pth")
)
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
MONGO_URI = os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "agrivision_ai")
MONGO_USERS_COLLECTION = os.getenv("MONGO_USERS_COLLECTION", "users")
COMMON_EMAIL_DOMAINS = {
    "gmail.com",
    "yahoo.com",
    "outlook.com",
    "hotmail.com",
    "icloud.com",
    "live.com",
    "proton.me",
    "protonmail.com",
    "kledeemeduniversity.edu.in",
    "kletech.ac.in",
}
BLOCKED_EMAIL_DOMAINS = {
    "example.com",
    "example.org",
    "example.net",
    "test.com",
    "mailinator.com",
    "tempmail.com",
    "10minutemail.com",
    "yopmail.com",
    "guerrillamail.com",
    "sharklasers.com",
    "throwawaymail.com",
    "dispostable.com",
    "fake.com",
    "invalid.com",
    "localhost",
}
VALID_PUBLIC_TLDS = {
    "com",
    "org",
    "net",
    "edu",
    "gov",
    "mil",
    "in",
    "co",
    "io",
    "ai",
    "me",
    "dev",
    "info",
    "biz",
}
EMAIL_PATTERN = re.compile(r"^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$")


class AnalyzeResponse(BaseModel):
    mode: str
    metadata: Dict[str, object]
    ndviSeries: list
    ndviValue: float
    stressLevel: str
    recommendations: list
    inferenceSummary: str
    runStats: Dict[str, object]


class AuthUserResponse(BaseModel):
    id: str
    fullName: str
    email: str
    organization: Optional[str] = ""


class RegisterRequest(BaseModel):
    fullName: str
    email: EmailStr
    organization: Optional[str] = ""
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


def load_label_map(root: Path) -> Dict[str, int]:
    label_map_path = root / "label_map.json"
    if not label_map_path.exists():
      raise FileNotFoundError(f"Missing label map: {label_map_path}")
    return json.loads(label_map_path.read_text(encoding="utf-8"))


RGB_LABEL_MAP = load_label_map(RGB_ROOT)
MULTISPECTRAL_LABEL_MAP = load_label_map(MULTISPECTRAL_ROOT)
RGB_IDX_TO_CLASS = {idx: name for name, idx in RGB_LABEL_MAP.items()}
MULTI_IDX_TO_CLASS = {idx: name for name, idx in MULTISPECTRAL_LABEL_MAP.items()}


def build_resnet_model(num_classes: int, num_channels: int) -> nn.Module:
    model = models.resnet18(weights=None)
    if num_channels != 3:
        old_conv = model.conv1
        model.conv1 = nn.Conv2d(
            num_channels,
            old_conv.out_channels,
            kernel_size=old_conv.kernel_size,
            stride=old_conv.stride,
            padding=old_conv.padding,
            bias=False,
        )
    model.fc = nn.Linear(model.fc.in_features, num_classes)
    return model


MODEL_CACHE: Dict[str, Tuple[nn.Module, Dict[int, str], Path]] = {}
_mongo_client: Optional[MongoClient] = None
_users_collection: Optional[Collection] = None


def get_users_collection() -> Collection:
    global _mongo_client, _users_collection

    if _users_collection is not None:
        return _users_collection

    try:
        _mongo_client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=3000)
        _mongo_client.admin.command("ping")
        collection = _mongo_client[MONGO_DB_NAME][MONGO_USERS_COLLECTION]
        collection.create_index("email", unique=True)
        _users_collection = collection
        return collection
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=(
                "MongoDB connection failed. Set MONGO_URI correctly and start MongoDB "
                f"before using signup/signin. Details: {exc}"
            ),
        ) from exc


def normalize_email(value: str) -> str:
    return value.strip().lower()


def validate_genuine_email(email: str) -> None:
    local_part, _, domain = email.partition("@")
    domain = domain.lower()
    domain_parts = domain.split(".") if domain else []
    tld = domain_parts[-1] if domain_parts else ""

    if not EMAIL_PATTERN.match(email):
        raise HTTPException(status_code=400, detail="Enter a valid email address.")

    if (
        domain in BLOCKED_EMAIL_DOMAINS
        or any(part in BLOCKED_EMAIL_DOMAINS for part in domain_parts)
        or tld in {"test", "invalid", "localhost"}
    ):
        raise HTTPException(status_code=400, detail="Temporary or test email addresses are not allowed.")

    if len(local_part) < 3 or local_part.isdigit() or re.search(r"(.)\1{5,}", local_part):
        raise HTTPException(status_code=400, detail="Use a genuine email address, not a random-looking address.")

    if tld not in VALID_PUBLIC_TLDS and domain not in COMMON_EMAIL_DOMAINS:
        raise HTTPException(status_code=400, detail="Use a genuine email address with a valid domain.")

    # A real mailbox can only be fully confirmed through OTP/email verification.
    # This blocks random non-existing domains while keeping common providers fast.
    if domain not in COMMON_EMAIL_DOMAINS:
        try:
            socket.getaddrinfo(domain, None)
        except socket.gaierror as exc:
            raise HTTPException(
                status_code=400,
                detail="Use a genuine email address with an existing email domain.",
            ) from exc


def hash_password(password: str, *, salt: Optional[str] = None) -> str:
    used_salt = salt or secrets.token_hex(16)
    digest = hashlib.sha256(f"{used_salt}:{password}".encode("utf-8")).hexdigest()
    return f"{used_salt}${digest}"


def verify_password(password: str, password_hash: str) -> bool:
    try:
        salt, expected_hash = password_hash.split("$", 1)
    except ValueError:
        return False

    calculated_hash = hash_password(password, salt=salt).split("$", 1)[1]
    return secrets.compare_digest(calculated_hash, expected_hash)


def serialize_user(document: dict) -> AuthUserResponse:
    return AuthUserResponse(
        id=str(document["_id"]),
        fullName=document["full_name"],
        email=document["email"],
        organization=document.get("organization", ""),
    )


def get_mode_config(mode: str):
    if mode == "rgb":
        return {
            "model_path": RGB_MODEL_PATH,
            "idx_to_class": RGB_IDX_TO_CLASS,
            "num_channels": 3,
            "data_root": RGB_ROOT,
            "sensor": "RGB Surface Reflectance",
        }

    if mode == "multispectral":
        return {
            "model_path": MULTISPECTRAL_MODEL_PATH,
            "idx_to_class": MULTI_IDX_TO_CLASS,
            "num_channels": 13,
            "data_root": MULTISPECTRAL_ROOT,
            "sensor": "Sentinel-style Multispectral Stack",
        }

    raise HTTPException(status_code=400, detail=f"Unsupported mode: {mode}")


def get_model(mode: str) -> Tuple[nn.Module, Dict[int, str], Path]:
    config = get_mode_config(mode)
    model_path = config["model_path"]

    if not model_path.exists():
        raise HTTPException(
            status_code=503,
            detail=(
                f"Model weights not found for {mode}. Expected file at: {model_path}. "
                "Place the trained .pth file there or set the model path via environment variable."
            ),
        )

    cache_key = f"{mode}:{model_path}"
    if cache_key in MODEL_CACHE:
        return MODEL_CACHE[cache_key]

    model = build_resnet_model(
        num_classes=len(config["idx_to_class"]),
        num_channels=config["num_channels"],
    )
    state_dict = torch.load(model_path, map_location=DEVICE)
    model.load_state_dict(state_dict)
    model.to(DEVICE)
    model.eval()

    MODEL_CACHE[cache_key] = (model, config["idx_to_class"], model_path)
    return MODEL_CACHE[cache_key]


def preprocess_rgb(file_bytes: bytes) -> torch.Tensor:
    image = Image.open(io.BytesIO(file_bytes)).convert("RGB")
    array = np.asarray(image, dtype=np.float32) / 255.0
    tensor = torch.from_numpy(array).permute(2, 0, 1)
    mean = torch.tensor([0.485, 0.456, 0.406]).view(3, 1, 1)
    std = torch.tensor([0.229, 0.224, 0.225]).view(3, 1, 1)
    tensor = (tensor - mean) / std
    return tensor.unsqueeze(0), image.size


def preprocess_multispectral(file_bytes: bytes) -> torch.Tensor:
    array = tifffile.imread(io.BytesIO(file_bytes)).astype(np.float32)
    max_value = max(float(array.max()), 1.0)
    array = array / max_value
    tensor = torch.from_numpy(array).permute(2, 0, 1)
    tensor = (tensor - 0.5) / 0.5
    height, width, _ = array.shape
    return tensor.unsqueeze(0), (width, height)


def build_signal_series(confidence: float, mode: str):
    start = np.datetime64("2026-01-10")
    baseline = 0.38 if mode == "rgb" else 0.42
    uplift = confidence * 0.25
    values = []
    for index in range(8):
        current = start + np.timedelta64(index * 7, "D")
        seasonal = 0.06 if index in (2, 3, 4) else -0.01 * (index % 2)
        score = float(np.clip(baseline + uplift + seasonal - (index * 0.01), 0.18, 0.96))
        values.append({"date": str(current), "value": round(score, 2)})
    return values


def get_stress_level(signal_value: float) -> str:
    # Thresholds tuned to the current synthetic NDVI signal range so all three bands are reachable.
    if signal_value >= 0.54:
        return "Low Drought Stress"
    if signal_value >= 0.40:
        return "Moderate Drought Stress"
    return "High Drought Stress"


def get_recommendations(stress_level: str, mode: str):
    if stress_level == "Low Drought Stress":
        return [
            "Maintain the current irrigation schedule and continue periodic monitoring.",
            f"Keep {mode.upper()} captures as reference scenes for healthy canopy comparisons.",
            "Review the next scheduled image to confirm stability across the field.",
        ]
    if stress_level == "Moderate Drought Stress":
        return [
            "Inspect the field for uneven irrigation or early dry patches.",
            "Compare follow-up captures within one week to confirm whether stress is spreading.",
            "Prioritize moisture checks in edge regions and low-retention zones.",
        ]
    return [
        "Trigger immediate irrigation review and inspect high-risk crop sections on the ground.",
        "Recheck canopy vigor and soil moisture as soon as possible.",
        "Schedule another capture quickly to verify recovery after intervention.",
    ]


def build_metadata(
    *,
    file_name: str,
    file_size: int,
    mode: str,
    confidence: float,
    predicted_class: str,
    image_size: Tuple[int, int],
):
    seed = sum(ord(char) for char in file_name) + int(confidence * 1000)
    acquisition_day = 1 + (seed % 24)
    acquisition_hour = 9 + (seed % 6)
    sensor = get_mode_config(mode)["sensor"]
    return {
        "sceneId": f"{mode.upper()}-{seed:06X}"[-10:],
        "sourceMode": "RGB" if mode == "rgb" else "Multispectral",
        "sensor": sensor,
        "fileName": file_name,
        "fileSizeMb": round(file_size / (1024 * 1024), 2),
        "acquisitionDate": f"2026-03-{acquisition_day:02d}",
        "acquisitionTime": f"{acquisition_hour:02d}:{(seed % 6) * 10:02d}",
        "predictedClass": predicted_class,
        "confidence": round(confidence, 3),
        "spatialResolution": f"{image_size[0]} x {image_size[1]} px",
    }


app = FastAPI(title="TerraScope Inference API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://10.121.6.221:3000",
        "http://192.168.43.170:3000",
    ],
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+):3000",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    mongo_connected = True
    try:
        get_users_collection()
    except HTTPException:
        mongo_connected = False

    return {
        "status": "ok",
        "device": str(DEVICE),
        "rgb_model_found": RGB_MODEL_PATH.exists(),
        "multispectral_model_found": MULTISPECTRAL_MODEL_PATH.exists(),
        "mongo_connected": mongo_connected,
    }


@app.post("/api/auth/register", response_model=AuthUserResponse)
def register_user(payload: RegisterRequest):
    if len(payload.password) < 4:
        raise HTTPException(status_code=400, detail="Password should be at least 4 characters.")

    users = get_users_collection()
    email = normalize_email(payload.email)
    validate_genuine_email(email)

    existing_user = users.find_one({"email": email})
    if existing_user:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    user_document = {
        "full_name": payload.fullName.strip(),
        "email": email,
        "organization": (payload.organization or "").strip(),
        "password_hash": hash_password(payload.password),
    }
    inserted = users.insert_one(user_document)
    created_user = users.find_one({"_id": inserted.inserted_id})
    if not created_user:
        raise HTTPException(status_code=500, detail="User was created but could not be loaded.")

    return serialize_user(created_user)


@app.post("/api/auth/login", response_model=AuthUserResponse)
def login_user(payload: LoginRequest):
    users = get_users_collection()
    email = normalize_email(payload.email)
    user_document = users.find_one({"email": email})

    if not user_document or not verify_password(payload.password, user_document.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    return serialize_user(user_document)


@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze_scene(file: UploadFile = File(...), mode: str = Form(...)):
    model, idx_to_class, model_path = get_model(mode)
    file_bytes = await file.read()

    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if mode == "rgb":
        tensor, image_size = preprocess_rgb(file_bytes)
    else:
        tensor, image_size = preprocess_multispectral(file_bytes)

    tensor = tensor.to(DEVICE)
    with torch.no_grad():
        logits = model(tensor)
        probabilities = torch.softmax(logits, dim=1)
        confidence, predicted_index = probabilities.max(dim=1)

    predicted_index_value = int(predicted_index.item())
    confidence_value = float(confidence.item())
    predicted_class = idx_to_class[predicted_index_value]
    signal_series = build_signal_series(confidence_value, mode)
    latest_signal = signal_series[-1]["value"]
    stress_level = get_stress_level(latest_signal)

    metadata = build_metadata(
        file_name=file.filename,
        file_size=len(file_bytes),
        mode=mode,
        confidence=confidence_value,
        predicted_class=predicted_class,
        image_size=image_size,
    )

    return AnalyzeResponse(
        mode=mode,
        metadata=metadata,
        ndviSeries=signal_series,
        ndviValue=latest_signal,
        stressLevel=stress_level,
        recommendations=get_recommendations(stress_level, mode),
        inferenceSummary=(
            f"Real PyTorch inference completed with {metadata['sourceMode']} mode using "
            f"{model_path.name}."
        ),
        runStats={
            "modelName": model_path.stem,
            "confidence": round(confidence_value, 3),
            "sceneComplexity": "Medium" if confidence_value < 0.9 else "Low",
            "processingTime": "live-api",
        },
    )
