# Database Migrations and Seeding

This directory contains database migrations, seed data, and initialization scripts for the Housemate application.

## Prerequisites

- PostgreSQL 15+ with PostGIS extension
- Node.js 18+
- Environment variables configured (see `.env.example`)

## Database Setup

### 1. Initialize Database

First, ensure PostgreSQL is running and create the database:

```bash
# Using psql
createdb housemate_dev

# Or using Docker Compose (from project root)
docker-compose up -d postgres
```

### 2. Initialize Extensions

Run the initialization script to enable required PostgreSQL extensions:

```bash
psql -d housemate_dev -f database/init.sql
```

This will enable:
- PostGIS (for geospatial queries)
- uuid-ossp (for UUID generation)
- pgcrypto (for cryptographic functions)

### 3. Run Migrations

Execute all pending migrations:

```bash
npm run migrate:up
```

This will create all database tables with proper indexes and constraints:
- `users` - User accounts and authentication
- `profiles` - User profile information
- `listings` - Apartment listings
- `listing_photos` - Photos for listings
- `conversations` - Chat conversations between users
- `messages` - Individual messages
- `match_interactions` - User interaction data for ML
- `reports` - User reports for moderation
- `universities` - Static university data
- `coworking_spaces` - Static coworking space data

### 4. Seed Static Data

Populate universities and coworking spaces:

```bash
npm run seed
```

This will insert:
- 16 universities across Boston, Austin, and San Francisco
- 35+ coworking spaces in the same cities

## Migration Commands

### Run Migrations

```bash
npm run migrate:up
```

Applies all pending migrations in order.

### Rollback Last Migration

```bash
npm run migrate:down
```

Rolls back the most recent migration (removes from migrations table).

**Note:** This simple implementation doesn't automatically revert schema changes. Manual cleanup may be required.

## Migration Files

Migrations are located in `database/migrations/` and are executed in alphabetical order:

1. `001_create_users_table.sql` - Users and authentication
2. `002_create_profiles_table.sql` - User profiles with geospatial support
3. `003_create_listings_table.sql` - Apartment listings
4. `004_create_listing_photos_table.sql` - Listing photos
5. `005_create_conversations_and_messages_tables.sql` - Messaging system
6. `006_create_match_interactions_table.sql` - ML training data
7. `007_create_reports_table.sql` - Moderation and reporting
8. `008_create_universities_table.sql` - University locations
9. `009_create_coworking_spaces_table.sql` - Coworking space locations

## Database Schema Overview

### Core Tables

**users**
- Primary authentication and user management
- Tracks verification status (email, student, premium)
- Supports both student and professional roles

**profiles**
- Extended user information
- Budget preferences, lifestyle choices
- Role-specific fields (university/major for students, industry/workplace for professionals)
- Geospatial workplace location

**listings**
- Apartment/room listings
- Geospatial location data for proximity searches
- Support for "sudo agent" lease transfers
- Moderation flags and status

### Messaging Tables

**conversations**
- One-to-one chat sessions
- Tracks last message timestamp

**messages**
- Individual messages within conversations
- Read/unread status tracking

### Supporting Tables

**listing_photos**
- Multiple photos per listing
- Display order management

**match_interactions**
- Logs user actions (viewed, accepted, rejected, messaged)
- Used for ML model training and improvement

**reports**
- User-generated reports for moderation
- Tracks resolution status and notes

**universities & coworking_spaces**
- Static location data
- Used for university-centric and workplace-centric searches

## Indexes

All tables include appropriate indexes for:
- Primary and foreign keys
- Frequently queried columns (status, dates, etc.)
- Geospatial queries (GIST indexes on geography columns)
- Composite indexes for common query patterns

## Geospatial Queries

The database uses PostGIS for location-based features:

```sql
-- Find listings within 5 miles of a point
SELECT * FROM listings
WHERE ST_DWithin(
  location,
  ST_SetSRID(ST_MakePoint(-71.0589, 42.3601), 4326)::geography,
  8046.72  -- 5 miles in meters
);

-- Calculate distance between two points
SELECT ST_Distance(
  ST_SetSRID(ST_MakePoint(-71.0589, 42.3601), 4326)::geography,
  location
) / 1609.34 AS distance_miles
FROM listings;
```

## Troubleshooting

### PostGIS Extension Not Found

```bash
# Install PostGIS (Ubuntu/Debian)
sudo apt-get install postgresql-15-postgis-3

# Install PostGIS (macOS with Homebrew)
brew install postgis
```

### Migration Fails

1. Check database connection string in `.env`
2. Ensure PostgreSQL is running
3. Verify extensions are installed
4. Check migration logs for specific errors

### Reset Database

To completely reset the database:

```bash
# Drop and recreate database
dropdb housemate_dev
createdb housemate_dev

# Re-run initialization and migrations
psql -d housemate_dev -f database/init.sql
npm run migrate:up
npm run seed
```

## Production Considerations

For production deployments:

1. Use managed PostgreSQL service (AWS RDS, etc.)
2. Enable automated backups
3. Set up read replicas for scaling
4. Configure connection pooling
5. Monitor query performance with EXPLAIN ANALYZE
6. Implement proper migration rollback procedures
7. Use environment-specific seed data
