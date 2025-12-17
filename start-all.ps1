# Start all Housemate services
Write-Host "🏠 Starting Housemate Services..." -ForegroundColor Cyan

# Start Backend
Write-Host "`n📡 Starting Backend API..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev"

# Wait a bit for backend to start
Start-Sleep -Seconds 3

# Start Admin Dashboard
Write-Host "🔧 Starting Admin Dashboard..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd admin-dashboard; npm run dev"

# Start User Web App
Write-Host "🌐 Starting User Web App..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd webapp; npm run dev"

Write-Host "`n✅ All services starting!" -ForegroundColor Green
Write-Host "`nAccess points:" -ForegroundColor Cyan
Write-Host "  User Web App:     http://localhost:3003" -ForegroundColor White
Write-Host "  Admin Dashboard:  http://localhost:3001" -ForegroundColor White
Write-Host "  Backend API:      http://localhost:3000" -ForegroundColor White
Write-Host "`nPress Ctrl+C in each window to stop services" -ForegroundColor Gray
