@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\create_shortcut.ps1" >nul
if errorlevel 1 (
  echo Не удалось создать ярлык.
) else (
  echo Ярлык AI WorkStation.lnk создан на рабочем столе.
)
echo.
pause
