# Implementation Plan

- [x] 1. Set up project structure and development environment



  - Initialize backend Node.js/Express project with TypeScript configuration
  - Initialize React Native mobile app with Expo and TypeScript
  - Configure ESLint, Prettier, and Git hooks for code quality
  - Set up environment variable management (.env files)
  - Create Docker Compose configuration for local PostgreSQL and Redis
  - _Requirements: 21, 22_
-

- [x] 2. Implement database schema and migrations

  - Create PostgreSQL database schema for users, profiles, listings, messages, reports tables
  - Write migration scripts for all database tables with proper indexes
  - Add PostGIS extension for geospatial queries
  - Create seed data for universities and coworking spaces static tables
  - _Requirements: 1, 2, 3, 10, 15, 17, 22_

- [x] 3. Build authentication system


- [x] 3.1 Implement user registration API
  - Create POST /api/v1/auth/register endpoint with email/password validation
  - Implement password hashing using bcrypt with 12 salt rounds
  - Generate email verification tokens and send confirmation emails via AWS SES
  - _Requirements: 1_

- [x] 3.2 Implement email verification flow


  - Create GET /api/v1/auth/verify-email endpoint to handle verification links
  - Update user verified_email status in database
  - Implement resend verification email endpoint
  - _Requirements: 1_

- [x] 3.3 Implement login and JWT token generation


  - Create POST /api/v1/auth/login endpoint with credential validation
  - Generate JWT access tokens with 24-hour expiration
  - Implement JWT middleware for protected routes
  - _Requirements: 1, 22_

- [x] 3.4 Build authentication screens in mobile app


  - Create Welcome, Login, and Register screens with React Native
  - Implement form validation for email format and password strength
  - Add error handling and loading states
  - Store JWT tokens securely using AsyncStorage
  - _Requirements: 1, 21_


- [x] 4. Implement user profile management




- [x] 4.1 Create profile API endpoints


  - Implement POST /api/v1/profiles endpoint to create user profiles
  - Implement GET /api/v1/profiles/:userId endpoint to retrieve profiles
  - Implement PUT /api/v1/profiles/:userId endpoint to update profiles
  - Add input validation for age, budget, lifestyle preferences using Joi
  - _Requirements: 3_

- [x] 4.2 Implement photo upload functionality


  - Create PATCH /api/v1/profiles/:userId/photo endpoint with Multer
  - Integrate AWS S3 for photo storage with 5MB size limit
  - Generate presigned URLs for secure uploads
  - Validate JPEG/PNG formats and compress images
  - _Requirements: 3_

- [x] 4.3 Implement student verification


  - Create POST /api/v1/profiles/:userId/verify-student endpoint
  - Validate .edu email addresses for student role
  - Send verification link and update verified_student status
  - Display "Verified Student" badge on profiles
  - _Requirements: 2_

- [x] 4.4 Build profile creation and edit screens


  - Create multi-step profile form in React Native with role-specific fields
  - Implement student fields (university dropdown, major input)
  - Implement professional fields (industry dropdown, workplace location)
  - Add accessibility preferences checkbox
  - Implement photo picker and upload with progress indicator
  - _Requirements: 3, 4, 21_

- [-] 5. Build roommate matching system
- [x] 5.1 Implement compatibility scoring algorithm


  - Write calculateBudgetScore function with overlap calculation
  - Write calculateLifestyleScore function for smoking, pets, sleep habits
  - Write calculateLocationScore function based on distance
  - Implement weighted scoring formula (40% budget, 30% lifestyle, 30% location)
  - _Requirements: 6_

- [x] 5.2 Create roommate search API


  - Implement GET /api/v1/matches/search endpoint with filter parameters
  - Add SQL queries with location proximity using PostGIS ST_DWithin
  - Implement budget range filtering and lifestyle matching
  - Return results sorted by compatibility score
  - _Requirements: 5, 6_

