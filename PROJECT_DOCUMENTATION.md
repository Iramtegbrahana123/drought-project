# AgriVisionAI Project Documentation

## 1. Project Overview

AgriVisionAI is a web-based drought stress monitoring system for crop lands. The project allows a user to upload RGB or multispectral satellite imagery, run AI-based analysis, view crop health results, and download a professional PDF report.

The main goal of the project is to support precision agriculture by detecting drought stress early using vegetation signals such as NDVI and machine learning predictions.

## 2. Problem Statement

Farmers and agricultural researchers need a faster way to understand crop health and identify drought stress. Manual field inspection takes time and may not cover large areas properly.

This project solves the problem by using uploaded crop imagery and AI inference to estimate vegetation health, drought stress level, model confidence, and useful recommendations.

## 3. Main Objectives

- Detect drought stress from crop imagery.
- Support both RGB images and multispectral TIFF files.
- Use trained PyTorch models for backend inference.
- Show analysis results in a dashboard.
- Display NDVI trends and health distribution charts.
- Save user-based analysis history.
- Generate a downloadable PDF report.
- Provide login and signup with stricter genuine email validation.

## 4. Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Recharts for visualization
- Lucide React for icons

### Backend

- FastAPI
- Python
- PyTorch
- Torchvision ResNet model
- NumPy
- Pillow
- Tifffile

### Database

- MongoDB for user account storage

### Model Files

- RGB model: `RGB/best_rgb_resnet.pth`
- Multispectral model: `Multispectral/best_multispectral_resnet.pth`

## 5. Main Features

## 5.1 User Authentication

The project includes signup and login pages. User details are stored through the backend using MongoDB.

Signup validates:

- Correct email format
- Genuine domain style
- Blocked temporary email providers
- Existing email domain
- Duplicate email prevention

Login checks the email and password against stored user data.

## 5.2 Upload Satellite Data

The upload page allows users to upload:

- RGB crop images
- Multispectral TIFF stacks

The user selects the analysis mode before sending the file to the backend model.

## 5.3 Backend AI Inference

The backend receives the uploaded file through the `/api/analyze` endpoint.

Processing steps:

1. Read the uploaded file.
2. Preprocess it based on mode.
3. Load the correct PyTorch model.
4. Run model inference.
5. Calculate prediction confidence.
6. Build NDVI time series.
7. Decide drought stress level.
8. Return recommendations and metadata.

## 5.4 Dashboard

The dashboard shows the latest saved analysis for the logged-in user.

It displays:

- NDVI value
- Stress level
- Model confidence
- Saved analysis count
- Backend health status
- NDVI time series chart
- Recommendations
- Recent analysis history

## 5.5 Visualization Page

The visualization page provides detailed charts based on saved analyses.

Charts include:

- NDVI analysis
- History overview
- Health distribution
- Stress trends

It also includes:

- Live Data button to load the latest saved analysis
- Refresh button to reload saved data
- Download PDF button to export report

## 5.6 PDF Report Download

The project generates a professional PDF report from the selected analysis.

The report includes:

- Branded header
- NDVI, stress level, and confidence summary cards
- Metadata table
- NDVI chart
- NDVI time series values
- Recommendations
- Inference summary
- Footer with page number

## 6. System Workflow

1. User opens the web application.
2. User signs up or logs in.
3. User uploads an RGB image or multispectral TIFF file.
4. Frontend sends the file to FastAPI backend.
5. Backend loads the correct model.
6. Model predicts crop health class and confidence.
7. Backend generates NDVI series, stress level, and recommendations.
8. Frontend saves the analysis for the current user.
9. Dashboard and visualization pages display the results.
10. User can download the report as PDF.

## 7. Project Structure

```text
drought-project/
  app/
    page.tsx
    login/
    register/
    upload/
    dashboard/
    visualization/
  backend/
    app.py
    requirements.txt
    README.md
  components/
    ui/
    navbar.tsx
    footer.tsx
    metric-card.tsx
  lib/
    analysis-store.ts
    auth-store.ts
    route-guard.ts
  RGB/
    best_rgb_resnet.pth
    label_map.json
  Multispectral/
    best_multispectral_resnet.pth
    label_map.json
  package.json
  next.config.mjs
```

## 8. Important Frontend Files

### `app/page.tsx`

Home page of the project. It explains the purpose of the application and provides navigation to start analysis or login.

### `app/upload/page.tsx`

Handles file upload, mode selection, file validation, and sends the selected file to the backend model.

### `app/dashboard/page.tsx`

