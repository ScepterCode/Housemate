# Quick Start - Housemate Web App

Get the Housemate web application running in 3 simple steps!

## Prerequisites

- ✅ Node.js 18+ installed
- ❌ PostgreSQL (we'll install this)

## Step 1: Install PostgreSQL

Run this command in PowerShell **as Administrator**:

```powershell
.\install-postgresql.ps1
```

This will:
- Install Chocolatey (package manager)
- Install PostgreSQL 15
- Create the `housemate_dev` database
- Set password to `postgres`

**Manual Installation Alternative:**
1. Download from https://www.postgresql.org/download/windows/
2. Install with password: `postgres`
3. Create database: `createdb housemate_dev`

## Step 2: Install Dependencies

```powershell
# Backend
cd backend
npm install

# Admin Dashboard
cd ../admin-dashboard
npm install
```

## Step 3: Start the Application

### Option A: Automated (Recommended)

```powershell
# From project root
.\start-webapp.ps1
```

This starts both backend and admin dashboard automatically!

### Option B: Manual

**Terminal 1 - Backend:**
```powershell
cd backend
npm run migrate  # Run once to set up database
npm run dev      # Start backend server
```

**Terminal 2 - Admin Dashboard:**
```powershell
cd admin-dashboard
npm run dev      # Start frontend
```

## Access the Application

- **Admin Dashboard**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## Default Login

After seeding the database:
```
Email: admin@housemate.com
Password: admin123
```

## Troubleshooting

### "psql is not recognized"
- PostgreSQL not installed or not in PATH
- Run `.\install-postgresql.ps1` as Administrator

### "Database connection failed"
- Check PostgreSQL is running: `net start postgresql-x64-15`
- Verify password in `backend/.env`

### "Port 3000 already in use"
```powershell
# Find and kill process
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

## What's Running?

- ✅ **Backend API** (Node.js/Express) - Port 3000
- ✅ **Admin Dashboard** (React/Vite) - Port 5173
- ✅ **PostgreSQL Database** - Port 5432
- ⚠️ **Redis** - Optional (caching disabled if not available)
- ⚠️ **Socket.io** - Optional (real-time features disabled if fails)

## Next Steps

1. Explore the admin dashboard at http://localhost:5173
2. Check API documentation at `API_DOCUMENTATION.md`
3. Review database schema at `backend/database/SCHEMA.md`
4. Start building features!

## Development Commands

```powershell
# Backend
cd backend
npm run dev      # Start dev server
npm run build    # Build TypeScript
npm run migrate  # Run migrations
npm run seed     # Seed database

# Admin Dashboard
cd admin-dashboard
npm run dev      # Start dev server
npm run build    # Build for production
```

## Project Focus

This setup focuses on the **web application** only:
- ✅ Backend API
- ✅ Admin Dashboard (React)
- ❌ Mobile app (suspended)
- ❌ Docker/containers (not used)

## Support

See `WEBAPP_SETUP_GUIDE.md` for detailed setup instructions and troubleshooting.
