@echo off
setlocal

cd /d C:\Users\HP\drought-project
echo Starting FastAPI backend...
python -m uvicorn backend.app:app --host 0.0.0.0 --port 8000 --reload
