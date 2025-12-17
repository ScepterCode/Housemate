-- Create universities table for static data
CREATE TABLE universities (
  university_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  city VARCHAR(100),
  state VARCHAR(50),
  country VARCHAR(50) DEFAULT 'USA',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for universities table
CREATE INDEX idx_universities_latitude ON universities(latitude);
CREATE INDEX idx_universities_longitude ON universities(longitude);
CREATE INDEX idx_universities_name ON universities(name);
CREATE INDEX idx_universities_city ON universities(city);
CREATE INDEX idx_universities_state ON universities(state);
