-- Create listing_photos table
CREATE TABLE IF NOT EXISTS listing_photos (
  photo_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(listing_id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on listing_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_listing_photos_listing_id ON listing_photos(listing_id);

-- Create index on display_order for sorting
CREATE INDEX IF NOT EXISTS idx_listing_photos_display_order ON listing_photos(listing_id, display_order);
