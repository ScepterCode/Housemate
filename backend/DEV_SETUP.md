# Backend Development Setup Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+
- Redis 7+
- Docker (optional, recommended)

## Quick Start with Docker (Recommended)

1. **Install Docker Desktop** (if not already installed)
   - Windows: https://docs.docker.com/desktop/install/windows-install/
   - Mac: https://docs.docker.com/desktop/install/mac-install/
   - Linux: https://docs.docker.com/desktop/install/linux-install/

2. **Start the development services**
   ```bash
   cd backend
   docker compose -f docker-compose.dev.yml up -d
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration (defaults should work for local dev)
   ```

5. **Run database migrations**
   ```bash
   npm run migrate
   ```

6. **Seed the database (optional)**
   ```bash
   npm run seed
   ```

7. **Start the development server**
   ```bash
   npm run dev
   ```

The server will start on http://localhost:3000

## Manual Setup (Without Docker)

### 1. Install PostgreSQL

**Windows:**
- Download from https://www.postgresql.org/download/windows/
- Install with default settings
- Set password to `postgres` for the postgres user
- Create database: `createdb housemate_dev`

**Mac (with Homebrew):**
```bash
brew install postgresql@15
brew services start postgresql@15
createdb housemate_dev
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo -u postgres createdb housemate_dev
```

### 2. Install Redis

**Windows:**
- Download from https://github.com/microsoftarchive/redis/releases
- Or use WSL2 and follow Linux instructions

**Mac (with Homebrew):**
```bash
brew install redis
brew services start redis
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
```

### 3. Configure Environment

Copy `.env.example` to `.env` and update the database connection string if needed:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/housemate_dev
```

### 4. Run Migrations and Start Server

```bash
npm install
npm run migrate
npm run dev
```

## TypeScript Build Status

✅ **All TypeScript compilation errors have been fixed!**

Run `npm run build` or `npx tsc --noEmit` to verify.

## Common Issues

### Database Connection Error
```
Error: SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string
```
**Solution:** Ensure PostgreSQL is running and the DATABASE_URL in `.env` is correct.

### Redis Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:6379
```
**Solution:** Ensure Redis is running. The server will continue without Redis but caching will be disabled.

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution:** Change the PORT in `.env` or stop the process using port 3000.

## Development Commands

```bash
# Start development server with hot reload
npm run dev

# Build TypeScript
npm run build

# Type check without building
npx tsc --noEmit

# Run migrations
npm run migrate

# Seed database
npm run seed

# Run tests
npm test

# Lint code
npm run lint
```

## Docker Commands

```bash
# Start services
docker compose -f docker-compose.dev.yml up -d

# Stop services
docker compose -f docker-compose.dev.yml down

# View logs
docker compose -f docker-compose.dev.yml logs -f

# Reset database (WARNING: deletes all data)
docker compose -f docker-compose.dev.yml down -v
docker compose -f docker-compose.dev.yml up -d
```

## Next Steps

1. Install Docker Desktop (recommended)
2. Run `docker compose -f docker-compose.dev.yml up -d`
3. Run `npm run migrate`
4. Run `npm run dev`
5. Server should start successfully on http://localhost:3000

## Current Status

- ✅ TypeScript compilation successful
- ⏳ Waiting for PostgreSQL and Redis to be available
- 📝 All code is ready to run once services are started
