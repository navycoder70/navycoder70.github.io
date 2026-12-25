@echo off
cd /d "%~dp0"
start "" /b node server.cjs
timeout /t 2 >nul
start "" http://127.0.0.1:4578/
pause
