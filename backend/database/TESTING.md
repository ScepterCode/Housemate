# Database Migration Testing Guide

This guide explains how to test the database migrations for the Housemate application.

## Prerequisites

Before testing migrations, ensure you have:

1. **Docker and Docker Compose** installed
   - Windows: [Docker Desktop for Windows](https://docs.docker.com/desktop/install/windows-install/)
   - macOS: [Docker Desktop for Mac](https://docs.docker.com/desktop/install/mac-install/)
   - Linux: [Docker Engine](https://docs.docker.com/engine/install/)

2. **Node.js 18+** installed

3. **Environment variables** configured (copy `.env.example` to `.env`)

## Testing Steps

### 1. Start Database Services

From the project root directory:

```bash
# Start PostgreSQL and Redis
docker compose up -d postgres redis

# Verify services are running
docker compose ps

# Check PostgreSQL logs
docker compose logs postgres
```

Expected output should show:
```
housemate-postgres  | database system is ready to accept connections
```

### 2. Verify Database Connection

```bash
# Test connection using psql
docker exec -it housemate-postgres psql -U postgres -d housemate_dev

# Inside psql, verify extensions
\dx

# You should see:
# - postgis
# - uuid-ossp
# - pgcrypto

# Exit psql
\q
```

### 3. Run Migrations

From the `backend` directory:

```bash
cd backend

# Install dependencies if not already done
npm install

# Run all migrations
npm run migrate:up
```

Expected output:
```
Found 9 pending migration(s)
Running migration: 001_create_users_table.sql
✓ Migration 001_create_users_table.sql completed
Running migration: 002_create_profiles_table.sql
✓ Migration 002_create_profiles_table.sql completed
...
All migrations completed successfully
```

### 4. Verify Tables Created

```bash
# Connect to database
docker exec -it housemate-postgres psql -U postgres -d housemate_dev

# List all tables
\dt

# You should see:
# - users
# - profiles
# - listings
# - listing_photos
# - conversations
# - messages
# - match_interactions
# - reports
# - universities
# - coworking_spaces
# - migrations

# Describe a table
\d users

# Check indexes
\di

# Exit
\q
```

### 5. Seed Static Data

```bash
# From backend directory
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

### 6. Verify Seed Data

```bash
# Connect to database
docker exec -it housemate-postgres psql -U postgres -d housemate_dev

# Check universities
SELECT name, city, state FROM universities ORDER BY state, city;

# Check coworking spaces
SELECT name, brand, city FROM coworking_spaces ORDER BY city;

# Test geospatial query - find universities in Boston area
SELECT 
  name,
  city,
  ST_Distance(
    location,
    ST_SetSRID(ST_MakePoint(-71.0589, 42.3601), 4326)::geography
  ) / 1609.34 AS distance_miles
FROM universities
WHERE ST_DWithin(
  location,
  ST_SetSRID(ST_MakePoint(-71.0589, 42.3601), 4326)::geography,
  16093.4  -- 10 miles
)
ORDER BY distance_miles;

# Exit
\q
```

### 7. Test Application Connection

```bash
# From backend directory
npm run dev

# In another terminal, test health endpoint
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

## Verification Checklist

Use this checklist to verify the migration was successful:

- [ ] PostgreSQL container is running
- [ ] Redis container is running
- [ ] PostGIS extension is enabled
- [ ] All 9 migrations executed successfully
- [ ] `migrations` table exists and has 9 records
- [ ] All 10 main tables exist (users, profiles, listings, etc.)
- [ ] Indexes are created on all tables
- [ ] Triggers are created (updated_at on users, profiles, listings)
- [ ] 16 universities are seeded
- [ ] 35+ coworking spaces are seeded
- [ ] Geospatial queries work correctly
- [ ] Application connects to database successfully

## Testing Geospatial Features

### Test Proximity Search

```sql
-- Find listings within 5 miles of MIT
SELECT 
  listing_id,
  address,
  rent,
  ST_Distance(
    location,
    ST_SetSRID(ST_MakePoint(-71.0942, 42.3601), 4326)::geography
  ) / 1609.34 AS distance_miles
FROM listings
WHERE ST_DWithin(
  location,
  ST_SetSRID(ST_MakePoint(-71.0942, 42.3601), 4326)::geography,
  8046.72  -- 5 miles in meters
)
ORDER BY distance_miles;
```

### Test University Search

```sql
-- Find all universities in Massachusetts
SELECT name, city, state
FROM universities
WHERE state = 'MA'
ORDER BY city;
```

### Test Coworking Space Search

```sql
-- Find WeWork locations in San Francisco
SELECT name, address, city
FROM coworking_spaces
WHERE brand = 'WeWork' AND city = 'San Francisco'
ORDER BY name;
```

## Rollback Testing

To test migration rollback:

```bash
# Rollback last migration
npm run migrate:down

# Verify in database
docker exec -it housemate-postgres psql -U postgres -d housemate_dev -c "SELECT * FROM migrations ORDER BY id DESC LIMIT 1;"

# Re-run migration
npm run migrate:up
```

## Common Issues and Solutions

### Issue: "relation does not exist"

**Solution:** Ensure migrations have been run:
```bash
npm run migrate:up
```

### Issue: "PostGIS extension not found"

**Solution:** The PostGIS Docker image should include the extension. Verify:
```bash
docker exec -it housemate-postgres psql -U postgres -d housemate_dev -c "SELECT PostGIS_Version();"
```

### Issue: "Connection refused"

**Solution:** Ensure PostgreSQL is running and accessible:
```bash
docker compose ps
docker compose logs postgres
```

Check `.env` file has correct `DATABASE_URL`:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/housemate_dev
```

### Issue: "Migration already executed"

**Solution:** Check migrations table:
```bash
docker exec -it housemate-postgres psql -U postgres -d housemate_dev -c "SELECT * FROM migrations;"
```

To reset (CAUTION: destroys all data):
```bash
# Stop containers
docker compose down

# Remove volumes
docker volume rm housemate_postgres_data

# Restart and re-run migrations
docker compose up -d postgres redis
npm run migrate:up
npm run seed
```

## Performance Testing

### Test Index Usage

```sql
-- Explain query plan for proximity search
EXPLAIN ANALYZE
SELECT * FROM listings
WHERE ST_DWithin(
  location,
  ST_SetSRID(ST_MakePoint(-71.0589, 42.3601), 4326)::geography,
  8046.72
);

-- Should show "Index Scan using idx_listings_location"
```

### Test Query Performance

```sql
-- Enable timing
\timing on

-- Test various queries
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM listings;
SELECT COUNT(*) FROM messages;

-- Test join performance
SELECT u.name, COUNT(l.listing_id) as listing_count
FROM users u
LEFT JOIN listings l ON u.user_id = l.user_id
GROUP BY u.user_id, u.name;
```

## Cleanup

To stop and remove all containers and data:

```bash
# Stop containers
docker compose down

# Remove volumes (WARNING: deletes all data)
docker compose down -v

# Remove images (optional)
docker rmi postgis/postgis:15-3.4 redis:7-alpine
```

## Next Steps

After successful migration testing:

1. Proceed to Task 3: Build authentication system
2. Create API endpoints that use these tables
3. Implement data validation and business logic
4. Add integration tests for database operations

## Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/15/)
- [PostGIS Documentation](https://postgis.net/documentation/)
- [Node.js pg Library](https://node-postgres.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
