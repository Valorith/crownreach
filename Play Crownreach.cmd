@echo off
setlocal
cd /d "%~dp0"
title Crownreach - Local Playtest
echo Opening your private Crownreach playtest...
where node.exe >nul 2>nul || goto :missing
node.exe -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)"
if errorlevel 1 goto :missing
if exist "play.mjs" goto :portable
if not exist "node_modules\miniflare\package.json" goto :missing
node.exe scripts\build-sites.mjs --unified
if errorlevel 1 goto :failed
set "entry=scripts\play-crownreach.mjs"
goto :play
:portable
set "entry=play.mjs"
:play
if /i "%~1"=="--smoke" (node.exe "%entry%" --smoke) else (node.exe "%entry%")
if errorlevel 1 goto :failed
exit /b 0
:missing
echo Crownreach needs Node 24 or newer and an installed Chrome or Edge browser.
echo Extract the full Windows playtest ZIP, or install the dependencies for the source checkout.
:failed
echo The playtest could not start or finish normally.
pause
exit /b 1
