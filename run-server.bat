@echo off
title Campaign API (backend) - keep this window open
cd /d "%~dp0server"
echo Starting backend API on http://localhost:4000 ...
echo (Keep this window open while using the app.)
echo.
call npm run dev
echo.
echo *** The backend stopped. Read any error above. ***
pause
