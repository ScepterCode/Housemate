# Requirements Document

## Introduction

Housemate is a mobile application designed to connect college students (ages 18–22) and young professionals (ages 22–30) with compatible roommates and apartment sublets. The platform addresses housing needs by providing university-centric and workplace-centric search capabilities, machine learning-driven compatibility matching, video tours for trust-building, and a unique "sudo agent" model enabling lease transfers. The MVP targets a pilot launch in 1–2 college towns (Boston, Austin) and one urban hub (San Francisco), with a goal of 1,000 active users and 100 successful matches within 3 months.

## Glossary

- **Housemate System**: The mobile application platform including frontend (iOS/Android), backend APIs, database, and machine learning components
- **User**: A registered individual on the platform, either a Student or Young Professional
- **Student**: A college-enrolled individual (ages 18–22) seeking housing near their university
- **Young Professional**: An early-career individual (ages 22–30) seeking housing near their workplace
- **Sudo Agent**: A user posting an apartment they are vacating to facilitate lease transfer
- **Listing**: An apartment or room posted for rent or sublet on the platform
- **Match**: A compatibility pairing between two users seeking roommates, represented as a percentage score
- **Compatibility Score**: A calculated percentage (0–100%) indicating roommate compatibility based on budget, lifestyle, and location
- **Video Tour**: A 30–60 second video uploaded by a listing creator to showcase the apartment
- **Verification Level**: User trust status, either Basic (email/LinkedIn verified) or Premium (ID document verified)
- **Coworking Space**: A shared workspace facility (e.g., WeWork, Regus) used as a location reference for professionals
- **University-Centric Search**: A search filtered by proximity to a specific university campus
- **Workplace-Centric Search**: A search filtered by proximity to a job hub, transit station, or coworking space

## Requirements

### Requirement 1: User Registration and Authentication

**User Story:** As a new user, I want to register for an account using my email address, so that I can access the platform and create my profile.

#### Acceptance Criteria

1. WHEN a User submits a registration form with valid email and password, THE Housemate System SHALL create a new account and send a confirmation email within 30 seconds
2. WHEN a User clicks the confirmation link in the email, THE Housemate System SHALL activate the account and redirect the User to the profile creation screen
3. IF a User submits a registration form with an invalid email format, THEN THE Housemate System SHALL display an error message within 2 seconds
4. WHEN a User attempts to register with an email already in the database, THE Housemate System SHALL display an error message indicating the email is already registered
5. THE Housemate System SHALL store user passwords using bcrypt hashing with a minimum of 10 salt rounds

### Requirement 2: Student Verification

**User Story:** As a student, I want to verify my student status using my university email, so that other users can trust my profile.

#### Acceptance Criteria

1. WHEN a User selects "Student" as their role during registration, THE Housemate System SHALL require a university email address ending in .edu
2. WHEN a Student submits a valid .edu email address, THE Housemate System SHALL send a verification link to that email within 30 seconds
3. WHEN a Student clicks the verification link, THE Housemate System SHALL update the user record with verified_student status set to true
4. WHEN a verified Student profile is displayed, THE Housemate System SHALL show a "Verified Student" badge
5. IF a User submits a non-.edu email for Student role, THEN THE Housemate System SHALL display an error message within 2 seconds

### Requirement 3: Profile Creation

**User Story:** As a user, I want to create a detailed profile with my budget, lifestyle preferences, and role-specific information, so that the system can match me with compatible roommates.

#### Acceptance Criteria

1. WHEN a User accesses the profile creation form, THE Housemate System SHALL display input fields for age, gender, pronouns, budget range, smoking preference, pet preference, and sleep habits
2. WHERE a User has selected "Student" role, THE Housemate System SHALL display additional fields for university selection and major
3. WHERE a User has selected "Young Professional" role, THE Housemate System SHALL display additional fields for industry and workplace location
4. WHEN a User submits a profile with all mandatory fields completed, THE Housemate System SHALL save the profile data to the database within 3 seconds
5. IF a User attempts to submit a profile with missing mandatory fields, THEN THE Housemate System SHALL display error messages indicating which fields are required
6. WHEN a User uploads a profile photo, THE Housemate System SHALL accept JPEG or PNG formats with a maximum file size of 5MB
7. IF a User uploads a photo exceeding 5MB, THEN THE Housemate System SHALL display an error message and reject the upload

