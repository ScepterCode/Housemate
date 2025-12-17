#!/bin/bash

# Housemate MVP Setup Script

echo "🏠 Setting up Housemate MVP..."

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker from https://www.docker.com/"
    exit 1
fi

echo "✅ Prerequisites check passed"

# Start Docker services
echo ""
echo "Starting PostgreSQL and Redis..."
docker-compose up -d

# Wait for services to be ready
echo "Waiting for services to be ready..."
sleep 5

# Setup backend
echo ""
echo "Setting up backend..."
cd backend
cp .env.example .env
npm install
echo "✅ Backend setup complete"

# Setup mobile app
echo ""
echo "Setting up mobile app..."
cd ../mobile
cp .env.example .env
npm install
echo "✅ Mobile app setup complete"

# Setup Git hooks
echo ""
echo "Setting up Git hooks..."
cd ..
npx husky install
echo "✅ Git hooks setup complete"

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Configure environment variables in backend/.env and mobile/.env"
echo "2. Start backend: cd backend && npm run dev"
echo "3. Start mobile app: cd mobile && npm start"
echo ""
echo "Services running:"
echo "- PostgreSQL: localhost:5432"
echo "- Redis: localhost:6379"
echo "- Backend API: http://localhost:3000"
