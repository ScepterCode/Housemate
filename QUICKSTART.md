# Housemate MVP - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Prerequisites

Make sure you have installed:
- ✅ Node.js 18+ ([Download](https://nodejs.org/))
- ✅ Docker Desktop ([Download](https://www.docker.com/products/docker-desktop/))

### Step 2: Clone and Setup

```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd housemate-mvp

# Run automated setup
# On Windows:
.\setup.ps1

# On macOS/Linux:
chmod +x setup.sh
./setup.sh
```

### Step 3: Start Development

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Mobile App:**
```bash
cd mobile
npm start
```

**Terminal 3 - Docker Services:**
```bash
docker-compose up
```

### Step 4: Verify Setup

1. **Backend API**: Open http://localhost:3000/health
   - Should see: `{"status":"ok","timestamp":"..."}`

2. **Mobile App**: Follow Expo CLI instructions
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app

3. **Database**: Check PostgreSQL
   ```bash
   docker exec -it housemate-postgres psql -U postgres -d housemate_dev
   ```

4. **Cache**: Check Redis
   ```bash
   docker exec -it housemate-redis redis-cli ping
   ```
   - Should see: `PONG`

## 📁 Project Structure

```
housemate-mvp/
├── backend/          # Node.js/Express API
├── mobile/           # React Native app (Expo)
└── docker-compose.yml # PostgreSQL + Redis
```

## 🛠️ Common Commands

### Backend
```bash
cd backend
npm run dev      # Start dev server
npm test         # Run tests
npm run lint     # Check code quality
```

### Mobile
```bash
cd mobile
npm start        # Start Expo
npm run android  # Run on Android
npm run ios      # Run on iOS
npm test         # Run tests
```

### Docker
```bash
docker-compose up -d      # Start services
docker-compose down       # Stop services
docker-compose ps         # Check status
docker-compose logs       # View logs
```

## 🔧 Configuration

### Backend Environment (.env)
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/housemate_dev
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
PORT=3000
```

### Mobile Environment (.env)
```env
API_URL=http://localhost:3000/api/v1
```

## 📚 Documentation

- [Full Setup Guide](SETUP.md)
- [Project Structure](PROJECT_STRUCTURE.md)
- [Requirements](.kiro/specs/housemate-mvp/requirements.md)
- [Design](.kiro/specs/housemate-mvp/design.md)
- [Tasks](.kiro/specs/housemate-mvp/tasks.md)

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Check what's using the port
netstat -ano | findstr :3000  # Windows
lsof -i :3000                 # macOS/Linux

# Change port in backend/.env
PORT=3001
```

### Docker Services Won't Start
```bash
# Restart Docker Desktop
# Then try again:
docker-compose down
docker-compose up -d
```

### npm install Fails
```bash
# Clear cache and retry
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 🎯 Next Steps

1. ✅ Complete setup (you are here!)
2. 📖 Review [Requirements](.kiro/specs/housemate-mvp/requirements.md)
3. 🎨 Review [Design](.kiro/specs/housemate-mvp/design.md)
4. 📝 Check [Tasks](.kiro/specs/housemate-mvp/tasks.md)
5. 💻 Start implementing features!

## 💡 Tips

- Keep Docker services running while developing
- Use `npm run dev` for hot reload in backend
- Use Expo Go app for testing on real devices
- Run tests before committing: `npm test`
- Check code quality: `npm run lint`

## 🆘 Need Help?

- Check [SETUP.md](SETUP.md) for detailed instructions
- Review [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for architecture
- See troubleshooting section in [SETUP.md](SETUP.md)

---

**Ready to build? Start with Task 2: Database Schema!** 🚀
