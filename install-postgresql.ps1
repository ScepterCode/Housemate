# PostgreSQL Installation Script for Windows
# Run this script as Administrator

Write-Host "=== PostgreSQL Installation for Housemate ===" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: This script must be run as Administrator!" -ForegroundColor Red
    Write-Host "Right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    pause
    exit 1
}

# Check if Chocolatey is installed
Write-Host "Checking for Chocolatey..." -ForegroundColor Yellow
$chocoInstalled = Get-Command choco -ErrorAction SilentlyContinue

if (-not $chocoInstalled) {
    Write-Host "Chocolatey not found. Installing Chocolatey..." -ForegroundColor Yellow
    Set-ExecutionPolicy Bypass -Scope Process -Force
    [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
    Invoke-Expression ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
    
    # Refresh environment
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    
    Write-Host "✓ Chocolatey installed successfully" -ForegroundColor Green
} else {
    Write-Host "✓ Chocolatey is already installed" -ForegroundColor Green
}

# Install PostgreSQL
Write-Host ""
Write-Host "Installing PostgreSQL 15..." -ForegroundColor Yellow
choco install postgresql15 --params '/Password:postgres' -y

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ PostgreSQL installed successfully" -ForegroundColor Green
} else {
    Write-Host "✗ PostgreSQL installation failed" -ForegroundColor Red
    pause
    exit 1
}

# Refresh environment variables
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# Wait for PostgreSQL service to start
Write-Host ""
Write-Host "Starting PostgreSQL service..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Create database
Write-Host ""
Write-Host "Creating housemate_dev database..." -ForegroundColor Yellow

$env:PGPASSWORD = "postgres"
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -c "CREATE DATABASE housemate_dev;" 2>$null

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Database created successfully" -ForegroundColor Green
} else {
    Write-Host "Note: Database may already exist or will be created on first run" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Installation Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "PostgreSQL Details:" -ForegroundColor Cyan
Write-Host "  Host: localhost" -ForegroundColor White
Write-Host "  Port: 5432" -ForegroundColor White
Write-Host "  Username: postgres" -ForegroundColor White
Write-Host "  Password: postgres" -ForegroundColor White
Write-Host "  Database: housemate_dev" -ForegroundColor White
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. cd backend" -ForegroundColor White
Write-Host "  2. npm install" -ForegroundColor White
Write-Host "  3. npm run migrate" -ForegroundColor White
Write-Host "  4. npm run dev" -ForegroundColor White
Write-Host ""
pause
