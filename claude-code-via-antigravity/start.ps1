if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Blue
    npm install
}

if (-not (Test-Path ".env")) {
    Write-Host "Error: .env file not found. Please run 'node setup.mjs login' first." -ForegroundColor Red
    exit 1
}

npm start