- [x] 5.3 Implement suggested matches endpoint


  - Create GET /api/v1/matches/suggested endpoint
  - Calculate compatibility scores for top 3-5 matches
  - Cache match results in Redis with 24-hour TTL
  - Return match data with photos, budget, lifestyle summary, and scores
  - _Requirements: 7_

- [x] 5.4 Build roommate search screens


  - Create Roommate Search screen with filter UI (sliders, checkboxes, dropdowns)
  - Implement MatchCard component displaying compatibility percentage
  - Create Suggested Matches screen showing top matches
  - Add "View Profile" navigation to match detail screen
  - _Requirements: 5, 7, 21_


- [x] 6. Implement machine learning matching model


- [x] 6.1 Generate synthetic training data
  - Write Python script to generate 1,000 synthetic user profiles
  - Create 5,000 pairwise compatibility labels based on domain rules
  - Store training data in CSV format and upload to AWS S3
  - _Requirements: 9_

- [x] 6.2 Train and deploy ML model
  - Implement logistic regression model using scikit-learn
  - Train model on synthetic data with budget, lifestyle, and location features
  - Save trained model and feature scaler using joblib
  - Deploy model to AWS SageMaker endpoint
  - _Requirements: 9_

- [x] 6.3 Integrate ML predictions into compatibility scoring


  - Create API client to call SageMaker endpoint for predictions
  - Implement applyMLAdjustment function to modify static scores
  - Add ML prediction caching in Redis with user pair keys
  - Update compatibility calculation to include ML adjustment
  - _Requirements: 9_

- [x] 6.4 Implement interaction logging for model retraining



  - Create match_interactions table to log user actions
  - Implement POST /api/v1/matches/:matchId/accept endpoint
  - Implement POST /api/v1/matches/:matchId/reject endpoint
  - Log viewed, accepted, rejected, and messaged actions with timestamps
  - _Requirements: 9_

- [ ] 7. Build apartment listing functionality



- [x] 7.1 Create listing management APIs


  - Implement POST /api/v1/listings endpoint to create listings
  - Implement GET /api/v1/listings/:listingId endpoint to retrieve listings
  - Implement PUT /api/v1/listings/:listingId endpoint to update listings
  - Add validation for rent, lease terms, move-in date fields
  - _Requirements: 10_

- [x] 7.2 Implement photo upload for listings


  - Create POST /api/v1/listings/:listingId/photos endpoint
  - Support up to 5 photos per listing with 5MB limit each
  - Store photos in AWS S3 with listing-specific paths
  - Create listing_photos table to track photo URLs and display order
  - _Requirements: 10_

- [x] 7.3 Implement video tour upload and processing


  - Create POST /api/v1/listings/:listingId/video endpoint with presigned URL
  - Implement AWS Lambda function for video compression using FFmpeg
  - Compress videos to 720p H.264 format with 2 Mbps bitrate
  - Update listing with processed video URL from CloudFront
  - _Requirements: 14_

- [x] 7.4 Implement sudo agent listing features


  - Add is_sudo_agent, reason_leaving, lease_transferable fields to listing form
  - Display "Sudo Agent" badge on listings in search results
  - Validate reason_leaving field when is_sudo_agent is true
  - _Requirements: 11_

- [x] 7.5 Build listing creation screens


  - Create multi-step Create Listing form (basic info, location, media)
  - Implement photo picker supporting multiple image selection
  - Implement video picker with 30-60 second duration validation
  - Add progress indicators for photo and video uploads
  - _Requirements: 10, 11, 14, 21_


- [-] 8. Implement apartment search and filtering



- [x] 8.1 Create listing search API


  - Implement GET /api/v1/listings/search endpoint with filter parameters
  - Add PostGIS proximity queries for location-based search (1-5 miles radius)
  - Implement price range filtering including utilities
  - Add lease terms filtering (short-term, semester-based, annual)
  - Return results sorted by price ascending with distance data
  - _Requirements: 12_

- [x] 8.2 Implement university-centric search


  - Create GET /api/v1/geo/universities endpoint to list available universities
  - Implement search filtering by university proximity using static coordinates
  - Add radius parameter (1-5 miles) for university searches
  - _Requirements: 15_

