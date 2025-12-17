-- Create coworking_spaces table for static data
CREATE TABLE coworking_spaces (
  space_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  brand VARCHAR(100),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for coworking_spaces table
CREATE INDEX idx_coworking_spaces_latitude ON coworking_spaces(latitude);
CREATE INDEX idx_coworking_spaces_longitude ON coworking_spaces(longitude);
CREATE INDEX idx_coworking_spaces_name ON coworking_spaces(name);
CREATE INDEX idx_coworking_spaces_brand ON coworking_spaces(brand);
CREATE INDEX idx_coworking_spaces_city ON coworking_spaces(city);
CREATE INDEX idx_coworking_spaces_state ON coworking_spaces(state);
