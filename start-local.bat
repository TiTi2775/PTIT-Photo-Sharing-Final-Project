@echo off
REM Start the backend and frontend in separate terminal windows.
REM Make sure the MongoDB Community Server Windows service is already running.
start "PTIT Photo Sharing - Backend" cmd /k "cd /d ""%~dp0photo-sharing-server"" && npm start"
timeout /t 2 /nobreak >nul
start "PTIT Photo Sharing - Frontend" cmd /k "cd /d ""%~dp0photo-sharing-v1"" && npm start"
