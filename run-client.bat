@echo off
title Campaign Web (frontend) - keep this window open
cd /d "%~dp0client"
echo Starting frontend on http://localhost:5173 ...
echo (Keep this window open while using the app.)
echo.
call npm run dev
echo.
echo *** The frontend stopped. Read any error above. ***
pause
