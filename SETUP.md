# Setup Instructions

## Prerequisites

Before setting up the project, ensure you have the following installed:

1. **Node.js 18+** - [Download](https://nodejs.org/)
2. **npm** (comes with Node.js)
3. **Docker Desktop** - [Download](https://www.docker.com/products/docker-desktop/)
4. **Git** - [Download](https://git-scm.com/)

## Automated Setup

### On macOS/Linux:

```bash
chmod +x setup.sh
./setup.sh
```

### On Windows:

```powershell
.\setup.ps1
```

## Manual Setup

If the automated setup doesn't work, follow these steps:

### 1. Start Docker Services

Start PostgreSQL and Redis:

```bash
docker-compose up -d
```

Verify services are running:

```bash
docker-compose ps
```

You should see both `housemate-postgres` and `housemate-redis` running.

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Copy the environment file:

```bash
cp .env.example .env
```

Install dependencies:

```bash
npm install
```

The backend is now ready. You can start it with:

```bash
npm run dev
```

### 3. Mobile App Setup

Navigate to the mobile directory:

```bash
cd mobile
```

Copy the environment file:

```bash
cp .env.example .env
```

Install dependencies:

```bash
npm install
```

The mobile app is now ready. You can start it with:

```bash
npm start
```

### 4. Git Hooks Setup (Optional)

To enable pre-commit hooks for code quality:

```bash
npx husky install
```

## Verification

### Check Backend

1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Open your browser and visit: `http://localhost:3000/health`

   You should see:
   ```json
   {
     "status": "ok",
     "timestamp": "2024-01-15T10:30:00.000Z"
   }
   ```

### Check Mobile App

1. Start the mobile app:
   ```bash
   cd mobile
   npm start
   ```

2. Follow the Expo CLI instructions to:
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your phone

### Check Docker Services

Check PostgreSQL:

```bash
docker exec -it housemate-postgres psql -U postgres -d housemate_dev -c "SELECT version();"
```

Check Redis:

```bash
docker exec -it housemate-redis redis-cli ping
```

You should see `PONG` as the response.

## Troubleshooting

### Docker Services Won't Start

1. Make sure Docker Desktop is running
2. Check if ports 5432 and 6379 are available:
   ```bash
   # On Windows
   netstat -ano | findstr :5432
   netstat -ano | findstr :6379
   
   # On macOS/Linux
   lsof -i :5432
   lsof -i :6379
   ```
3. If ports are in use, stop the conflicting services or change ports in `docker-compose.yml`

### npm install Fails

1. Clear npm cache:
   ```bash
   npm cache clean --force
   ```

2. Delete `node_modules` and `package-lock.json`:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. Make sure you're using Node.js 18+:
   ```bash
   node --version
   ```

### Expo Won't Start

1. Make sure you have Expo CLI installed globally:
   ```bash
   npm install -g expo-cli
   ```

2. Clear Expo cache:
   ```bash
   cd mobile
   npx expo start -c
   ```

### Database Connection Issues

1. Check if PostgreSQL is running:
   ```bash
   docker-compose ps
   ```

2. Verify connection string in `backend/.env`:
   ```
   DATABASE_URL=postgresql://postgres:password@localhost:5432/housemate_dev
   ```

3. Test connection:
   ```bash
   docker exec -it housemate-postgres psql -U postgres -d housemate_dev
   ```

## Environment Configuration

### Backend (.env)

Key variables to configure:

- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - Secret key for JWT tokens (change in production!)
- `AWS_*` - AWS credentials (for later tasks)
- `GOOGLE_MAPS_API_KEY` - Google Maps API key (for later tasks)

### Mobile (.env)

Key variables to configure:

- `API_URL` - Backend API URL (default: `http://localhost:3000/api/v1`)

## Next Steps

After successful setup:

1. Review the [Requirements](.kiro/specs/housemate-mvp/requirements.md)
2. Review the [Design](.kiro/specs/housemate-mvp/design.md)
3. Check the [Tasks](.kiro/specs/housemate-mvp/tasks.md) for implementation plan
4. Start implementing features following the task list

## Development Workflow

1. Start Docker services: `docker-compose up -d`
2. Start backend: `cd backend && npm run dev`
3. Start mobile app: `cd mobile && npm start`
4. Make changes and test
5. Run tests: `npm test`
6. Run linting: `npm run lint`
7. Commit changes

## Stopping Services

To stop Docker services:

```bash
docker-compose down
```

To stop and remove volumes (⚠️ this will delete all data):

```bash
docker-compose down -v
```
