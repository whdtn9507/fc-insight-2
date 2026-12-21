@echo off
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0])>=24?0:1)" || (echo Install Node.js 24 or later. & pause & exit /b 1)
node server.mjs --open
if errorlevel 1 pause
