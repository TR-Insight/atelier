@echo off
setlocal
set "NODE_OPTIONS="
set "NODE_PATH="
set "NODE_EXTRA_CA_CERTS="
set "NODE_TLS_REJECT_UNAUTHORIZED="
set "ELECTRON_RUN_AS_NODE="
set "NODE_V8_COVERAGE="
set "ATELIER=%LOCALAPPDATA%\T3Code-Melvyn\maintenance"
title Atelier - Installation
echo.
echo   ATELIER   /   Installation pour Windows x64
echo.
"%SystemRoot%\System32\where.exe" node.exe >nul 2>nul
if errorlevel 1 (
  echo Installe Node.js LTS avec npm, puis reouvre ce fichier.
  pause
  exit /b 1
)
node.exe --no-warnings "%~dp0src\bootstrap.mts"
set "result=%errorlevel%"
echo.
if not "%result%"=="0" echo Consulte docs\depannage.md pour reprendre l'installation.
pause
exit /b %result%
