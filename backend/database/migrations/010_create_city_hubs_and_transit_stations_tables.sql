-- Create city_hubs table for major job hubs
CREATE TABLE IF NOT EXISTS city_hubs (
  hub_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  hub_type VARCHAR(50) NOT NULL, -- 'business_district', 'tech_hub', 'downtown', etc.
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(50) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create transit_stations table for major transit hubs
CREATE TABLE IF NOT EXISTS transit_stations (
  station_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  station_type VARCHAR(50) NOT NULL, -- 'subway', 'train', 'bus', 'light_rail', etc.
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(50) NOT NULL,
  lines TEXT[], -- Array of line names/numbers
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for geospatial queries
CREATE INDEX IF NOT EXISTS idx_city_hubs_latitude ON city_hubs(latitude);
CREATE INDEX IF NOT EXISTS idx_city_hubs_longitude ON city_hubs(longitude);
CREATE INDEX IF NOT EXISTS idx_city_hubs_city ON city_hubs(city);
CREATE INDEX IF NOT EXISTS idx_transit_stations_latitude ON transit_stations(latitude);
CREATE INDEX IF NOT EXISTS idx_transit_stations_longitude ON transit_stations(longitude);
CREATE INDEX IF NOT EXISTS idx_transit_stations_city ON transit_stations(city);
CREATE INDEX IF NOT EXISTS idx_transit_stations_type ON transit_stations(station_type);
