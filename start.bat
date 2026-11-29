@echo off
echo ============================================
echo   SwarCare - Healthcare Companion App
echo   Starting development servers...
echo ============================================
echo.

:: Start Backend
echo [1/2] Starting Backend (http://localhost:5000)...
start "SwarCare Backend" cmd /k "cd /d d:\SwarCare\backend && node server.js"

:: Wait 2 seconds
timeout /t 2 /nobreak >nul

:: Start Frontend
echo [2/2] Starting Frontend (http://localhost:5173)...
start "SwarCare Frontend" cmd /k "cd /d d:\SwarCare\frontend && npm run dev"

:: Wait and open browser
timeout /t 4 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo ============================================
echo   SwarCare is running!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:5000
echo   API:      http://localhost:5000/api/health
echo ============================================
echo.
echo Close the two server windows to stop SwarCare.
pause