- [x] 8.3 Implement workplace-centric search


  - Support text input and map pin for workplace location coordinates
  - Implement search near major city hubs using static table
  - Add transit station proximity filtering
  - _Requirements: 16_

- [x] 8.4 Implement coworking space filtering

  - Create GET /api/v1/geo/coworking-spaces endpoint to list spaces
  - Implement search filtering by coworking space proximity
  - Display distance to nearest coworking space in listing results
  - _Requirements: 17_

- [x] 8.5 Build listing search screens




  - Create Listing Search screen with location input and filter controls
  - Implement ListingCard component showing photos, rent, distance, commute
  - Add university dropdown for student-centric search
  - Add coworking space dropdown for professional search
  - Implement map view toggle showing listing markers
  - _Requirements: 12, 15, 16, 17, 21_

- [x] 9. Implement geolocation and commute calculations



- [x] 9.1 Integrate Google Maps Distance Matrix API

  - Create geolocation service module for API calls
  - Implement calculateCommute function for walking and transit modes
  - Add error handling for API failures with fallback to straight-line distance
  - _Requirements: 23_

- [x] 9.2 Implement commute estimates for listings




  - Create GET /api/v1/listings/:listingId/commute endpoint
  - Calculate commute times to user's university or workplace
  - Cache commute results in Redis with 24-hour TTL
  - Return formatted duration text (e.g., "15-minute walk to NYU")
  - _Requirements: 13_

- [x] 9.3 Display commute information in UI


  - Add commute time display to listing cards and detail screens
  - Show both walking and transit options when available
  - Update commute estimates when user changes location preferences
  - _Requirements: 13, 21_


- [x] 10. Build real-time messaging system



- [x] 10.1 Set up WebSocket server with Socket.io


  - Initialize Socket.io server with Redis adapter for scaling
  - Implement JWT authentication middleware for socket connections
  - Create connection handler with user room management
  - _Requirements: 8_

- [x] 10.2 Implement messaging database schema and APIs


  - Create conversations and messages tables with proper indexes
  - Implement POST /api/v1/messages/conversations/:conversationId/messages endpoint
  - Implement GET /api/v1/messages/conversations endpoint to list conversations
  - Implement GET /api/v1/messages/conversations/:conversationId endpoint for message history
  - _Requirements: 8_

- [x] 10.3 Implement real-time message delivery


  - Create send_message socket event handler
  - Save messages to PostgreSQL database
  - Emit new_message events to conversation participants
  - Implement typing indicators with user_typing events
  - _Requirements: 8_

- [x] 10.4 Implement push notifications for messages


  - Integrate AWS SNS for push notification delivery
  - Send notifications to offline users when they receive messages
  - Include message preview in notification body (first 50 characters)
  - _Requirements: 8_

- [x] 10.5 Create icebreaker prompts system


  - Create GET /api/v1/messages/icebreakers endpoint
  - Return role-specific prompts (student, professional, general)
  - Store 3 prompts per category in static configuration
  - _Requirements: 8_

- [x] 10.6 Build messaging screens


  - Create Conversations List screen showing recent chats
  - Create Chat screen with message list and input field
  - Integrate Socket.io client for real-time message updates
  - Display icebreaker prompts as quick-reply buttons
  - Implement message read receipts
  - _Requirements: 8, 21_

- [x] 11. Implement trust and safety features




- [x] 11.1 Build two-tier verification system


  - Implement POST /api/v1/profiles/:userId/verify-id endpoint for ID upload
  - Store encrypted ID documents in AWS S3
  - Create moderator review queue for ID verification
  - Update verification_level field (none, basic, premium)
  - Display "Trusted User" badge for premium verification
  - _Requirements: 18_

- [x] 11.2 Implement AI moderation for listings

  - Write flagSuspiciousListing function with keyword-based rules
  - Check for price anomalies (< 50% market average)
  - Flag listings missing photos or with suspicious keywords
  - Send email notifications to moderators via AWS SES
  - Create moderation dashboard endpoints for approve/reject actions
  - _Requirements: 19_

