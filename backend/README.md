# Backend Inference Setup

Run the real model backend from this folder.

## 1. Install dependencies

```powershell
pip install -r backend\requirements.txt
```

## 2. Place model files

Expected default paths:

- `RGB\best_rgb_resnet.pth`
- `Multispectral\best_multispectral_resnet.pth`

If your paths are different, set environment variables before starting:

```powershell
$env:RGB_MODEL_PATH="C:\path\to\best_rgb_resnet.pth"
$env:MULTISPECTRAL_MODEL_PATH="C:\path\to\best_multispectral_resnet.pth"
```

## 3. Start API

```powershell
uvicorn backend.app:app --host 127.0.0.1 --port 8000 --reload
```

## 4. Start frontend

```powershell
npm start
```

Frontend expects the API at `http://127.0.0.1:8000` by default.
