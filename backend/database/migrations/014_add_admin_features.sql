-- Add admin action logging table
CREATE TABLE IF NOT EXISTS admin_actions (
  action_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES users(user_id),
  action_type VARCHAR(50) NOT NULL,
  target_user_id UUID REFERENCES users(user_id),
  target_listing_id UUID REFERENCES listings(listing_id),
  reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_actions_admin_id ON admin_actions(admin_id);
CREATE INDEX idx_admin_actions_created_at ON admin_actions(created_at);

-- Add messaging ban field to users
ALTER TABLE users ADD COLUMN IF NOT EXISTS messaging_banned BOOLEAN DEFAULT FALSE;

-- Add featured flag to listings
ALTER TABLE listings ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE;

-- Add feedback table
CREATE TABLE IF NOT EXISTS feedback (
  feedback_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id),
  feedback_type VARCHAR(50) NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  admin_response TEXT,
  responded_by UUID REFERENCES users(user_id),
  responded_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_type ON feedback(feedback_type);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);

-- Add is_deleted flag to messages
ALTER TABLE messages ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE;

-- Add target_conversation_id to reports
ALTER TABLE reports ADD COLUMN IF NOT EXISTS target_conversation_id UUID REFERENCES conversations(conversation_id);
ALTER TABLE reports ADD COLUMN IF NOT EXISTS target_type VARCHAR(20) DEFAULT 'user';
