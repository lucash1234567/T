@echo off
echo Installing dependencies...
npm install
echo Starting Autonomous AI IDE Backend...
start /B node server.js
timeout /t 3 /nobreak > NUL
echo Opening IDE in default browser...
start http://127.0.0.1:3000
echo IDE is running! Close this window to stop the server.
pause