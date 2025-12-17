-- Create reports table
CREATE TABLE reports (
  report_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  reported_user_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
  listing_id UUID REFERENCES listings(listing_id) ON DELETE SET NULL,
  issue_type VARCHAR(50) NOT NULL CHECK (issue_type IN ('fraud', 'harassment', 'spam', 'inappropriate_content', 'other')),
  description TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'dismissed')),
  resolution_notes TEXT,
  resolved_by UUID REFERENCES users(user_id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP
);

-- Create indexes for reports table
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_reporter_user_id ON reports(reporter_user_id);
CREATE INDEX idx_reports_reported_user_id ON reports(reported_user_id);
CREATE INDEX idx_reports_listing_id ON reports(listing_id);
CREATE INDEX idx_reports_issue_type ON reports(issue_type);
CREATE INDEX idx_reports_created_at ON reports(created_at DESC);
