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
title Atelier - Mes versions
:menu
echo.
echo   ATELIER   /   Mes versions
echo.
echo     C   Controler la version installee
echo     B   Voir le dernier bilan
echo     L   Lancer T3 Code
echo.
echo     Ferme T3 Code avant de changer d'interface.
echo     P   Activer Atelier ou reprendre une preparation
echo     O   Revenir a l'interface officielle
echo     Q   Quitter
echo.
"%SystemRoot%\System32\choice.exe" /c CBLPOQ /n /m "  Ton choix  "
if errorlevel 6 exit /b 0
if errorlevel 5 goto original
if errorlevel 4 goto custom
if errorlevel 3 goto launch
if errorlevel 2 goto report
"%ATELIER%\node.exe" --no-warnings "%ATELIER%\update.mts" check
goto menu
:report
"%ATELIER%\node.exe" --no-warnings "%ATELIER%\update.mts" report
goto menu
:launch
"%ATELIER%\node.exe" --no-warnings "%ATELIER%\update.mts" launch
if errorlevel 1 goto menu
exit /b 0
:original
"%ATELIER%\node.exe" --no-warnings "%ATELIER%\update.mts" original
goto menu
:custom
"%ATELIER%\node.exe" --no-warnings "%ATELIER%\update.mts" custom
goto menu