### Requirement 4: Accessibility Preferences

**User Story:** As a user with accessibility needs, I want to specify my requirements in my profile, so that I can find housing that accommodates my needs.

#### Acceptance Criteria

1. WHEN a User accesses the profile creation form, THE Housemate System SHALL display a checkbox labeled "Requires accessibility features (e.g., wheelchair access)"
2. WHEN a User selects the accessibility checkbox and saves their profile, THE Housemate System SHALL store the accessibility preference in the database
3. WHEN a User profile with accessibility needs is displayed, THE Housemate System SHALL show the accessibility preference
4. WHEN a User performs a search, THE Housemate System SHALL provide a filter option for accessibility features

### Requirement 5: Roommate Search with Preference Filters

**User Story:** As a user, I want to filter potential roommates by location, budget, lifestyle, and lease duration, so that I can find compatible matches efficiently.

#### Acceptance Criteria

1. WHEN a User accesses the roommate search screen, THE Housemate System SHALL display filter options for location proximity, budget range, smoking preference, pet preference, sleep habits, and lease duration
2. WHEN a User applies filters and initiates a search, THE Housemate System SHALL return matching users within 5 seconds
3. THE Housemate System SHALL default to showing all users within 5 miles of the User's specified location, sorted by compatibility score in descending order
4. WHEN a User sets a location filter, THE Housemate System SHALL accept proximity values between 1 and 5 miles
5. WHEN a User sets a budget filter, THE Housemate System SHALL accept minimum and maximum rent values greater than zero

### Requirement 6: Compatibility Scoring

**User Story:** As a user, I want to see a compatibility percentage for each potential roommate, so that I can quickly identify the best matches.

#### Acceptance Criteria

1. WHEN the Housemate System calculates a compatibility score between two users, THE Housemate System SHALL weight budget overlap at 40 percent, lifestyle factors at 30 percent, and location proximity at 30 percent
2. WHEN the Housemate System displays a potential roommate match, THE Housemate System SHALL show the compatibility score as a percentage between 0 and 100
3. WHEN the Housemate System calculates budget compatibility, THE Housemate System SHALL compute the overlap between the two users' rent ranges
4. WHEN the Housemate System calculates lifestyle compatibility, THE Housemate System SHALL assign 10 percent weight to each of smoking preference, pet preference, and sleep habits
5. WHEN the Housemate System calculates location compatibility, THE Housemate System SHALL assign higher scores to users with closer proximity to the specified location

### Requirement 7: Suggested Matches

**User Story:** As a user, I want to see a list of top roommate matches, so that I can start connecting with compatible people.

#### Acceptance Criteria

1. WHEN a User accesses the suggested matches screen, THE Housemate System SHALL display 3 to 5 top matches sorted by compatibility score in descending order
2. WHEN the Housemate System displays a match, THE Housemate System SHALL show the match's name, photo (if provided), budget range, lifestyle summary, and compatibility percentage
3. WHEN a User views a match card, THE Housemate System SHALL provide a "View Profile" button to access detailed information
4. THE Housemate System SHALL refresh suggested matches within 3 seconds when a User updates their profile or filters

### Requirement 8: In-App Messaging

**User Story:** As a user, I want to chat with potential roommates within the app, so that I can discuss compatibility without sharing personal contact information.

#### Acceptance Criteria

1. WHEN a User initiates a chat with another User, THE Housemate System SHALL create a secure text-based chat session
2. WHEN a User sends a message, THE Housemate System SHALL deliver the message to the recipient in real-time with a maximum delay of 2 seconds
3. WHEN a User accesses a new chat, THE Housemate System SHALL display 3 icebreaker prompts to facilitate conversation
4. WHEN a User receives a new message, THE Housemate System SHALL send a push notification within 5 seconds
5. THE Housemate System SHALL store all chat messages in the database with sender ID, receiver ID, content, and timestamp

