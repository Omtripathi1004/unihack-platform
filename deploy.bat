@echo off
echo ================================================================
echo   OmniData Enterprise Master MDM - Vercel Deployment Launcher
echo ================================================================
echo.
echo [1/2] Navigating to Next.js frontend directory...
cd frontend

echo [2/2] Launching Vercel Deployment Assistant...
echo.
echo Please follow the on-screen prompts to log in (if not already logged in)
echo and select your deployment scope.
echo.
npx vercel --prod

echo.
echo ================================================================
echo   Deployment Process Completed!
echo ================================================================
pause
