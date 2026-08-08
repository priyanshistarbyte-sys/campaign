@echo off
title AdLedger Campaign - launcher
cd /d "%~dp0"

echo ==================================================
echo   Starting AdLedger Campaign...
echo   Two windows will open (backend + frontend).
echo   KEEP BOTH OPEN while you use the app.
echo ==================================================
echo.

REM Launch backend and frontend in their own windows (simple, reliable)
start "Campaign API (backend)" "%~dp0run-server.bat"
start "Campaign Web (frontend)" "%~dp0run-client.bat"

echo Waiting for the servers to boot...
timeout /t 8 /nobreak >nul
start "" http://localhost:5173

echo.
echo Opened http://localhost:5173 in your browser.
echo If the page shows an error, wait 5 seconds and refresh.
echo To STOP the app: close the two server windows.
echo.
pause
