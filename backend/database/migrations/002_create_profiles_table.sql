-- Create profiles table
CREATE TABLE profiles (
  profile_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  age INTEGER CHECK (age >= 18 AND age <= 100),
  gender VARCHAR(20),
  pronouns VARCHAR(50),
  photo_url TEXT,
  budget_min INTEGER CHECK (budget_min > 0),
  budget_max INTEGER CHECK (budget_max >= budget_min),
  smoking BOOLEAN,
  pets_allowed BOOLEAN,
  sleep_habits VARCHAR(20) CHECK (sleep_habits IN ('night_owl', 'early_bird', 'flexible')),
  accessibility_needed BOOLEAN DEFAULT FALSE,
  
  -- Student-specific fields
  university VARCHAR(100),
  major VARCHAR(100),
  
  -- Professional-specific fields
  industry VARCHAR(100),
  workplace_latitude DECIMAL(10, 8),
  workplace_longitude DECIMAL(11, 8),
  
  bio TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for profiles table
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_budget ON profiles(budget_min, budget_max);
CREATE INDEX idx_profiles_university ON profiles(university);
CREATE INDEX idx_profiles_industry ON profiles(industry);
CREATE INDEX idx_profiles_workplace_lat ON profiles(workplace_latitude);
CREATE INDEX idx_profiles_workplace_lng ON profiles(workplace_longitude);
CREATE INDEX idx_profiles_age ON profiles(age);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