- [x] 11.3 Build reporting system

  - Create reports table with issue_type, description, status fields
  - Implement POST /api/v1/moderation/reports endpoint
  - Implement GET /api/v1/moderation/reports endpoint (admin only)
  - Implement PATCH /api/v1/moderation/reports/:reportId/resolve endpoint
  - Send resolution email notifications to reporters
  - _Requirements: 20_

- [x] 11.4 Create report UI in mobile app
  - Add "Report" button to listing and profile screens
  - Create Report form with issue type dropdown and description field
  - Display confirmation message after report submission
  - _Requirements: 20, 21_


- [x] 12. Implement security and error handling




- [x] 12.1 Add input validation middleware


  - Create Joi schemas for all API endpoints
  - Implement validation middleware for request body, query, and params
  - Return consistent error responses with field-level details
  - _Requirements: 22_

- [x] 12.2 Implement rate limiting


  - Add express-rate-limit middleware for API endpoints
  - Configure general rate limit (100 requests per 15 minutes)
  - Configure stricter auth rate limit (5 attempts per 15 minutes)
  - _Requirements: 22_

- [x] 12.3 Add error handling middleware


  - Create centralized error handler for Express
  - Implement consistent error response format with codes
  - Add request ID tracking for debugging
  - Integrate Winston logger with CloudWatch
  - _Requirements: 22_

- [x] 12.4 Implement security headers and CORS


  - Add helmet middleware for security headers
  - Configure CORS for mobile app origins
  - Implement HTTPS enforcement
  - Add Content Security Policy headers
  - _Requirements: 22_

- [-] 13. Set up AWS infrastructure


- [ ] 13.1 Configure AWS services


  - Set up RDS PostgreSQL instance with Multi-AZ deployment
  - Configure ElastiCache Redis cluster
  - Create S3 buckets for photos, videos, and verification documents
  - Set up CloudFront distribution for media delivery
  - Configure AWS Amplify for authentication
  - _Requirements: 22_

- [ ] 13.2 Set up AWS Lambda for video processing
  - Create Lambda function with FFmpeg layer for video compression
  - Configure S3 trigger for video uploads
  - Implement video compression to 720p H.264 format
  - Update listing records with processed video URLs
  - _Requirements: 14, 22_

- [ ] 13.3 Configure monitoring and logging
  - Set up CloudWatch log groups for API and Lambda
  - Create CloudWatch alarms for error rates and response times
  - Configure CloudWatch metrics for API performance
  - Integrate Sentry for error tracking
  - _Requirements: 22_

- [-] 14. Build mobile app navigation and core screens


- [x] 14.1 Set up React Native navigation


  - Configure React Navigation with Auth and Main stacks
  - Create Tab Navigator for Home, Search, Messages, Profile tabs
  - Implement modal stack for detail screens
  - Add deep linking configuration
  - _Requirements: 21_

- [x] 14.2 Create Home screen with suggested matches


  - Build Home screen layout with match cards
  - Implement pull-to-refresh for match updates
  - Add filter button to customize match preferences
  - _Requirements: 7, 21_

- [x] 14.3 Build Profile and Settings screens


  - Create My Profile screen displaying user information
  - Create Edit Profile screen with form fields
  - Create Settings screen for notifications and preferences
  - Implement logout functionality
  - _Requirements: 3, 21_

- [x] 14.4 Create listing detail screen

  - Build Listing Detail screen with photo gallery
  - Implement video player for apartment tours
  - Display rent, amenities, commute time, and sudo agent info
  - Add "Contact" button to initiate messaging
  - _Requirements: 10, 11, 14, 21_

- [x] 15. Implement caching and performance optimization




- [x] 15.1 Set up Redis caching layer


  - Create Redis client module with connection pooling
  - Implement cache wrapper functions (get, set, delete, expire)
  - Add cache key naming conventions
  - _Requirements: 22_

