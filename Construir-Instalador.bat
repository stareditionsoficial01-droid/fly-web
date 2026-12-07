@echo off
chcp 65001 >nul
where node >nul 2>nul
if errorlevel 1 (
  echo Instale o Node.js em https://nodejs.org e rode de novo.
  pause
  exit /b
)
call npm install
call npm run dist
echo.
echo Pronto! O instalador esta na pasta dist.
pause
