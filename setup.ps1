# Housemate MVP Setup Script for Windows

Write-Host "🏠 Setting up Housemate MVP..." -ForegroundColor Cyan

# Check prerequisites
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker found: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not installed. Please install Docker from https://www.docker.com/" -ForegroundColor Red
    exit 1
}

# Start Docker services
Write-Host ""
Write-Host "Starting PostgreSQL and Redis..." -ForegroundColor Yellow
docker-compose up -d

# Wait for services to be ready
Write-Host "Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Setup backend
Write-Host ""
Write-Host "Setting up backend..." -ForegroundColor Yellow
Set-Location backend
Copy-Item .env.example .env
npm install
Write-Host "✅ Backend setup complete" -ForegroundColor Green

# Setup mobile app
Write-Host ""
Write-Host "Setting up mobile app..." -ForegroundColor Yellow
Set-Location ../mobile
Copy-Item .env.example .env
npm install
Write-Host "✅ Mobile app setup complete" -ForegroundColor Green

# Setup Git hooks
Write-Host ""
Write-Host "Setting up Git hooks..." -ForegroundColor Yellow
Set-Location ..
npx husky install
Write-Host "✅ Git hooks setup complete" -ForegroundColor Green

Write-Host ""
Write-Host "🎉 Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Configure environment variables in backend/.env and mobile/.env"
Write-Host "2. Start backend: cd backend; npm run dev"
Write-Host "3. Start mobile app: cd mobile; npm start"
Write-Host ""
Write-Host "Services running:" -ForegroundColor Cyan
Write-Host "- PostgreSQL: localhost:5432"
Write-Host "- Redis: localhost:6379"
Write-Host "- Backend API: http://localhost:3000"