- [x] 15.2 Implement API response caching


  - Cache match search results with user-specific keys
  - Cache listing search results with filter-based keys
  - Cache geolocation API responses with 24-hour TTL
  - Cache compatibility scores with user pair keys
  - Implement cache invalidation on profile/listing updates
  - _Requirements: 6, 13, 22_

- [x] 15.3 Optimize database queries


  - Add indexes on frequently queried columns (budget, location, status)
  - Create composite indexes for common filter combinations
  - Implement query result pagination with LIMIT and OFFSET
  - Use EXPLAIN ANALYZE to identify slow queries
  - _Requirements: 22_

- [x] 15.4 Optimize mobile app performance


  - Implement FlashList for efficient list rendering
  - Add react-native-fast-image for image caching
  - Implement lazy loading for screens and components
  - Use React.memo for expensive components
  - _Requirements: 21_

- [x] 16. Implement data seeding and test data



- [x] 16.1 Create seed scripts for static data


  - Write seed script for universities table (10-20 universities)
  - Write seed script for coworking_spaces table (50-100 spaces)
  - Include coordinates for Boston, Austin, San Francisco locations
  - _Requirements: 15, 17_

- [x] 16.2 Create test user and listing data


  - Generate test user accounts with varied profiles
  - Create sample listings across different price ranges and locations
  - Generate test conversations and messages
  - _Requirements: 1, 3, 10_

- [ ] 17. Set up CI/CD pipeline




- [x] 17.1 Configure GitHub Actions for backend


  - Create workflow for running tests on pull requests
  - Add linting and type checking steps
  - Configure Docker build and push to ECR
  - Implement automated deployment to AWS ECS
  - _Requirements: 22_

- [x] 17.2 Configure mobile app build pipeline


  - Set up Expo EAS Build for iOS and Android
  - Configure TestFlight distribution for iOS beta testing
  - Configure Google Play internal testing for Android
  - _Requirements: 21_

- [ ] 18. Write automated tests
- [ ] 18.1 Write backend unit tests
  - Write unit tests for compatibility scoring functions
  - Write unit tests for validation schemas
  - Write unit tests for utility functions (distance calculation, etc.)
  - Target 80% code coverage
  - _Requirements: 6, 13_

- [ ] 18.2 Write API integration tests
  - Write integration tests for authentication endpoints
  - Write integration tests for profile CRUD operations
  - Write integration tests for listing search and filtering
  - Write integration tests for messaging endpoints
  - _Requirements: 1, 3, 8, 10, 12_

- [ ] 18.3 Write mobile app component tests
  - Write tests for authentication screens
  - Write tests for profile form validation
  - Write tests for match card rendering
  - Write tests for listing card rendering
  - _Requirements: 1, 3, 7, 10, 21_

- [ ] 18.4 Write end-to-end tests
  - Write E2E test for complete registration and profile creation flow
  - Write E2E test for roommate search and messaging flow
  - Write E2E test for listing creation and search flow
  - _Requirements: 1, 3, 7, 8, 10, 21_


- [-] 19. Implement offline support and push notifications


- [x] 19.1 Add offline data caching in mobile app


  - Cache user profile data in AsyncStorage
  - Cache recent matches and conversations locally
  - Implement network connectivity detection
  - Display offline indicator when disconnected
  - _Requirements: 21_

- [x] 19.2 Implement message queuing for offline mode


  - Queue messages locally when offline
  - Retry sending queued messages when connection restored
  - Show pending status for unsent messages
  - _Requirements: 8, 21_

- [x] 19.3 Set up push notification system
  - Register for push notifications using Expo Notifications
  - Send device tokens to backend for storage
  - Implement notification handlers for foreground and background
  - Add deep linking from notifications to relevant screens
  - _Requirements: 8, 21_

- [x] 20. Build admin moderation dashboard (web-based)


- [x] 20.1 Create basic admin web interface
  - Set up simple React web app for admin dashboard
  - Implement admin authentication with role-based access
  - Create layout with navigation for different moderation sections
  - _Requirements: 19, 20_

