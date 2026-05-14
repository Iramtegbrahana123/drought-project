@echo off
setlocal

cd /d C:\Users\HP\drought-project

echo Launching MongoDB, backend, and frontend...
start "MongoDB" cmd /k ""C:\Users\HP\drought-project\start-mongo.bat""
timeout /t 2 /nobreak >nul
start "Backend" cmd /k ""C:\Users\HP\drought-project\start-backend.bat""
timeout /t 2 /nobreak >nul
start "Frontend" cmd /k ""C:\Users\HP\drought-project\start-frontend.bat""

echo.
echo Dev environment started in 3 separate windows.
echo MongoDB, Backend, Frontend
echo.
pause