### Requirement 9: Machine Learning for Matching

**User Story:** As a user, I want the system to use machine learning to improve match accuracy, so that I receive more personalized and relevant roommate suggestions.

#### Acceptance Criteria

1. WHEN the Housemate System calculates a compatibility score, THE Housemate System SHALL incorporate predictions from a machine learning model trained on user profile features
2. THE Housemate System SHALL use a supervised learning model (logistic regression or collaborative filtering) with features including budget range, lifestyle preferences, and location distance
3. WHEN the machine learning model predicts high compatibility (score above 0.7), THE Housemate System SHALL increase the static compatibility score by up to 10 percent
4. WHEN a User accepts or rejects a match, THE Housemate System SHALL log the interaction for future model retraining
5. THE Housemate System SHALL deploy the machine learning model on AWS SageMaker with an API response time under 500 milliseconds for 90 percent of requests

### Requirement 10: Listing Creation

**User Story:** As a user, I want to post an apartment or room for rent, so that I can find tenants or transfer my lease.

#### Acceptance Criteria

1. WHEN a User accesses the listing creation form, THE Housemate System SHALL display input fields for monthly rent, utilities, deposit, lease terms, move-in date, amenities, photos, and video tour
2. WHEN a User submits a listing with all mandatory fields completed, THE Housemate System SHALL save the listing to the database within 3 seconds
3. IF a User attempts to submit a listing with missing mandatory fields (rent, lease terms, move-in date), THEN THE Housemate System SHALL display error messages indicating which fields are required
4. WHEN a User uploads photos for a listing, THE Housemate System SHALL accept up to 5 JPEG or PNG images with a maximum file size of 5MB each
5. WHEN a User uploads a video tour, THE Housemate System SHALL accept one MP4 video between 30 and 60 seconds with a maximum file size of 50MB

### Requirement 11: Sudo Agent System

**User Story:** As a user vacating my apartment, I want to post it as a sudo agent listing, so that I can facilitate a lease transfer to a new tenant.

#### Acceptance Criteria

1. WHEN a User creates a listing, THE Housemate System SHALL provide fields for "Reason for leaving" and "Is the lease transferable?"
2. WHEN a User marks a listing as a sudo agent listing, THE Housemate System SHALL store the is_sudo_agent flag as true in the database
3. WHEN the Housemate System displays a sudo agent listing in search results, THE Housemate System SHALL show a "Sudo Agent" badge
4. WHEN a User submits a sudo agent listing, THE Housemate System SHALL require the "Reason for leaving" field to be completed

### Requirement 12: Apartment Search and Filter System

**User Story:** As a user, I want to search for apartments by location, price, and lease terms, so that I can find housing that meets my needs.

#### Acceptance Criteria

1. WHEN a User accesses the apartment search screen, THE Housemate System SHALL display filter options for location proximity, price range, and lease duration
2. WHEN a User applies filters and initiates a search, THE Housemate System SHALL return matching listings within 5 seconds
3. THE Housemate System SHALL default to showing listings within 5 miles of the User's specified location, sorted by price in ascending order
4. WHEN a User sets a location filter, THE Housemate System SHALL accept proximity values between 1 and 5 miles
5. WHEN a User sets a price filter, THE Housemate System SHALL calculate total rent including utilities for comparison

### Requirement 13: Commute Estimates

**User Story:** As a user, I want to see travel times from apartments to my campus or workplace, so that I can prioritize listings based on commute convenience.

#### Acceptance Criteria

1. WHEN the Housemate System displays a listing, THE Housemate System SHALL show the estimated walking or public transit time to the User's specified university or workplace
2. WHEN the Housemate System calculates commute time, THE Housemate System SHALL use the Google Maps Distance Matrix API
3. THE Housemate System SHALL cache commute calculation results for 24 hours to reduce API calls
4. WHEN the Housemate System displays commute time, THE Housemate System SHALL format it as a human-readable string (e.g., "15-minute walk to NYU")
5. THE Housemate System SHALL support commute calculations for 10 to 20 preloaded universities and major city hubs

