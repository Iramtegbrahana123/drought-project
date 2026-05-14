@echo off
setlocal

echo Stopping Node.js, Python, and MongoDB processes...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM python.exe >nul 2>&1
taskkill /F /IM mongod.exe >nul 2>&1

echo Done.
pause

