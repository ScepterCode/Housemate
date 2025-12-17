-- Create match_interactions table for ML training data
CREATE TABLE match_interactions (
  interaction_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  match_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  action VARCHAR(20) NOT NULL CHECK (action IN ('viewed', 'accepted', 'rejected', 'messaged')),
  compatibility_score DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for match_interactions table
CREATE INDEX idx_match_interactions_user_id ON match_interactions(user_id);
CREATE INDEX idx_match_interactions_match_user_id ON match_interactions(match_user_id);
CREATE INDEX idx_match_interactions_action ON match_interactions(action);
CREATE INDEX idx_match_interactions_created_at ON match_interactions(created_at DESC);
CREATE INDEX idx_match_interactions_user_pair ON match_interactions(user_id, match_user_id);
