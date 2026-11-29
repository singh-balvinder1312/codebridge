@echo off
REM Starts the Vite dev server in GitHub OAuth 2.0 mode on http://localhost:5173.
REM Requires backend\application-local.properties with your GitHub OAuth App client id/secret.
cd /d "%~dp0frontend"
if not exist node_modules call npm install
call npm run dev:oauth