Shows the main crop health dashboard with metric cards, charts, backend status, and recent analysis data.

### `app/visualization/page.tsx`

Shows detailed charts and handles PDF report generation.

### `app/login/page.tsx`

Allows existing users to sign in.

### `app/register/page.tsx`

Allows new users to create an account.

## 9. Important Backend File

### `backend/app.py`

This is the main FastAPI backend file.

It handles:

- Health check
- User registration
- User login
- Email validation
- Password hashing
- Model loading
- RGB preprocessing
- Multispectral preprocessing
- Image analysis
- Drought stress prediction response

## 10. API Endpoints

## 10.1 Health Check

```text
GET /api/health
```

Purpose:

- Checks backend status
- Checks model file availability
- Checks MongoDB connection

## 10.2 Register User

```text
POST /api/auth/register
```

Purpose:

- Creates a new user account
- Validates email
- Stores hashed password

## 10.3 Login User

```text
POST /api/auth/login
```

Purpose:

- Verifies user email and password
- Returns logged-in user details

## 10.4 Analyze Image

```text
POST /api/analyze
```

Purpose:

- Accepts uploaded image and analysis mode
- Runs AI model inference
- Returns drought stress analysis result

## 11. Analysis Output

The backend returns:

- Analysis mode
- Metadata
- NDVI time series
- Latest NDVI value
- Stress level
- Recommendations
- Inference summary
- Run statistics

Example stress levels:

- Low Drought Stress
- Moderate Drought Stress
- High Drought Stress

## 12. NDVI Explanation

NDVI stands for Normalized Difference Vegetation Index. It is used to understand vegetation health.

In general:

- Higher NDVI means healthier vegetation.
- Lower NDVI means weak vegetation or possible stress.
- A falling NDVI trend may indicate drought or poor crop condition.

In this project, NDVI values are shown as a time series so the user can understand crop health trends.

## 13. Drought Stress Logic

The project classifies stress level based on the latest vegetation signal.

Basic interpretation:

- Good vegetation signal means low drought stress.
- Medium vegetation signal means moderate drought stress.
- Weak vegetation signal means high drought stress.

The system also provides recommendations based on the stress level.

## 14. How to Run the Project

## 14.1 Install Frontend Dependencies

```powershell
npm install
```

## 14.2 Install Backend Dependencies

```powershell
pip install -r backend\requirements.txt
```

## 14.3 Start MongoDB

MongoDB must be running before signup and login can work.

Default MongoDB URL:

```text
mongodb://127.0.0.1:27017
```

## 14.4 Start Backend

```powershell
uvicorn backend.app:app --host 127.0.0.1 --port 8000 --reload
```

## 14.5 Start Frontend

```powershell
npm run dev
```

Frontend runs at:

```text
http://localhost:3000
```

Backend runs at:

```text
http://127.0.0.1:8000
```

## 15. Environment Variables

Optional environment variables:

```text
NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000
MONGO_URI=mongodb://127.0.0.1:27017
MONGO_DB_NAME=agrivision_ai
MONGO_USERS_COLLECTION=users
RGB_MODEL_PATH=RGB/best_rgb_resnet.pth
MULTISPECTRAL_MODEL_PATH=Multispectral/best_multispectral_resnet.pth
```

## 16. User Flow

```text
Signup/Login
    |
Upload Image
    |
Select RGB or Multispectral Mode
    |
Run Analysis
    |
View Dashboard
    |
Open Visualization
    |
Download PDF Report
```

## 17. Advantages

- Simple user interface
- Supports both RGB and multispectral data
- Uses real backend model inference
- Provides charts and visual reports
- Saves analysis history per user
- Helps identify drought stress early
- Useful for precision agriculture and crop monitoring

## 18. Limitations

- Real mailbox ownership is not fully verified because OTP/email verification is not implemented.
- Analysis depends on the quality of uploaded imagery.
- Model accuracy depends on the trained dataset and model weights.
- Saved analysis history is stored in browser local storage, so it is device/browser dependent.

## 19. Future Scope

- Add OTP-based email verification.
- Store analysis history in MongoDB instead of browser storage.
- Add map-based field location support.
- Add real satellite data integration.
- Improve model accuracy with larger datasets.
- Add role-based access for farmers, researchers, and admins.
- Add export options such as CSV and Excel.
- Add comparison between multiple fields.

## 20. Conclusion

AgriVisionAI is a practical drought stress monitoring project that combines satellite imagery, AI inference, NDVI trends, dashboard visualization, and PDF reporting. It helps users understand crop health quickly and supports better agricultural decision-making.

