@echo off
setlocal
set "NODE_OPTIONS="
set "NODE_PATH="
set "NODE_EXTRA_CA_CERTS="
set "NODE_TLS_REJECT_UNAUTHORIZED="
set "ELECTRON_RUN_AS_NODE="
set "NODE_V8_COVERAGE="
set "ATELIER=%LOCALAPPDATA%\T3Code-Melvyn\maintenance"
if not exist "%ATELIER%\node.exe" (
  echo Atelier n'est pas installe. Ouvre Installer.cmd d'abord.
  pause
  exit /b 1
)
"%ATELIER%\node.exe" --no-warnings "%ATELIER%\update.mts" launch
if errorlevel 1 (
  echo Ferme T3 Code, puis ouvre Changer-T3.cmd pour consulter le bilan.
  pause
  exit /b 1
)
