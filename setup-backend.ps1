# Backend Setup Script
# This script sets up the backend without requiring PostgreSQL to be installed first

Write-Host "=== Housemate Backend Setup ===" -ForegroundColor Cyan
Write-Host ""

$backendPath = "backend"

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($nodeVersion) {
    Write-Host "✓ Node.js $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Node.js not found. Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Red
    pause
    exit 1
}

# Install backend dependencies
Write-Host ""
Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
Push-Location $backendPath

if (Test-Path "node_modules") {
    Write-Host "Dependencies already installed. Skipping..." -ForegroundColor Gray
} else {
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to install dependencies" -ForegroundColor Red
        Pop-Location
        pause
        exit 1
    }
}

Write-Host "✓ Backend dependencies installed" -ForegroundColor Green
Pop-Location

# Check if .env exists
Write-Host ""
Write-Host "Checking environment configuration..." -ForegroundColor Yellow
if (Test-Path "$backendPath/.env") {
    Write-Host "✓ .env file exists" -ForegroundColor Green
} else {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    Copy-Item "$backendPath/.env.example" "$backendPath/.env"
    Write-Host "✓ .env file created" -ForegroundColor Green
}

Write-Host ""
Write-Host "=== Backend Setup Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Install PostgreSQL:" -ForegroundColor White
Write-Host "   Run: .\install-postgresql.ps1 (as Administrator)" -ForegroundColor Gray
Write-Host "   Or download from: https://www.postgresql.org/download/windows/" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Run database migrations:" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Gray
Write-Host "   npm run migrate" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Seed the database (optional):" -ForegroundColor White
Write-Host "   npm run seed" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Start the backend:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
pause
