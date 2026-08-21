@echo off
echo ================================================================
echo   Launching OmniData MDM - Enterprise Next.js + FastAPI Platform
echo ================================================================
echo [1/2] Installing backend requirements...
python -m pip install -r requirements.txt

echo [2/2] Launching FastAPI Backend on http://127.0.0.1:8000 ...
start "OmniData Backend (FastAPI)" cmd /k "python run.py"

echo [3/3] Launching Next.js Frontend on http://localhost:3000 ...
cd frontend
start "OmniData Frontend (Next.js)" cmd /k "npm run dev"
cd ..

echo ================================================================
echo   OmniData AI Platform is starting!
echo   Frontend: http://localhost:3000
echo   Backend API: http://localhost:8000/docs
echo ================================================================
pause
