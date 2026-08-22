@echo off
title OmniData Enterprise Master MDM - Production Deployment
color 0A
echo ======================================================================
echo    OMNIDATA ENTERPRISE MASTER MDM - PRODUCTION DEPLOYMENT SUITE
echo ======================================================================
echo.
echo Select your deployment target:
echo   [1] Vercel (Next.js Frontend Cloud Deployment)
echo   [2] Docker Container (Full-Stack Docker Compose)
echo   [3] Build & Run Local Production Bundle (Optimized next build + start)
echo   [4] Exit
echo.
set /p choice="Enter your choice [1-4]: "

if "%choice%"=="1" (
    echo.
    echo [*] Deploying Next.js frontend to Vercel...
    cd frontend
    npx vercel --prod
    cd ..
    pause
    exit /b 0
)

if "%choice%"=="2" (
    echo.
    echo [*] Building and running Docker container...
    docker compose up --build -d
    echo.
    echo [+] Deployment live in Docker!
    echo     Frontend : http://localhost:3000
    echo     Backend  : http://localhost:8000
    pause
    exit /b 0
)

if "%choice%"=="3" (
    echo.
    echo [*] Building optimized production build...
    cd frontend
    call npm run build
    cd ..
    echo [*] Starting Production Server...
    python run_all.py
    pause
    exit /b 0
)

echo Exiting...
