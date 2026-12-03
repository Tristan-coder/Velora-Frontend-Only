@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 24 LTS for Windows, then open this file again.
  pause
  exit /b 1
)
echo Open http://127.0.0.1:4180 in your browser.
echo Leave this window open while using VELORA.
node scripts\serve.mjs
if errorlevel 1 pause
