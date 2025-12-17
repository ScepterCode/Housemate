-- Common Database Queries for Housemate Application
-- This file contains example queries for reference

-- ============================================
-- USER QUERIES
-- ============================================

-- Get user with profile
SELECT u.*, p.*
FROM users u
LEFT JOIN profiles p ON u.user_id = p.user_id
WHERE u.email = 'user@example.com';

-- Get all verified students
SELECT u.user_id, u.name, u.email, p.university, p.major
FROM users u
JOIN profiles p ON u.user_id = p.user_id
WHERE u.role = 'student' AND u.verified_student = TRUE;

-- ============================================
-- LISTING QUERIES
-- ============================================

-- Find listings within 5 miles of a location (Boston example)
SELECT 
  l.listing_id,
  l.rent,
  l.address,
  ST_Distance(
    l.location,
    ST_SetSRID(ST_MakePoint(-71.0589, 42.3601), 4326)::geography
  ) / 1609.34 AS distance_miles
FROM listings l
WHERE 
  l.status = 'approved'
  AND ST_DWithin(
    l.location,
    ST_SetSRID(ST_MakePoint(-71.0589, 42.3601), 4326)::geography,
    8046.72  -- 5 miles in meters
  )
ORDER BY distance_miles ASC
LIMIT 20;

-- Find listings near a university
SELECT 
  l.*,
  ST_Distance(l.location, u.location) / 1609.34 AS distance_miles
FROM listings l
CROSS JOIN universities u
WHERE 
  u.name = 'Harvard University'
  AND l.status = 'approved'
  AND ST_DWithin(l.location, u.location, 4828.03)  -- 3 miles
ORDER BY distance_miles ASC;

-- Find sudo agent listings
SELECT l.*, u.name as poster_name
FROM listings l
JOIN users u ON l.user_id = u.user_id
WHERE l.is_sudo_agent = TRUE AND l.status = 'approved'
ORDER BY l.created_at DESC;

-- Get listing with photos
SELECT 
  l.*,
  json_agg(
    json_build_object(
      'photo_id', lp.photo_id,
      'photo_url', lp.photo_url,
      'display_order', lp.display_order
    ) ORDER BY lp.display_order
  ) as photos
FROM listings l
LEFT JOIN listing_photos lp ON l.listing_id = lp.listing_id
WHERE l.listing_id = 'some-uuid'
GROUP BY l.listing_id;

-- ============================================
-- MATCHING QUERIES
-- ============================================

-- Find potential roommate matches based on budget overlap
SELECT 
  p2.user_id,
  u2.name,
  p2.budget_min,
  p2.budget_max,
  p2.smoking,
  p2.pets_allowed,
  p2.sleep_habits,
  -- Calculate budget overlap
  GREATEST(0, 
    LEAST(p1.budget_max, p2.budget_max) - 
    GREATEST(p1.budget_min, p2.budget_min)
  ) as budget_overlap
FROM profiles p1
CROSS JOIN profiles p2
JOIN users u2 ON p2.user_id = u2.user_id
WHERE 
  p1.user_id = 'current-user-uuid'
  AND p2.user_id != p1.user_id
  AND u2.is_active = TRUE
  -- Budget ranges overlap
  AND p1.budget_max >= p2.budget_min
  AND p1.budget_min <= p2.budget_max
  -- Lifestyle compatibility
  AND (p1.smoking = p2.smoking OR p1.smoking IS NULL OR p2.smoking IS NULL)
  AND (p1.pets_allowed = p2.pets_allowed OR p1.pets_allowed IS NULL OR p2.pets_allowed IS NULL)
ORDER BY budget_overlap DESC
LIMIT 10;

-- ============================================
-- MESSAGING QUERIES
-- ============================================

-- Get user's conversations with last message
SELECT 
  c.conversation_id,
  c.user1_id,
  c.user2_id,
  c.last_message_at,
  u.name as other_user_name,
  p.photo_url as other_user_photo,
  m.content as last_message,
  m.sender_id as last_message_sender,
  COUNT(CASE WHEN m2.read = FALSE AND m2.sender_id != 'current-user-uuid' THEN 1 END) as unread_count
