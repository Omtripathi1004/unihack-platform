@echo off
title OmniData Enterprise MDM - Website & Backend Launcher
color 0B
echo ======================================================================
echo    OMNIDATA MASTER MDM - AUTOMATIC WEBSITE & FASTAPI LAUNCHER
echo ======================================================================
echo.
echo [*] Checking Python environment...
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [!] Python is not found in PATH! Please install Python 3.10+ and add it to PATH.
    pause
    exit /b 1
)

echo [*] Verifying Python requirements...
python -m pip install -r requirements.txt --quiet --disable-pip-version-check

echo [*] Starting FastAPI Backend + Next.js Website...
echo [*] The browser will open automatically once both services are ready!
echo.
python run_all.py

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [!] Server encountered an issue or was stopped.
    pause
)
