-- Enable PostGIS extension for geospatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Enable UUID extension for generating UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for additional cryptographic functions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create initial database schema
-- Tables will be created through migrations
-- This file ensures the database is properly initialized with required extensions

-- Verify extensions are installed
DO $$
BEGIN
  RAISE NOTICE 'PostGIS Version: %', PostGIS_Version();
  RAISE NOTICE 'PostgreSQL Version: %', version();
  RAISE NOTICE 'Database initialized successfully';
END $$;