### Requirement 14: Video Tours

**User Story:** As a user viewing listings, I want to watch video tours of apartments, so that I can assess the space authentically before contacting the poster.

#### Acceptance Criteria

1. WHEN a User uploads a video tour, THE Housemate System SHALL compress the video using H.264 encoding to reduce file size
2. WHEN a User views a listing with a video tour, THE Housemate System SHALL display an HTML5 video player with play, pause, and volume controls
3. WHEN a User clicks play on a video tour, THE Housemate System SHALL begin playback within 3 seconds
4. THE Housemate System SHALL store video files in AWS S3 and deliver them via CloudFront CDN
5. IF a video upload fails, THEN THE Housemate System SHALL display an error message and allow the User to retry

### Requirement 15: University-Centric Search

**User Story:** As a student, I want to search for listings and roommates near my university, so that I can minimize my commute to campus.

#### Acceptance Criteria

1. WHEN a Student accesses the search screen, THE Housemate System SHALL provide a dropdown to select from 10 to 20 preloaded universities
2. WHEN a Student selects a university and sets a distance, THE Housemate System SHALL return listings and users within the specified radius (1 to 5 miles)
3. THE Housemate System SHALL use geolocation coordinates stored in a static database table for university locations
4. WHEN the Housemate System performs a university-centric search, THE Housemate System SHALL complete the query within 5 seconds
5. THE Housemate System SHALL sort search results by proximity to the selected university in ascending order

### Requirement 16: Workplace-Centric Search

**User Story:** As a young professional, I want to search for listings near my workplace or transit stations, so that I can reduce my commute time.

#### Acceptance Criteria

1. WHEN a Young Professional accesses the search screen, THE Housemate System SHALL provide options to search near job hubs, transit stations, or coworking spaces
2. WHEN a Young Professional enters a workplace location via text input or map pin, THE Housemate System SHALL return listings within a 5-mile radius
3. THE Housemate System SHALL use geolocation coordinates for major city hubs and transit stations stored in a static database table
4. WHEN the Housemate System performs a workplace-centric search, THE Housemate System SHALL complete the query within 5 seconds
5. THE Housemate System SHALL sort search results by proximity to the specified workplace in ascending order

### Requirement 17: Coworking Spaces for Young Professionals

**User Story:** As a young professional, I want to filter listings near coworking spaces, so that I can find housing convenient to flexible workspaces.

#### Acceptance Criteria

1. WHEN a Young Professional accesses the search screen, THE Housemate System SHALL provide a filter for coworking spaces with a dropdown of 50 to 100 preloaded locations
2. WHEN a Young Professional selects a coworking space and sets a distance, THE Housemate System SHALL return listings within the specified radius (1 to 5 miles)
3. WHEN the Housemate System displays a listing, THE Housemate System SHALL show the distance to the nearest coworking space
4. THE Housemate System SHALL use geolocation coordinates stored in a static database table for coworking space locations
5. WHEN the Housemate System calculates distance to coworking spaces, THE Housemate System SHALL use the Google Maps Distance Matrix API

### Requirement 18: Two-Tier Verification

**User Story:** As a user, I want to verify my identity to increase trust with other users, so that I can improve my chances of finding roommates or tenants.

#### Acceptance Criteria

1. WHEN a User completes email or LinkedIn verification, THE Housemate System SHALL set the verification level to "Basic"
2. WHERE a User uploads an ID document, THE Housemate System SHALL accept JPEG or PNG formats with a maximum file size of 5MB
3. WHEN a User uploads an ID document, THE Housemate System SHALL queue the document for manual review by a moderator
4. WHEN a moderator approves an ID document, THE Housemate System SHALL set the verification level to "Premium" and display a "Trusted User" badge on the profile
5. THE Housemate System SHALL encrypt ID documents in AWS S3 storage using AES-256 encryption

