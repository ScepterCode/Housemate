# Database Seeding Guide

This guide explains how to seed the Housemate database with static data and test data.

## Overview

The database seeding process consists of two main scripts:

1. **seed.ts** - Seeds static reference data (universities, coworking spaces, city hubs, transit stations)
2. **seed-test-data.ts** - Seeds test users, profiles, listings, and conversations for development/testing

## Prerequisites

- PostgreSQL database running and accessible
- Database migrations completed (`npm run migrate`)
- Environment variables configured (`.env` file with `DATABASE_URL`)

## Static Data Seeding

The static data includes:
- **16 universities** across Boston, Austin, and San Francisco
- **33 coworking spaces** (WeWork, Regus, Spaces, etc.)
- **12 city hubs** (business districts, tech hubs)
- **18 transit stations** (MBTA, CapMetro, BART, Caltrain)

### Run Static Data Seed

```bash
cd backend
npm run seed
```

This will populate the following tables:
- `universities`
- `coworking_spaces`
- `city_hubs`
- `transit_stations`

## Test Data Seeding

The test data includes:
- **13 test users** (7 students, 6 young professionals)
- **13 user profiles** with varied preferences
- **10 test listings** across different price ranges and locations
- **5 test conversations** with multiple messages

### Test User Accounts

All test users have the password: `TestPass123!`

#### Students
- `emma.johnson@bu.edu` - Boston University, CS major
- `alex.chen@mit.edu` - MIT, Engineering, pet owner
- `sarah.martinez@harvard.edu` - Harvard, Biology, accessibility needs
- `jake.williams@utexas.edu` - UT Austin, Business, dog owner
- `maria.garcia@utexas.edu` - UT Austin, Psychology
- `david.kim@stanford.edu` - Stanford, CS
- `lisa.wong@berkeley.edu` - UC Berkeley, Data Science, cat owner

#### Young Professionals
- `michael.brown@email.com` - Finance, Boston Financial District
- `jennifer.lee@email.com` - Tech, Kendall Square
- `chris.taylor@email.com` - Tech, Downtown Austin
- `amanda.rodriguez@email.com` - Marketing, Austin Domain
- `ryan.patel@email.com` - Tech, SF SOMA
- `nicole.anderson@email.com` - Design, SF, cat owner

### Run Test Data Seed

```bash
cd backend
npm run seed:test
```

This will populate the following tables:
- `users` (with hashed passwords)
- `profiles` (with varied budgets, lifestyles, locations)
- `listings` (including sudo agent listings)
- `conversations`
- `messages`

## Seed Scripts in package.json

Add these scripts to `backend/package.json`:

```json
{
  "scripts": {
    "seed": "ts-node database/seed.ts",
    "seed:test": "ts-node database/seed-test-data.ts",
    "seed:all": "npm run seed && npm run seed:test"
  }
}
```

## Usage Workflow

### Initial Setup
```bash
# 1. Run migrations
npm run migrate

# 2. Seed static data
npm run seed

# 3. Seed test data (optional, for development)
npm run seed:test
```

### Reset and Reseed
```bash
# Drop and recreate database, then reseed
npm run db:reset
npm run migrate
npm run seed:all
```

## Test Data Features

### Varied User Profiles
- Different budget ranges ($600-$2500)
- Mixed smoking/pet preferences
- Various sleep habits (early_bird, night_owl, flexible)
- Accessibility requirements
- Different universities and industries

### Diverse Listings
- Price range: $850-$2200/month
- Different lease terms (semester, annual)
- Various amenities (wifi, gym, parking, pet-friendly)
- Sudo agent listings with lease transfers
- Locations across Boston, Austin, San Francisco

### Realistic Conversations
- Multiple message exchanges
- Different conversation stages (initial contact, detailed discussion)
- Mix of roommate searches and listing inquiries

## Verification

After seeding, verify the data:

```bash
# Check user count
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"

# Check profile count
psql $DATABASE_URL -c "SELECT COUNT(*) FROM profiles;"

# Check listing count
psql $DATABASE_URL -c "SELECT COUNT(*) FROM listings;"

# Check universities
psql $DATABASE_URL -c "SELECT name, city FROM universities ORDER BY city;"

# Check coworking spaces
psql $DATABASE_URL -c "SELECT name, brand, city FROM coworking_spaces ORDER BY city;"
```

## Notes

- Static data uses `ON CONFLICT DO NOTHING` to prevent duplicates
- Test users are created with `verified_email = true` and `verification_level = 'basic'`
- Test listings are auto-approved (`status = 'approved'`)
- All coordinates use WGS84 (SRID 4326) for PostGIS geography type
- Message timestamps are staggered to simulate realistic conversation flow

## Troubleshooting

### Connection Issues
- Verify `DATABASE_URL` in `.env` file
- Ensure PostgreSQL is running
- Check database credentials

### Duplicate Key Errors
- Run `npm run db:reset` to start fresh
- Or manually delete conflicting records

### PostGIS Errors
- Ensure PostGIS extension is installed: `CREATE EXTENSION IF NOT EXISTS postgis;`
- Check that geography columns are properly created in migrations
