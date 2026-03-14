@echo off
if not exist node_modules (
    echo Installing dependencies...
    npm install
)

if not exist .env (
    echo Error: .env file not found. Please run "node setup.mjs login" first.
    pause
    exit /b 1
)

npm start
pause
