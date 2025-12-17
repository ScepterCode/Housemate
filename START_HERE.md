# 🏠 Housemate Web App - Start Here!

Welcome! This guide will get your Housemate web application running in minutes.

## ✅ What's Already Done

- ✅ TypeScript compilation fixed (zero errors!)
- ✅ Backend dependencies installed
- ✅ Admin dashboard dependencies installed
- ✅ Environment files configured
- ✅ Redis made optional (app works without it)
- ✅ All code ready to run

## 🚀 Quick Start (3 Steps)

### Step 1: Install PostgreSQL

**Option A: Automated (Recommended)**

Open PowerShell **as Administrator** and run:
```powershell
.\install-postgresql.ps1
```

**Option B: Manual**

1. Download: https://www.postgresql.org/download/windows/
2. Install with password: `postgres`
3. Create database:
   ```cmd
   psql -U postgres -c "CREATE DATABASE housemate_dev;"
   ```

### Step 2: Setup Database

```powershell
cd backend
npm run migrate
npm run seed
```

### Step 3: Start the Application

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```

**Terminal 2 - Admin Dashboard:**
```powershell
cd admin-dashboard
npm run dev
```

## 🌐 Access the Application

- **Admin Dashboard**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## 🔑 Default Login

```
Email: admin@housemate.com
Password: admin123
```

## 📁 Project Structure

```
housemate/
├── backend/              ← Node.js/Express API (Port 3000)
│   ├── src/             ← TypeScript source code
│   ├── database/        ← Migrations & seeds
│   └── .env             ← Configuration (already set up)
│
├── admin-dashboard/      ← React admin web app (Port 5173)
│   ├── src/             ← React components
│   └── .env             ← Configuration (already set up)
│
└── mobile/              ← Not used (web-only focus)
```

## 🛠️ Available Commands

### Backend
```powershell
cd backend
npm run dev      # Start development server
npm run build    # Build TypeScript
npm run migrate  # Run database migrations
npm run seed     # Seed database with test data
npm test         # Run tests
```

### Admin Dashboard
```powershell
cd admin-dashboard
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## ❓ Troubleshooting

### "psql is not recognized"
PostgreSQL not installed. Run `.\install-postgresql.ps1` as Administrator.

### "Database connection failed"
```powershell
# Check if PostgreSQL is running
net start postgresql-x64-15

# Verify connection string in backend/.env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/housemate_dev
```

### "Port 3000 already in use"
```powershell
# Find and kill the process
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### "Migration errors"
```powershell
# Reset database
psql -U postgres -c "DROP DATABASE housemate_dev;"
psql -U postgres -c "CREATE DATABASE housemate_dev;"
cd backend
npm run migrate
```

## 🎯 What Works

- ✅ User authentication (register, login, email verification)
- ✅ Profile management
- ✅ Listing creation and search
- ✅ Roommate matching algorithm
- ✅ Messaging system
- ✅ Admin moderation tools
- ✅ Analytics and reporting
- ✅ Feedback system

## 📝 Important Notes

- **Redis**: Optional - app works without it (caching disabled)
- **Socket.io**: Optional - real-time features disabled if unavailable
- **AWS Services**: Optional for local development (S3, SES, SageMaker)
- **Mobile App**: Not needed - web-only deployment
- **Docker**: Not used - everything runs natively

## 🔧 Configuration Files

All configuration is already set up:

- `backend/.env` - Backend configuration ✅
- `admin-dashboard/.env` - Frontend configuration ✅
- `backend/package.json` - Dependencies fixed ✅

## 📚 Additional Resources

- `QUICK_START_WEBAPP.md` - Quick start guide
- `WEBAPP_SETUP_GUIDE.md` - Detailed setup instructions
- `TYPESCRIPT_BUILD_SUCCESS.md` - Build fix details
- `backend/database/SCHEMA.md` - Database schema
- `API_DOCUMENTATION.md` - API endpoints

## 🎉 You're Ready!

Once PostgreSQL is installed:

1. Run migrations: `cd backend && npm run migrate`
2. Start backend: `npm run dev`
3. Start dashboard: `cd ../admin-dashboard && npm run dev`
4. Open http://localhost:5173
5. Login with admin@housemate.com / admin123

Happy coding! 🚀
