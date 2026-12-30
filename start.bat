@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js from nodejs.org first, then open this file again. & pause & exit /b)
start "" http://localhost:3000
node server.js
pause