- [x] 20.2 Build listing moderation interface

  - Create page to view flagged listings 
  - Display listing details, flag reasons, and user information
  - Add approve and reject buttons with confirmation dialogs
  - Implement pagination for flagged listings list
  - _Requirements: 19_

- [x] 20.3 Build ID verification review interface


  - Create page to view pending ID verifications
  - Display uploaded ID documents securely
  - Add approve and reject buttons for verification requests
  - Send email notifications to users on verification status change
  - _Requirements: 18_

- [x] 20.4 Build report management interface


  - Create page to view user reports
  - Display report details, reporter info, and reported content
  - Add resolve button with resolution notes field
  - Implement filtering by report status and issue type
  - _Requirements: 20_

- [x] 21. Implement analytics and monitoring



- [x] 21.1 Add analytics tracking to mobile app


  - Integrate analytics SDK (e.g., Amplitude or Mixpanel)
  - Track key user events (sign up, profile complete, match viewed, message sent)
  - Track screen views and navigation patterns
  - _Requirements: 21_

- [x] 21.2 Implement backend analytics logging


  - Log API endpoint usage and response times
  - Track user actions (searches, matches, listings created)
  - Log ML model predictions and accuracy metrics
  - _Requirements: 9, 22_

- [x] 21.3 Create monitoring dashboards


  - Set up CloudWatch dashboard for API metrics
  - Create alerts for high error rates and slow response times
  - Monitor database connection pool usage
  - Track Redis cache hit/miss rates
  - _Requirements: 22_


- [x] 22. Final integration and polish



- [x] 22.1 Implement comprehensive error handling in mobile app

  - Add error boundaries for crash prevention

  - Implement retry logic with exponential backoff
  - Display user-friendly error messages
  - Add fallback UI for failed API calls
  - _Requirements: 21_

- [x] 22.2 Add loading states and skeleton screens


  - Implement loading indicators for all async operations
  - Create skeleton screens for match and listing lists
  - Add pull-to-refresh on list screens
  - Implement optimistic UI updates for better UX
  - _Requirements: 21_

- [x] 22.3 Implement accessibility features


  - Add proper accessibility labels to all interactive elements
  - Ensure proper color contrast ratios (WCAG 2.1 Level A)
  - Test with screen readers (TalkBack, VoiceOver)
  - Implement keyboard navigation support
  - _Requirements: 21_

- [x] 22.4 Polish UI and animations


  - Add smooth transitions between screens
  - Implement micro-interactions for button presses
  - Add loading animations for image and video loading
  - Ensure consistent spacing and typography
  - _Requirements: 21_

- [x] 23. Prepare for beta launch







- [x] 23.1 Create onboarding flow



  - Build welcome screen with app value proposition
  - Create tutorial screens explaining key features
  - Implement skip and next navigation for onboarding
  - Show onboarding only on first app launch
  - _Requirements: 21_


- [x] 23.2 Implement feedback collection

  - Create in-app feedback form
  - Add rating prompts for video tours, match accuracy, coworking filters
  - Implement POST /api/v1/feedback endpoint to store feedback
  - _Requirements: 21_


- [x] 23.3 Set up beta testing infrastructure

  - Configure TestFlight for iOS beta distribution
  - Configure Google Play internal testing track
  - Create beta tester invitation system
  - Prepare beta testing documentation and guidelines
  - _Requirements: 21_


- [x] 23.4 Perform final testing and bug fixes

  - Conduct thorough manual testing of all user flows
  - Test on multiple device types and OS versions
  - Fix critical bugs and UI issues
  - Verify all API endpoints are working correctly
  - Test video upload and playback on various network conditions
  - _Requirements: 1, 3, 7, 8, 10, 14, 21_

- [x] 23.5 Prepare deployment documentation


  - Document API endpoints and authentication
  - Create deployment runbook for AWS infrastructure
  - Document environment variables and configuration
  - Create troubleshooting guide for common issues
  - _Requirements: 22_
