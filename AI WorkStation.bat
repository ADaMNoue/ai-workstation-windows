@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
if not exist "%~dp0AI WorkStation.exe" (
  echo.
  echo [AI WorkStation] Не найден AI WorkStation.exe рядом с этим файлом.
  echo.
  pause
  exit /b 1
)
start "" "%~dp0AI WorkStation.exe"
exit /b 0
