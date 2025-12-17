# Housemate Web App Startup Script
# This script checks prerequisites and starts the backend and admin dashboard

Write-Host "=== Housemate Web App Startup ===" -ForegroundColor Cyan
Write-Host ""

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

# Check PostgreSQL
Write-Host "Checking PostgreSQL..." -ForegroundColor Yellow
$pgVersion = psql --version 2>$null
if ($pgVersion) {
    Write-Host "✓ PostgreSQL installed" -ForegroundColor Green
} else {
    Write-Host "✗ PostgreSQL not found" -ForegroundColor Red
    Write-Host ""
    Write-Host "To install PostgreSQL, run:" -ForegroundColor Yellow
    Write-Host "  .\install-postgresql.ps1" -ForegroundColor White
    Write-Host ""
    Write-Host "Or install manually from: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
    pause
    exit 1
}

# Check if backend dependencies are installed
Write-Host ""
Write-Host "Checking backend dependencies..." -ForegroundColor Yellow
if (Test-Path "backend/node_modules") {
    Write-Host "✓ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
    Push-Location backend
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to install backend dependencies" -ForegroundColor Red
        Pop-Location
        pause
        exit 1
    }
    Pop-Location
    Write-Host "✓ Backend dependencies installed" -ForegroundColor Green
}

# Check if admin dashboard dependencies are installed
Write-Host "Checking admin dashboard dependencies..." -ForegroundColor Yellow
if (Test-Path "admin-dashboard/node_modules") {
    Write-Host "✓ Admin dashboard dependencies installed" -ForegroundColor Green
} else {
    Write-Host "Installing admin dashboard dependencies..." -ForegroundColor Yellow
    Push-Location admin-dashboard
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to install admin dashboard dependencies" -ForegroundColor Red
        Pop-Location
        pause
        exit 1
    }
    Pop-Location
    Write-Host "✓ Admin dashboard dependencies installed" -ForegroundColor Green
}

# Check database connection
Write-Host ""
Write-Host "Testing database connection..." -ForegroundColor Yellow
$env:PGPASSWORD = "postgres"
$dbTest = psql -U postgres -d housemate_dev -c "SELECT 1;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Database connection successful" -ForegroundColor Green
} else {
    Write-Host "Database 'housemate_dev' not found. Creating..." -ForegroundColor Yellow
    psql -U postgres -c "CREATE DATABASE housemate_dev;" 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Database created" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to create database. Please check PostgreSQL is running." -ForegroundColor Red
        pause
        exit 1
    }
}

# Run migrations
Write-Host ""
Write-Host "Running database migrations..." -ForegroundColor Yellow
Push-Location backend
npm run migrate
if ($LASTEXITCODE -ne 0) {
    Write-Host "Note: Migrations may have already been run" -ForegroundColor Yellow
}
Pop-Location

Write-Host ""
Write-Host "=== Starting Services ===" -ForegroundColor Green
Write-Host ""
Write-Host "Backend will start on: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Admin Dashboard will start on: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow
Write-Host ""

# Start backend in background
Write-Host "Starting backend..." -ForegroundColor Yellow
$backendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    Set-Location backend
    npm run dev
}

Start-Sleep -Seconds 3

# Start admin dashboard in background
Write-Host "Starting admin dashboard..." -ForegroundColor Yellow
$dashboardJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    Set-Location admin-dashboard
    npm run dev
}

Write-Host ""
Write-Host "✓ Services started!" -ForegroundColor Green
Write-Host ""
Write-Host "Monitoring logs (Ctrl+C to stop)..." -ForegroundColor Yellow
Write-Host ""

# Monitor jobs
try {
    while ($true) {
        $backendOutput = Receive-Job -Job $backendJob 2>&1
        $dashboardOutput = Receive-Job -Job $dashboardJob 2>&1
        
        if ($backendOutput) {
            Write-Host "[BACKEND] $backendOutput" -ForegroundColor Blue
        }
        if ($dashboardOutput) {
            Write-Host "[DASHBOARD] $dashboardOutput" -ForegroundColor Magenta
        }
        
        Start-Sleep -Milliseconds 500
    }
} finally {
    Write-Host ""
    Write-Host "Stopping services..." -ForegroundColor Yellow
    Stop-Job -Job $backendJob, $dashboardJob
    Remove-Job -Job $backendJob, $dashboardJob
    Write-Host "✓ Services stopped" -ForegroundColor Green
}
