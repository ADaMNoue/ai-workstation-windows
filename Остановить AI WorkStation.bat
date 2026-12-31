@echo off
chcp 65001 >nul
setlocal
title AI WorkStation - остановка
for /f "usebackq delims=" %%P in (`powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\stop.ps1"`) do set "STOPPED_PORT=%%P"
if defined STOPPED_PORT (
  echo AI WorkStation остановлен ^(порт %STOPPED_PORT%^). Вкладку в браузере можно закрыть.
) else (
  echo Запущенный AI WorkStation не найден.
)
echo.
pause