### Requirement 19: AI Moderation

**User Story:** As a platform administrator, I want the system to automatically flag suspicious listings, so that I can review and prevent fraudulent activity.

#### Acceptance Criteria

1. WHEN a User submits a listing, THE Housemate System SHALL apply keyword-based rules to detect suspicious content
2. IF a listing has rent below 50 percent of market average for the area, THEN THE Housemate System SHALL flag the listing for moderator review
3. IF a listing is missing photos, THEN THE Housemate System SHALL flag the listing for moderator review
4. WHEN the Housemate System flags a listing, THE Housemate System SHALL send an email notification to moderators within 1 minute
5. WHEN a moderator reviews a flagged listing, THE Housemate System SHALL provide options to approve or reject the listing

### Requirement 20: Reporting System

**User Story:** As a user, I want to report fraudulent listings or inappropriate behavior, so that the platform remains safe and trustworthy.

#### Acceptance Criteria

1. WHEN a User accesses a listing or profile, THE Housemate System SHALL provide a "Report" button
2. WHEN a User clicks the Report button, THE Housemate System SHALL display a form with a dropdown for issue type (fraud, harassment, spam, other) and a text field for description
3. WHEN a User submits a report, THE Housemate System SHALL save the report to the database and queue it for moderator review
4. WHEN a moderator resolves a report, THE Housemate System SHALL send an email notification to the reporting User within 24 hours
5. THE Housemate System SHALL log all reports with report ID, user ID, listing ID, issue type, description, and timestamp

### Requirement 21: Cross-Platform Mobile App

**User Story:** As a user, I want to access Housemate on both iOS and Android devices, so that I can use the platform regardless of my phone type.

#### Acceptance Criteria

1. THE Housemate System SHALL provide a mobile application built with React Native that runs on iOS 15 or later
2. THE Housemate System SHALL provide a mobile application built with React Native that runs on Android 10 or later
3. WHEN a User opens the app, THE Housemate System SHALL load the home screen within 2 seconds on a standard mobile network connection
4. THE Housemate System SHALL provide screens for sign-up, profile creation, roommate search, apartment search, messaging, listing creation, and listing details
5. THE Housemate System SHALL support video playback within the app using an HTML5 player

### Requirement 22: Cloud Backend Infrastructure

**User Story:** As a platform administrator, I want the backend to be scalable and reliable, so that the system can handle growing user demand without downtime.

#### Acceptance Criteria

1. THE Housemate System SHALL host backend APIs on AWS infrastructure with auto-scaling capabilities
2. THE Housemate System SHALL use PostgreSQL 15 for structured data storage including users, listings, and messages
3. THE Housemate System SHALL store photos and videos in AWS S3 with CloudFront CDN for content delivery
4. THE Housemate System SHALL cache API responses in Redis to improve performance
5. THE Housemate System SHALL achieve 99.9 percent uptime excluding scheduled maintenance
6. WHEN the Housemate System receives API requests, THE Housemate System SHALL respond within 500 milliseconds for 90 percent of requests
7. THE Housemate System SHALL support 1,000 concurrent users with auto-scaling EC2 instances

### Requirement 23: Geolocation Integration

**User Story:** As a user, I want the system to accurately calculate distances and commute times, so that I can make informed decisions about housing locations.

#### Acceptance Criteria

1. THE Housemate System SHALL integrate with Google Maps Distance Matrix API for proximity calculations
2. WHEN the Housemate System calculates distance between two locations, THE Housemate System SHALL return results for walking and public transit modes
3. THE Housemate System SHALL cache geolocation API results in Redis for 24 hours to reduce API costs
4. THE Housemate System SHALL store static coordinates for 10 to 20 universities in a database table
5. THE Housemate System SHALL store static coordinates for 50 to 100 coworking spaces in a database table
6. WHEN the Housemate System displays distance or commute time, THE Housemate System SHALL format the result in human-readable units (e.g., "2.3 miles", "15-minute walk")
