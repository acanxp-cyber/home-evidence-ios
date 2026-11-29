@echo off
setlocal
cd /d "%~dp0"
if not exist node_modules (
  echo Installing Home Evidence preview dependencies...
  call npm install
)
start "Home Evidence Server" /min cmd /c "npm run dev"
timeout /t 4 /nobreak >nul
start "Home Evidence" http://localhost:4173
endlocal
