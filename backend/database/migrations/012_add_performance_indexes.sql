-- Migration: Add performance indexes for frequently queried columns
-- This migration adds indexes to optimize common query patterns

-- Profiles table indexes
CREATE INDEX IF NOT EXISTS idx_profiles_budget_range ON profiles(budget_min, budget_max);
CREATE INDEX IF NOT EXISTS idx_profiles_lifestyle ON profiles(smoking, pets_allowed, sleep_habits);
CREATE INDEX IF NOT EXISTS idx_profiles_university ON profiles(university) WHERE university IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_profiles_industry ON profiles(industry) WHERE industry IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON profiles(created_at DESC);

-- Listings table indexes
CREATE INDEX IF NOT EXISTS idx_listings_rent_range ON listings(rent);
CREATE INDEX IF NOT EXISTS idx_listings_status_active ON listings(status) WHERE status = 'approved';
CREATE INDEX IF NOT EXISTS idx_listings_move_in_date ON listings(move_in_date);
CREATE INDEX IF NOT EXISTS idx_listings_lease_terms ON listings(lease_terms);
CREATE INDEX IF NOT EXISTS idx_listings_sudo_agent ON listings(is_sudo_agent) WHERE is_sudo_agent = true;
CREATE INDEX IF NOT EXISTS idx_listings_flagged ON listings(flagged) WHERE flagged = true;
CREATE INDEX IF NOT EXISTS idx_listings_user_status ON listings(user_id, status);

-- Composite index for common listing search patterns
CREATE INDEX IF NOT EXISTS idx_listings_search ON listings(status, rent, move_in_date) 
  WHERE status = 'approved';

-- Messages table indexes for conversation queries
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON messages(conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_unread ON messages(conversation_id, read) WHERE read = false;

-- Conversations table indexes
CREATE INDEX IF NOT EXISTS idx_conversations_user1 ON conversations(user1_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_user2 ON conversations(user2_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_last_message ON conversations(last_message_at DESC);

-- Match interactions table indexes for ML training data
CREATE INDEX IF NOT EXISTS idx_match_interactions_user_action ON match_interactions(user_id, action, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_match_interactions_pair ON match_interactions(user_id, match_user_id);
CREATE INDEX IF NOT EXISTS idx_match_interactions_created ON match_interactions(created_at DESC);

-- Reports table indexes for moderation
CREATE INDEX IF NOT EXISTS idx_reports_status_pending ON reports(status, created_at DESC) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_reports_reporter ON reports(reporter_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_reported_user ON reports(reported_user_id) WHERE reported_user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_reports_listing ON reports(listing_id) WHERE listing_id IS NOT NULL;

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_users_verified ON users(verified_email, verified_student);

-- Listing photos table index
CREATE INDEX IF NOT EXISTS idx_listing_photos_order ON listing_photos(listing_id, display_order);

-- Add comments for documentation
COMMENT ON INDEX idx_profiles_budget_range IS 'Optimizes roommate search by budget range';
COMMENT ON INDEX idx_profiles_lifestyle IS 'Optimizes lifestyle compatibility filtering';
COMMENT ON INDEX idx_listings_search IS 'Composite index for common listing search patterns';
COMMENT ON INDEX idx_messages_conversation_created IS 'Optimizes message history retrieval';
COMMENT ON INDEX idx_match_interactions_user_action IS 'Optimizes ML training data queries';

-- Analyze tables to update statistics
ANALYZE profiles;
ANALYZE listings;
ANALYZE messages;
ANALYZE conversations;
ANALYZE match_interactions;
ANALYZE reports;
ANALYZE users;

