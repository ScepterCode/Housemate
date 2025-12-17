# Housemate Web App Setup Guide

This guide will help you run Housemate as a fully functional web application (backend + admin dashboard).

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+ (required)
- Redis (optional - caching will be disabled if not available)

## Step 1: Install PostgreSQL on Windows

### Option A: Using the Official Installer (Recommended)

1. **Download PostgreSQL**
   - Go to https://www.postgresql.org/download/windows/
   - Download the latest PostgreSQL 15.x installer
   - Run the installer

2. **Installation Settings**
   - Port: `5432` (default)
   - Password: Set to `postgres` (or remember your password)
   - Install all components (PostgreSQL Server, pgAdmin, Command Line Tools)

3. **Verify Installation**
   ```cmd
   psql --version
   ```

4. **Create Database**
   ```cmd
   # Connect to PostgreSQL
   psql -U postgres

   # In psql prompt:
   CREATE DATABASE housemate_dev;
   \q
   ```

### Option B: Using Chocolatey

```powershell
# Install Chocolatey if not installed
# Then install PostgreSQL
choco install postgresql15

# Start PostgreSQL service
net start postgresql-x64-15

# Create database
psql -U postgres -c "CREATE DATABASE housemate_dev;"
```

## Step 2: Set Up Backend

1. **Navigate to backend directory**
   ```cmd
   cd backend
   ```

2. **Install dependencies**
   ```cmd
   npm install
   ```

3. **Configure environment**
   - The `.env` file is already created
   - Update `DATABASE_URL` if you used a different password:
   ```
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/housemate_dev
   ```

4. **Run database migrations**
   ```cmd
   npm run migrate
   ```

5. **Seed the database (optional)**
   ```cmd
   npm run seed
   ```

6. **Start the backend server**
   ```cmd
   npm run dev
   ```

   The backend should start on http://localhost:3000

## Step 3: Set Up Admin Dashboard (Web Frontend)

1. **Open a new terminal and navigate to admin-dashboard**
   ```cmd
   cd admin-dashboard
   ```

2. **Install dependencies**
   ```cmd
   npm install
   ```

3. **Configure environment**
   ```cmd
   copy .env.example .env
   ```
   
   Edit `.env`:
   ```
   VITE_API_URL=http://localhost:3000/api/v1
   ```

4. **Start the development server**
   ```cmd
   npm run dev
   ```

   The admin dashboard should start on http://localhost:5173

## Step 4: Access the Application

1. **Admin Dashboard**: http://localhost:5173
2. **Backend API**: http://localhost:3000
3. **API Health Check**: http://localhost:3000/health

## Default Admin Credentials

After running the seed script, you can log in with:
- **Email**: admin@housemate.com
- **Password**: admin123

## Troubleshooting

### PostgreSQL Connection Error

**Error**: `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`

**Solution**: 
- Check your DATABASE_URL in `backend/.env`
- Ensure PostgreSQL is running: `net start postgresql-x64-15`
- Verify password is correct

### Port Already in Use

**Error**: `EADDRINUSE: address already in use :::3000`

**Solution**:
```cmd
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Migration Errors

**Error**: `relation "users" already exists`

**Solution**:
```cmd
# Drop and recreate database
psql -U postgres -c "DROP DATABASE housemate_dev;"
psql -U postgres -c "CREATE DATABASE housemate_dev;"
npm run migrate
```

## Project Structure

```
housemate/
├── backend/              # Node.js/Express API
│   ├── src/             # Source code
│   ├── database/        # Migrations and seeds
│   └── package.json
├── admin-dashboard/      # React admin web app
│   ├── src/             # Source code
│   └── package.json
└── mobile/              # React Native app (not used for web)
```

## Development Workflow

1. **Backend** (Terminal 1):
   ```cmd
   cd backend
   npm run dev
   ```

2. **Admin Dashboard** (Terminal 2):
   ```cmd
   cd admin-dashboard
   npm run dev
   ```

3. **Make changes** - Both servers support hot reload

## Available Scripts

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript
- `npm run migrate` - Run database migrations
- `npm run seed` - Seed database with test data
- `npm test` - Run tests

### Admin Dashboard
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Next Steps

1. ✅ Install PostgreSQL
2. ✅ Set up backend and run migrations
3. ✅ Set up admin dashboard
4. 🎯 Start developing!

## Features Available

- ✅ User authentication (register, login, email verification)
- ✅ Profile management
- ✅ Listing creation and search
- ✅ Roommate matching algorithm
- ✅ Messaging system
- ✅ Admin moderation tools
- ✅ Analytics and reporting
- ✅ Feedback system

## Notes

- Redis is optional - the app will work without it (caching disabled)
- Socket.io is optional - real-time features will be disabled if it fails
- AWS services (S3, SES, SageMaker) are optional for local development
- The mobile app is not needed for web-only deployment
