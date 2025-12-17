# Database Setup - Quick Start Guide

Get your Housemate database up and running in 5 minutes!

## Prerequisites

- Docker Desktop installed and running
- Node.js 18+ installed
- Terminal/Command Prompt

## Step-by-Step Setup

### 1. Start Database (30 seconds)

```bash
# From project root directory
docker compose up -d postgres redis

# Wait for services to be healthy (check with)
docker compose ps
```

You should see both services with status "Up" and "healthy".

### 2. Install Dependencies (1 minute)

```bash
# Navigate to backend directory
cd backend

# Install packages
npm install
```

### 3. Configure Environment (30 seconds)

```bash
# Copy example environment file
cp .env.example .env

# The default values should work for local development
# DATABASE_URL=postgresql://postgres:password@localhost:5432/housemate_dev
```

### 4. Run Migrations (30 seconds)

```bash
# Execute all database migrations
npm run migrate:up
```

Expected output:
```
Found 9 pending migration(s)
Running migration: 001_create_users_table.sql
✓ Migration 001_create_users_table.sql completed
...
All migrations completed successfully
```

### 5. Seed Static Data (30 seconds)

```bash
# Populate universities and coworking spaces
npm run seed
```

Expected output:
```
Starting database seeding...
Seeding universities...
✓ Seeded 16 universities
Seeding coworking spaces...
✓ Seeded 35 coworking spaces
Database seeding completed successfully!
```

### 6. Verify Setup (30 seconds)

```bash
# Run verification script
npm run db:verify
```

You should see all checks passing with green checkmarks ✓.

### 7. Start Application (30 seconds)

```bash
# Start the development server
npm run dev
```

In another terminal, test the health endpoint:
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "database": "connected"
}
```

## That's It! 🎉

Your database is now ready with:
- ✅ 10 tables created
- ✅ 50+ indexes for performance
- ✅ PostGIS for geospatial queries
- ✅ 16 universities seeded
- ✅ 35+ coworking spaces seeded
- ✅ Application connected

## What's Next?

Now you can:
1. Explore the database using psql:
   ```bash
   docker exec -it housemate-postgres psql -U postgres -d housemate_dev
   ```

2. View example queries:
   ```bash
   cat database/queries.sql
   ```

3. Start building API endpoints that use these tables

4. Proceed to Task 3: Build authentication system

## Common Commands

```bash
# View database logs
docker compose logs postgres

# Stop services
docker compose down

# Restart services
docker compose restart postgres

# Reset database (WARNING: deletes all data)
docker compose down -v
docker compose up -d postgres redis
npm run migrate:up
npm run seed
```

## Troubleshooting

### "Connection refused"
- Ensure Docker is running: `docker compose ps`
- Check if port 5432 is available: `netstat -an | grep 5432`

### "Migration already executed"
- This is normal if you've run migrations before
- To reset: `docker compose down -v` then start over

### "PostGIS not found"
- The postgis/postgis:15-3.4 image includes PostGIS
- Verify: `docker exec -it housemate-postgres psql -U postgres -d housemate_dev -c "SELECT PostGIS_Version();"`

## Need Help?

- 📖 Full documentation: `database/README.md`
- 🧪 Testing guide: `database/TESTING.md`
- 📋 Implementation details: `database/IMPLEMENTATION_SUMMARY.md`
- 💬 Example queries: `database/queries.sql`

## Visual Verification

After setup, you should be able to run these queries:

```sql
-- Connect to database
docker exec -it housemate-postgres psql -U postgres -d housemate_dev

-- List all tables
\dt

-- Count records
SELECT 'users' as table_name, COUNT(*) FROM users
UNION ALL
SELECT 'universities', COUNT(*) FROM universities
UNION ALL
SELECT 'coworking_spaces', COUNT(*) FROM coworking_spaces;

-- Test geospatial query (find universities in Boston)
SELECT name, city FROM universities WHERE state = 'MA';

-- Exit
\q
```

Happy coding! 🚀
