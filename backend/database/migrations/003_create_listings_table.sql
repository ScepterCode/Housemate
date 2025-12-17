-- Create listings table
CREATE TABLE listings (
  listing_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  rent INTEGER NOT NULL CHECK (rent > 0),
  utilities INTEGER DEFAULT 0,
  deposit INTEGER DEFAULT 0,
  lease_terms VARCHAR(20) NOT NULL CHECK (lease_terms IN ('short_term', 'semester', 'annual')),
  move_in_date DATE NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  address TEXT NOT NULL,
  amenities JSONB DEFAULT '[]',
  is_sudo_agent BOOLEAN DEFAULT FALSE,
  reason_leaving TEXT,
  lease_transferable BOOLEAN,
  description TEXT,
  video_url TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'inactive')),
  flagged BOOLEAN DEFAULT FALSE,
  flag_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for listings table
CREATE INDEX idx_listings_user_id ON listings(user_id);
CREATE INDEX idx_listings_latitude ON listings(latitude);
CREATE INDEX idx_listings_longitude ON listings(longitude);
CREATE INDEX idx_listings_rent ON listings(rent);
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_listings_move_in_date ON listings(move_in_date);
CREATE INDEX idx_listings_lease_terms ON listings(lease_terms);
CREATE INDEX idx_listings_is_sudo_agent ON listings(is_sudo_agent);
CREATE INDEX idx_listings_flagged ON listings(flagged);
CREATE INDEX idx_listings_created_at ON listings(created_at DESC);

-- Composite index for common search queries
CREATE INDEX idx_listings_status_rent ON listings(status, rent) WHERE status = 'approved';

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_listings_updated_at
  BEFORE UPDATE ON listings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
