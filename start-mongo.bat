@echo off
setlocal

set "MONGO_BIN=C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe"

if not exist "%MONGO_BIN%" (
  echo MongoDB binary not found at:
  echo %MONGO_BIN%
  pause
  exit /b 1
)

echo Starting MongoDB...
"%MONGO_BIN%"