FROM conversations c
JOIN users u ON (
  CASE 
    WHEN c.user1_id = 'current-user-uuid' THEN c.user2_id
    ELSE c.user1_id
  END = u.user_id
)
LEFT JOIN profiles p ON u.user_id = p.user_id
LEFT JOIN LATERAL (
  SELECT content, sender_id, created_at
  FROM messages
  WHERE conversation_id = c.conversation_id
  ORDER BY created_at DESC
  LIMIT 1
) m ON TRUE
LEFT JOIN messages m2 ON c.conversation_id = m2.conversation_id
WHERE c.user1_id = 'current-user-uuid' OR c.user2_id = 'current-user-uuid'
GROUP BY c.conversation_id, u.user_id, p.photo_url, m.content, m.sender_id
ORDER BY c.last_message_at DESC;

-- Get messages in a conversation
SELECT 
  m.message_id,
  m.sender_id,
  m.content,
  m.read,
  m.created_at,
  u.name as sender_name,
  p.photo_url as sender_photo
FROM messages m
JOIN users u ON m.sender_id = u.user_id
LEFT JOIN profiles p ON u.user_id = p.user_id
WHERE m.conversation_id = 'conversation-uuid'
ORDER BY m.created_at ASC;

-- ============================================
-- GEOSPATIAL QUERIES
-- ============================================

-- Find coworking spaces near a location
SELECT 
  cs.name,
  cs.brand,
  cs.address,
  ST_Distance(
    cs.location,
    ST_SetSRID(ST_MakePoint(-71.0589, 42.3601), 4326)::geography
  ) / 1609.34 AS distance_miles
FROM coworking_spaces cs
WHERE ST_DWithin(
  cs.location,
  ST_SetSRID(ST_MakePoint(-71.0589, 42.3601), 4326)::geography,
  8046.72  -- 5 miles
)
ORDER BY distance_miles ASC;

-- Calculate commute time estimate (straight-line distance as proxy)
SELECT 
  l.listing_id,
  l.address,
  u.name as university_name,
  ST_Distance(l.location, u.location) / 1609.34 AS distance_miles,
  -- Rough estimate: 3 mph walking speed
  (ST_Distance(l.location, u.location) / 1609.34 / 3.0 * 60) AS estimated_walk_minutes
FROM listings l
CROSS JOIN universities u
WHERE u.name = 'MIT' AND l.status = 'approved'
ORDER BY distance_miles ASC
LIMIT 10;

-- ============================================
-- MODERATION QUERIES
-- ============================================

-- Get flagged listings for review
SELECT 
  l.*,
  u.name as poster_name,
  u.email as poster_email,
  COUNT(lp.photo_id) as photo_count
FROM listings l
JOIN users u ON l.user_id = u.user_id
LEFT JOIN listing_photos lp ON l.listing_id = lp.listing_id
WHERE l.flagged = TRUE AND l.status = 'pending'
GROUP BY l.listing_id, u.user_id
ORDER BY l.created_at DESC;

-- Get pending reports
SELECT 
  r.*,
  u1.name as reporter_name,
  u2.name as reported_user_name,
  l.address as listing_address
FROM reports r
JOIN users u1 ON r.reporter_user_id = u1.user_id
LEFT JOIN users u2 ON r.reported_user_id = u2.user_id
LEFT JOIN listings l ON r.listing_id = l.listing_id
WHERE r.status = 'pending'
ORDER BY r.created_at DESC;

-- ============================================
-- ANALYTICS QUERIES
-- ============================================

-- User registration stats by role
SELECT 
  role,
  COUNT(*) as total_users,
  COUNT(CASE WHEN verified_email THEN 1 END) as verified_users,
  COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as new_this_week
FROM users
WHERE is_active = TRUE
GROUP BY role;

-- Listing stats by city
SELECT 
  l.address,
  COUNT(*) as total_listings,
  AVG(l.rent) as avg_rent,
  MIN(l.rent) as min_rent,
  MAX(l.rent) as max_rent,
  COUNT(CASE WHEN l.is_sudo_agent THEN 1 END) as sudo_agent_count
FROM listings l
WHERE l.status = 'approved'
GROUP BY l.address
ORDER BY total_listings DESC;

-- Match interaction stats
SELECT 
  action,
  COUNT(*) as count,
  AVG(compatibility_score) as avg_compatibility
FROM match_interactions
WHERE created_at >= NOW() - INTERVAL '30 days'
GROUP BY action
ORDER BY count DESC;

-- ============================================
-- MAINTENANCE QUERIES
-- ============================================

-- Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check index usage
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans,
  pg_size_pretty(pg_relation_size(indexrelid)) as index_size
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan ASC;

-- Vacuum and analyze (maintenance)
-- VACUUM ANALYZE users;
-- VACUUM ANALYZE profiles;
-- VACUUM ANALYZE listings;
-- VACUUM ANALYZE messages;
