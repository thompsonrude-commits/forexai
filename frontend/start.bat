@echo off
echo Starting ForexAI Frontend...
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing dependencies...
  npm install
)
npm run dev
