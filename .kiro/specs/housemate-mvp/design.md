# Design Document

## Overview

Housemate is a mobile-first platform connecting college students and young professionals with compatible roommates and apartment sublets. The system architecture follows a three-tier design: a React Native mobile frontend, a Node.js/Express REST API backend hosted on AWS, and a PostgreSQL database with Redis caching. The platform differentiates itself through machine learning-powered roommate matching, video tour capabilities, university/workplace-centric search, and a "sudo agent" model for lease transfers.

### Key Design Principles

1. **Mobile-First**: Optimized for iOS and Android with responsive UI and offline-capable features where possible
2. **Scalability**: Auto-scaling infrastructure to handle growth from 100 beta users to 1,000+ active users
3. **Trust and Safety**: Multi-tier verification, AI moderation, and secure communication channels
4. **Performance**: Sub-500ms API response times, video streaming optimization, and intelligent caching
5. **Data-Driven Matching**: ML model integration for personalized roommate suggestions

### Technology Stack

- **Frontend**: React Native 0.73+, TypeScript, Expo, React Navigation
- **Backend**: Node.js 18+, Express 4.x, TypeScript
- **Database**: PostgreSQL 15 (primary), Redis 7 (caching)
- **Storage**: AWS S3 (media), CloudFront (CDN)
- **ML Platform**: AWS SageMaker, scikit-learn
- **APIs**: Google Maps Distance Matrix API
- **Infrastructure**: AWS (EC2/ECS, RDS, S3, CloudFront, SNS, SES, Amplify)
- **Authentication**: AWS Amplify Auth, bcrypt

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Mobile Clients                          │
│              (iOS 15+ / Android 10+)                        │
│                   React Native App                          │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTPS/REST
                     │
┌────────────────────▼────────────────────────────────────────┐
│                   API Gateway / Load Balancer               │
│                    (AWS ALB + Route 53)                     │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
┌───────▼──────┐ ┌──▼──────┐ ┌──▼────────────┐
│   Auth API   │ │Core API │ │  ML Service   │
│  (Amplify)   │ │(Express)│ │  (SageMaker)  │
└───────┬──────┘ └──┬──────┘ └──┬────────────┘
        │           │            │
        └───────────┼────────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
┌───────▼──────┐ ┌─▼────────┐ ┌▼──────────┐
│  PostgreSQL  │ │  Redis   │ │    S3     │
│   (RDS)      │ │  Cache   │ │  Storage  │
└──────────────┘ └──────────┘ └───────────┘
                                     │
                              ┌──────▼──────┐
                              │ CloudFront  │
                              │     CDN     │
                              └─────────────┘
```

### System Components


#### 1. Mobile Application (React Native)

**Purpose**: Cross-platform mobile client for iOS and Android

**Key Features**:
- User authentication and profile management
- Roommate search with filters and match display
- Apartment listing creation and search
- In-app messaging with real-time updates
- Video playback for apartment tours
- Push notifications

**Technical Details**:
- Framework: React Native 0.73+ with Expo for rapid development
- Language: TypeScript for type safety
- Navigation: React Navigation 6.x for screen routing
- State Management: React Context API + React Query for server state
- UI Components: React Native Paper or custom component library
- Video: react-native-video for playback
- Maps: react-native-maps with Google Maps integration
- Notifications: Expo Notifications
- Storage: AsyncStorage for local preferences

#### 2. API Backend (Node.js/Express)

**Purpose**: RESTful API server handling business logic and data operations

**Key Modules**:
- Authentication Service: User registration, login, email verification
- Profile Service: CRUD operations for user profiles
- Matching Service: Roommate compatibility calculations and ML integration
- Listing Service: Apartment posting, search, and filtering
- Messaging Service: Real-time chat functionality
- Media Service: Photo/video upload and processing
- Geolocation Service: Distance and commute calculations
- Moderation Service: AI-based content flagging and reporting

**Technical Details**:
- Runtime: Node.js 18 LTS
- Framework: Express 4.x with TypeScript
- API Design: RESTful with JSON responses
- Validation: Joi or Zod for request validation
- Authentication: JWT tokens via AWS Amplify
- Real-time: WebSocket (Socket.io) or AWS AppSync for messaging
- File Upload: Multer with S3 integration
- Logging: Winston with CloudWatch integration
- Error Handling: Centralized error middleware


#### 3. Database Layer (PostgreSQL + Redis)

**PostgreSQL (Primary Database)**:
- Relational data storage for users, profiles, listings, messages, reports
- ACID compliance for transactional integrity
- Full-text search capabilities for listing descriptions
- PostGIS extension for geospatial queries

**Redis (Caching Layer)**:
- API response caching (match results, search queries)
- Session storage for active users
- Geolocation API result caching (24-hour TTL)
- Rate limiting counters
- Real-time messaging pub/sub

#### 4. Machine Learning Service

**Purpose**: Enhance roommate matching with predictive compatibility scoring

**Components**:
- Training Pipeline: Scikit-learn model trained on synthetic/real user data
- Model: Logistic regression or collaborative filtering
- Features: Budget overlap, lifestyle similarity, location distance, user interactions
- Deployment: AWS SageMaker endpoint for real-time inference
- Monitoring: Track prediction accuracy and model drift

**Workflow**:
1. User profile data sent to ML service via API
2. Model predicts compatibility score (0-1)
3. Score integrated with rule-based compatibility calculation
4. User interactions logged for model retraining

#### 5. Storage and CDN (S3 + CloudFront)

**S3 Buckets**:
- `Housemate-profile-photos`: User profile images (5MB max, JPEG/PNG)
- `Housemate-listing-media`: Apartment photos (5MB each) and videos (50MB, MP4)
- `Housemate-verification-docs`: Encrypted ID documents for premium verification
- `Housemate-ml-data`: Training datasets and model artifacts

**CloudFront CDN**:
- Global content delivery for media files
- Video streaming optimization with adaptive bitrate
- Cache invalidation for updated content
- HTTPS enforcement

#### 6. External Integrations

**Google Maps Distance Matrix API**:
- Calculate walking/transit times between locations
- Support for batch requests (multiple origins/destinations)
- Caching strategy to minimize API costs
- Fallback to straight-line distance if API fails

**AWS Services**:
- Amplify: Authentication and user management
- SES: Transactional emails (verification, notifications)
- SNS: Push notifications to mobile devices
- CloudWatch: Logging and monitoring
- Lambda: Video compression and image processing


## Components and Interfaces

### API Endpoints

#### Authentication Endpoints

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/verify-email
POST   /api/v1/auth/resend-verification
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
GET    /api/v1/auth/me
```

#### Profile Endpoints

```
GET    /api/v1/profiles/:userId
POST   /api/v1/profiles
PUT    /api/v1/profiles/:userId
PATCH  /api/v1/profiles/:userId/photo
GET    /api/v1/profiles/:userId/verification-status
POST   /api/v1/profiles/:userId/verify-student
POST   /api/v1/profiles/:userId/verify-id
```

#### Matching Endpoints

```
GET    /api/v1/matches/suggested
GET    /api/v1/matches/search
POST   /api/v1/matches/calculate-compatibility
POST   /api/v1/matches/:matchId/accept
POST   /api/v1/matches/:matchId/reject
GET    /api/v1/matches/history
```

#### Listing Endpoints

```
GET    /api/v1/listings
GET    /api/v1/listings/:listingId
POST   /api/v1/listings
PUT    /api/v1/listings/:listingId
DELETE /api/v1/listings/:listingId
POST   /api/v1/listings/:listingId/photos
POST   /api/v1/listings/:listingId/video
GET    /api/v1/listings/search
GET    /api/v1/listings/:listingId/commute
```

#### Messaging Endpoints

```
GET    /api/v1/messages/conversations
GET    /api/v1/messages/conversations/:conversationId
POST   /api/v1/messages/conversations/:conversationId/messages
GET    /api/v1/messages/icebreakers
PATCH  /api/v1/messages/conversations/:conversationId/read
```

#### Geolocation Endpoints

```
GET    /api/v1/geo/universities
GET    /api/v1/geo/coworking-spaces
POST   /api/v1/geo/calculate-distance
POST   /api/v1/geo/calculate-commute
GET    /api/v1/geo/nearby-listings
```

#### Moderation Endpoints

```
POST   /api/v1/moderation/reports
GET    /api/v1/moderation/reports (admin only)
PATCH  /api/v1/moderation/reports/:reportId/resolve (admin only)
GET    /api/v1/moderation/flagged-listings (admin only)
PATCH  /api/v1/moderation/listings/:listingId/approve (admin only)
PATCH  /api/v1/moderation/listings/:listingId/reject (admin only)
```


### Request/Response Formats

#### Example: User Registration

**Request**:
```json
POST /api/v1/auth/register
{
  "email": "student@nyu.edu",
  "password": "SecurePass123!",
  "name": "Emma Johnson",
  "role": "student"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "userId": "usr_abc123",
    "email": "student@nyu.edu",
    "name": "Emma Johnson",
    "role": "student",
    "verificationEmailSent": true
  },
  "message": "Registration successful. Please check your email to verify your account."
}
```

#### Example: Roommate Match Search

**Request**:
```json
GET /api/v1/matches/search?location=NYU&radius=3&budgetMin=800&budgetMax=1200&pets=false&smoking=false
```

**Response**:
```json
{
  "success": true,
  "data": {
    "matches": [
      {
        "userId": "usr_xyz789",
        "name": "Sarah Chen",
        "age": 20,
        "photo": "https://cdn.Housemate.com/photos/usr_xyz789.jpg",
        "compatibilityScore": 87,
        "budget": { "min": 900, "max": 1100 },
        "lifestyle": {
          "smoking": false,
          "pets": false,
          "sleepHabits": "early_bird"
        },
        "university": "NYU",
        "major": "Computer Science",
        "verifiedStudent": true,
        "distance": 1.2
      }
    ],
    "total": 15,
    "page": 1,
    "limit": 5
  }
}
```

#### Example: Listing Creation

**Request**:
```json
POST /api/v1/listings
{
  "rent": 1200,
  "utilities": 150,
  "deposit": 1200,
  "leaseTerms": "semester",
  "moveInDate": "2026-08-15",
  "amenities": ["wifi", "petFriendly"],
  "location": {
    "address": "123 Washington Square, New York, NY 10012",
    "latitude": 40.7308,
    "longitude": -73.9973
  },
  "isSudoAgent": true,
  "reasonLeaving": "Graduating in May",
  "leaseTransferable": true,
  "description": "Spacious 2BR near NYU campus"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "listingId": "lst_def456",
    "status": "pending_review",
    "createdAt": "2026-01-15T10:30:00Z",
    "photoUploadUrls": [
      "https://s3.amazonaws.com/Housemate-listing-media/upload/lst_def456_1",
      "https://s3.amazonaws.com/Housemate-listing-media/upload/lst_def456_2"
    ],
    "videoUploadUrl": "https://s3.amazonaws.com/Housemate-listing-media/upload/lst_def456_video"
  },
  "message": "Listing created successfully. Upload photos and video using the provided URLs."
}
```


## Data Models

### User Schema

```sql
CREATE TABLE users (
  user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'professional')),
  verified_email BOOLEAN DEFAULT FALSE,
  verified_student BOOLEAN DEFAULT FALSE,
  verification_level VARCHAR(20) DEFAULT 'none' CHECK (verification_level IN ('none', 'basic', 'premium')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### Profile Schema

```sql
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
  workplace_location GEOGRAPHY(POINT),
  
  bio TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_budget ON profiles(budget_min, budget_max);
CREATE INDEX idx_profiles_university ON profiles(university);
```

### Listing Schema

```sql
CREATE TABLE listings (
  listing_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  rent INTEGER NOT NULL CHECK (rent > 0),
  utilities INTEGER DEFAULT 0,
  deposit INTEGER DEFAULT 0,
  lease_terms VARCHAR(20) NOT NULL CHECK (lease_terms IN ('short_term', 'semester', 'annual')),
  move_in_date DATE NOT NULL,
  location GEOGRAPHY(POINT) NOT NULL,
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

CREATE INDEX idx_listings_user_id ON listings(user_id);
CREATE INDEX idx_listings_location ON listings USING GIST(location);
CREATE INDEX idx_listings_rent ON listings(rent);
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_listings_move_in_date ON listings(move_in_date);
```

### Listing Photos Schema

```sql
CREATE TABLE listing_photos (
  photo_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(listing_id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_listing_photos_listing_id ON listing_photos(listing_id);
```


### Message Schema

```sql
CREATE TABLE conversations (
  conversation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  user2_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user1_id, user2_id)
);

CREATE TABLE messages (
  message_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(conversation_id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
```

### Match Interaction Schema

```sql
CREATE TABLE match_interactions (
  interaction_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  match_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  action VARCHAR(20) NOT NULL CHECK (action IN ('viewed', 'accepted', 'rejected', 'messaged')),
  compatibility_score DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_match_interactions_user_id ON match_interactions(user_id);
CREATE INDEX idx_match_interactions_action ON match_interactions(action);
```

### Report Schema

```sql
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

CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_reporter_user_id ON reports(reporter_user_id);
```

### Static Data Tables

```sql
CREATE TABLE universities (
  university_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  location GEOGRAPHY(POINT) NOT NULL,
  city VARCHAR(100),
  state VARCHAR(50),
  country VARCHAR(50) DEFAULT 'USA'
);

CREATE TABLE coworking_spaces (
  space_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  brand VARCHAR(100),
  location GEOGRAPHY(POINT) NOT NULL,
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(50)
);

CREATE INDEX idx_universities_location ON universities USING GIST(location);
CREATE INDEX idx_coworking_spaces_location ON coworking_spaces USING GIST(location);
```


## Compatibility Scoring Algorithm

### Static Scoring Formula

The compatibility score combines three weighted factors:

```
Total Score = (Budget Score × 0.4) + (Lifestyle Score × 0.3) + (Location Score × 0.3) + ML Adjustment
```

#### Budget Score Calculation

```javascript
function calculateBudgetScore(user1, user2) {
  const overlap = Math.max(0, 
    Math.min(user1.budget_max, user2.budget_max) - 
    Math.max(user1.budget_min, user2.budget_min)
  );
  
  const user1Range = user1.budget_max - user1.budget_min;
  const user2Range = user2.budget_max - user2.budget_min;
  const avgRange = (user1Range + user2Range) / 2;
  
  return avgRange > 0 ? (overlap / avgRange) * 100 : 0;
}
```

#### Lifestyle Score Calculation

```javascript
function calculateLifestyleScore(user1, user2) {
  let score = 0;
  
  // Smoking compatibility (33.3% of lifestyle score)
  if (user1.smoking === user2.smoking) score += 33.3;
  
  // Pet compatibility (33.3% of lifestyle score)
  if (user1.pets_allowed === user2.pets_allowed) score += 33.3;
  
  // Sleep habits compatibility (33.3% of lifestyle score)
  if (user1.sleep_habits === user2.sleep_habits || 
      user1.sleep_habits === 'flexible' || 
      user2.sleep_habits === 'flexible') {
    score += 33.3;
  }
  
  return score;
}
```

#### Location Score Calculation

```javascript
function calculateLocationScore(distance) {
  // Distance in miles, score decreases linearly
  // 0 miles = 100%, 5 miles = 0%
  const maxDistance = 5;
  return Math.max(0, (1 - (distance / maxDistance)) * 100);
}
```

#### ML Adjustment

```javascript
function applyMLAdjustment(staticScore, mlPrediction) {
  // ML prediction is 0-1, adjust static score by up to ±10%
  const adjustment = (mlPrediction - 0.5) * 20; // Maps 0-1 to -10 to +10
  return Math.min(100, Math.max(0, staticScore + adjustment));
}
```

### Complete Compatibility Function

```javascript
async function calculateCompatibility(user1Profile, user2Profile) {
  // Calculate static scores
  const budgetScore = calculateBudgetScore(user1Profile, user2Profile);
  const lifestyleScore = calculateLifestyleScore(user1Profile, user2Profile);
  
  // Calculate distance between users' preferred locations
  const distance = await calculateDistance(
    user1Profile.preferred_location,
    user2Profile.preferred_location
  );
  const locationScore = calculateLocationScore(distance);
  
  // Weighted static score
  const staticScore = (budgetScore * 0.4) + (lifestyleScore * 0.3) + (locationScore * 0.3);
  
  // Get ML prediction
  const mlPrediction = await getMLPrediction({
    budget_overlap: budgetScore / 100,
    lifestyle_match: lifestyleScore / 100,
    distance: distance,
    user1_age: user1Profile.age,
    user2_age: user2Profile.age
  });
  
  // Apply ML adjustment
  const finalScore = applyMLAdjustment(staticScore, mlPrediction);
  
  return {
    score: Math.round(finalScore),
    breakdown: {
      budget: Math.round(budgetScore),
      lifestyle: Math.round(lifestyleScore),
      location: Math.round(locationScore)
    },
    distance: distance
  };
}
```


## Machine Learning Model Design

### Model Architecture

**Type**: Supervised Learning - Logistic Regression (MVP) with path to Collaborative Filtering

**Purpose**: Predict roommate compatibility probability to enhance static scoring

### Features

```python
# Feature vector for ML model
features = {
    'budget_overlap_ratio': float,      # 0-1, overlap / average range
    'budget_midpoint_diff': float,      # Absolute difference in budget midpoints
    'smoking_match': int,               # 1 if match, 0 otherwise
    'pets_match': int,                  # 1 if match, 0 otherwise
    'sleep_habits_match': int,          # 1 if match, 0 otherwise
    'distance_miles': float,            # Distance between preferred locations
    'age_difference': int,              # Absolute age difference
    'same_university': int,             # 1 if both students at same university
    'same_industry': int,               # 1 if both professionals in same industry
    'user1_verification_level': int,    # 0=none, 1=basic, 2=premium
    'user2_verification_level': int     # 0=none, 1=basic, 2=premium
}
```

### Training Data Strategy

**Phase 1 - Synthetic Data (MVP Launch)**:
- Generate 1,000 synthetic user profiles with realistic distributions
- Create 5,000 pairwise compatibility labels based on domain rules
- Positive examples: High budget overlap + lifestyle matches
- Negative examples: Low budget overlap or lifestyle mismatches

**Phase 2 - Real Data (Post-Launch)**:
- Collect user interaction data: viewed, accepted, rejected, messaged
- Label generation:
  - Positive (1): Accepted match + messaged + conversation > 5 messages
  - Negative (0): Rejected match or no response after 7 days
  - Neutral (exclude): Viewed but no action
- Retrain model monthly with accumulated data

### Model Training Pipeline

```python
# Simplified training script
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
import joblib

def train_compatibility_model(features_df, labels):
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        features_df, labels, test_size=0.2, random_state=42
    )
    
    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train model
    model = LogisticRegression(
        max_iter=1000,
        class_weight='balanced',
        random_state=42
    )
    model.fit(X_train_scaled, y_train)
    
    # Evaluate
    train_score = model.score(X_train_scaled, y_train)
    test_score = model.score(X_test_scaled, y_test)
    
    print(f"Train accuracy: {train_score:.3f}")
    print(f"Test accuracy: {test_score:.3f}")
    
    # Save model and scaler
    joblib.dump(model, 'compatibility_model.pkl')
    joblib.dump(scaler, 'feature_scaler.pkl')
    
    return model, scaler
```

### Model Deployment

**Infrastructure**: AWS SageMaker endpoint

**Inference API**:
```python
import boto3
import json

def get_ml_prediction(feature_dict):
    runtime = boto3.client('sagemaker-runtime')
    
    response = runtime.invoke_endpoint(
        EndpointName='Housemate-compatibility-model',
        ContentType='application/json',
        Body=json.dumps(feature_dict)
    )
    
    result = json.loads(response['Body'].read())
    return result['prediction']  # Returns 0-1 probability
```

**Caching Strategy**:
- Cache predictions in Redis with key: `ml:prediction:{user1_id}:{user2_id}`
- TTL: 24 hours (refresh daily as user profiles may change)
- Invalidate cache when either user updates their profile

### Model Monitoring

**Metrics to Track**:
- Prediction latency (target: < 100ms)
- Prediction distribution (avoid model drift)
- Acceptance rate for high-score predictions (> 0.7)
- Rejection rate for low-score predictions (< 0.3)

**Retraining Triggers**:
- Monthly scheduled retraining
- Significant drop in acceptance rate (> 10% decrease)
- Accumulation of 1,000+ new labeled interactions


## Video Processing Pipeline

### Upload Flow

```
User uploads video → API generates presigned S3 URL → 
Client uploads directly to S3 → S3 triggers Lambda → 
Lambda compresses video → Stores compressed version → 
Updates listing with video URL → CloudFront serves video
```

### Video Specifications

**Input Requirements**:
- Format: MP4
- Duration: 30-60 seconds
- Max size: 50MB
- Resolution: Any (will be normalized)

**Output Specifications**:
- Format: MP4 (H.264 codec)
- Resolution: 720p (1280x720)
- Bitrate: 2 Mbps (adaptive)
- Audio: AAC, 128 kbps

### Lambda Compression Function

```javascript
// Pseudo-code for video compression Lambda
const AWS = require('aws-sdk');
const ffmpeg = require('fluent-ffmpeg');
const s3 = new AWS.S3();

exports.handler = async (event) => {
  const bucket = event.Records[0].s3.bucket.name;
  const key = event.Records[0].s3.object.key;
  
  // Download original video
  const originalVideo = await s3.getObject({ Bucket: bucket, Key: key }).promise();
  
  // Compress video
  const compressedVideo = await new Promise((resolve, reject) => {
    ffmpeg(originalVideo.Body)
      .videoCodec('libx264')
      .size('1280x720')
      .videoBitrate('2000k')
      .audioCodec('aac')
      .audioBitrate('128k')
      .format('mp4')
      .on('end', () => resolve(outputBuffer))
      .on('error', reject)
      .save('/tmp/compressed.mp4');
  });
  
  // Upload compressed version
  const compressedKey = key.replace('/upload/', '/processed/');
  await s3.putObject({
    Bucket: bucket,
    Key: compressedKey,
    Body: compressedVideo,
    ContentType: 'video/mp4'
  }).promise();
  
  // Update listing in database
  await updateListingVideoUrl(listingId, compressedKey);
  
  return { statusCode: 200, body: 'Video processed successfully' };
};
```

### Video Playback

**Frontend Implementation**:
```javascript
import Video from 'react-native-video';

<Video
  source={{ uri: listing.videoUrl }}
  style={styles.videoPlayer}
  controls={true}
  resizeMode="contain"
  onError={(error) => console.error('Video error:', error)}
  onLoad={() => console.log('Video loaded')}
/>
```

**CDN Configuration**:
- CloudFront distribution with origin as S3 bucket
- Cache TTL: 7 days
- Compression: Gzip enabled
- HTTPS only


## Geolocation and Search Design

### Distance Calculation

**Google Maps Distance Matrix API Integration**:

```javascript
const axios = require('axios');

async function calculateCommute(origin, destination, mode = 'walking') {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  const url = 'https://maps.googleapis.com/maps/api/distancematrix/json';
  
  const response = await axios.get(url, {
    params: {
      origins: `${origin.lat},${origin.lng}`,
      destinations: `${destination.lat},${destination.lng}`,
      mode: mode, // walking, transit, driving
      key: apiKey
    }
  });
  
  const result = response.data.rows[0].elements[0];
  
  if (result.status === 'OK') {
    return {
      distance: result.distance.value, // meters
      duration: result.duration.value, // seconds
      distanceText: result.distance.text, // "1.2 mi"
      durationText: result.duration.text // "15 mins"
    };
  }
  
  throw new Error('Unable to calculate commute');
}
```

**Caching Strategy**:
```javascript
async function getCachedCommute(originKey, destKey, mode) {
  const cacheKey = `commute:${originKey}:${destKey}:${mode}`;
  
  // Check Redis cache
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  // Calculate and cache
  const result = await calculateCommute(origin, destination, mode);
  await redis.setex(cacheKey, 86400, JSON.stringify(result)); // 24 hour TTL
  
  return result;
}
```

### Proximity Search

**PostgreSQL PostGIS Query**:

```sql
-- Find listings within radius of a point
SELECT 
  l.*,
  ST_Distance(l.location, ST_MakePoint($longitude, $latitude)::geography) / 1609.34 AS distance_miles
FROM listings l
WHERE 
  ST_DWithin(
    l.location,
    ST_MakePoint($longitude, $latitude)::geography,
    $radius_miles * 1609.34  -- Convert miles to meters
  )
  AND l.status = 'approved'
  AND l.rent BETWEEN $min_rent AND $max_rent
ORDER BY distance_miles ASC
LIMIT 20;
```

**University-Centric Search**:

```javascript
async function searchNearUniversity(universityName, radiusMiles, filters) {
  // Get university coordinates from static table
  const university = await db.query(
    'SELECT location FROM universities WHERE name = $1',
    [universityName]
  );
  
  if (!university.rows.length) {
    throw new Error('University not found');
  }
  
  const { latitude, longitude } = university.rows[0].location;
  
  // Search listings near university
  return searchListings({
    latitude,
    longitude,
    radius: radiusMiles,
    ...filters
  });
}
```

**Coworking Space Filter**:

```javascript
async function searchNearCoworkingSpace(spaceId, radiusMiles, filters) {
  const space = await db.query(
    'SELECT location FROM coworking_spaces WHERE space_id = $1',
    [spaceId]
  );
  
  if (!space.rows.length) {
    throw new Error('Coworking space not found');
  }
  
  const { latitude, longitude } = space.rows[0].location;
  
  return searchListings({
    latitude,
    longitude,
    radius: radiusMiles,
    ...filters
  });
}
```

### Search Optimization

**Indexing Strategy**:
- GiST index on location columns for spatial queries
- B-tree indexes on rent, move_in_date, status
- Composite index on (status, rent) for common queries

**Query Performance**:
- Target: < 200ms for proximity searches
- Use EXPLAIN ANALYZE to optimize slow queries
- Consider materialized views for popular searches


## Real-Time Messaging Design

### Architecture Choice

**Option 1: WebSocket (Socket.io)** - Selected for MVP
- Pros: Real-time bidirectional communication, simple implementation
- Cons: Requires persistent connections, scaling complexity

**Option 2: AWS AppSync (GraphQL Subscriptions)**
- Pros: Managed service, auto-scaling, built-in authentication
- Cons: Higher cost, GraphQL learning curve

### Socket.io Implementation

**Server Setup**:
```javascript
const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const Redis = require('ioredis');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: { origin: '*' },
  adapter: require('socket.io-redis')({ 
    pubClient: new Redis(process.env.REDIS_URL),
    subClient: new Redis(process.env.REDIS_URL)
  })
});

// Authentication middleware
io.use(async (socket, next) => {
  const token = socket.handshake.auth.token;
  try {
    const user = await verifyJWT(token);
    socket.userId = user.userId;
    next();
  } catch (error) {
    next(new Error('Authentication failed'));
  }
});

// Connection handler
io.on('connection', (socket) => {
  console.log(`User ${socket.userId} connected`);
  
  // Join user's personal room
  socket.join(`user:${socket.userId}`);
  
  // Handle sending messages
  socket.on('send_message', async (data) => {
    const { conversationId, content } = data;
    
    // Verify user is part of conversation
    const conversation = await getConversation(conversationId);
    if (!conversation.participants.includes(socket.userId)) {
      return socket.emit('error', { message: 'Unauthorized' });
    }
    
    // Save message to database
    const message = await saveMessage({
      conversationId,
      senderId: socket.userId,
      content,
      timestamp: new Date()
    });
    
    // Emit to both participants
    conversation.participants.forEach(userId => {
      io.to(`user:${userId}`).emit('new_message', message);
    });
    
    // Send push notification to recipient if offline
    const recipient = conversation.participants.find(id => id !== socket.userId);
    const recipientOnline = await isUserOnline(recipient);
    if (!recipientOnline) {
      await sendPushNotification(recipient, {
        title: 'New message',
        body: content.substring(0, 50)
      });
    }
  });
  
  // Handle typing indicators
  socket.on('typing', ({ conversationId }) => {
    socket.to(`conversation:${conversationId}`).emit('user_typing', {
      userId: socket.userId
    });
  });
  
  socket.on('disconnect', () => {
    console.log(`User ${socket.userId} disconnected`);
  });
});
```

**Client Implementation (React Native)**:
```javascript
import io from 'socket.io-client';

class MessagingService {
  constructor() {
    this.socket = null;
  }
  
  connect(token) {
    this.socket = io(API_URL, {
      auth: { token },
      transports: ['websocket']
    });
    
    this.socket.on('connect', () => {
      console.log('Connected to messaging server');
    });
    
    this.socket.on('new_message', (message) => {
      // Update local state or trigger notification
      this.handleNewMessage(message);
    });
    
    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }
  
  sendMessage(conversationId, content) {
    this.socket.emit('send_message', { conversationId, content });
  }
  
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }
}
```

### Message Storage

**Database Design**: Messages stored in PostgreSQL with pagination

**Query for Conversation History**:
```sql
SELECT 
  m.message_id,
  m.sender_id,
  m.content,
  m.created_at,
  m.read,
  u.name as sender_name,
  p.photo_url as sender_photo
FROM messages m
JOIN users u ON m.sender_id = u.user_id
LEFT JOIN profiles p ON u.user_id = p.user_id
WHERE m.conversation_id = $1
ORDER BY m.created_at DESC
LIMIT 50 OFFSET $2;
```

### Icebreaker Prompts

**Static Prompts**:
```javascript
const icebreakers = {
  student: [
    "What's your typical study schedule?",
    "Do you prefer studying at home or in libraries?",
    "What's your major and what year are you in?"
  ],
  professional: [
    "What's your typical work schedule?",
    "Do you work from home or commute to an office?",
    "What industry are you in?"
  ],
  general: [
    "What are your hobbies outside of work/school?",
    "How do you like to spend weekends?",
    "What's important to you in a living space?"
  ]
};
```


## Error Handling

### Error Response Format

All API errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Email format is invalid"
      }
    ]
  },
  "timestamp": "2026-01-15T10:30:00Z",
  "requestId": "req_abc123"
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Invalid request data |
| AUTHENTICATION_ERROR | 401 | Invalid or missing authentication |
| AUTHORIZATION_ERROR | 403 | User lacks permission |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource already exists |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |
| INTERNAL_ERROR | 500 | Server error |
| SERVICE_UNAVAILABLE | 503 | External service failure |

### Error Handling Middleware

```javascript
// Express error handler
app.use((err, req, res, next) => {
  // Log error
  logger.error({
    error: err.message,
    stack: err.stack,
    requestId: req.id,
    userId: req.user?.userId,
    path: req.path
  });
  
  // Determine error type
  let statusCode = 500;
  let errorCode = 'INTERNAL_ERROR';
  let message = 'An unexpected error occurred';
  
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = err.message;
  } else if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    errorCode = 'AUTHENTICATION_ERROR';
    message = 'Authentication required';
  } else if (err.name === 'ForbiddenError') {
    statusCode = 403;
    errorCode = 'AUTHORIZATION_ERROR';
    message = 'Access denied';
  }
  
  // Send error response
  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message: message,
      details: err.details || []
    },
    timestamp: new Date().toISOString(),
    requestId: req.id
  });
});
```

### Client-Side Error Handling

```javascript
// React Native error handling
async function apiRequest(endpoint, options) {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
      }
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new APIError(data.error);
    }
    
    return data;
  } catch (error) {
    if (error instanceof APIError) {
      // Handle API errors
      handleAPIError(error);
    } else if (error.message === 'Network request failed') {
      // Handle network errors
      showNetworkError();
    } else {
      // Handle unexpected errors
      showGenericError();
    }
    throw error;
  }
}
```

### Retry Logic

```javascript
// Exponential backoff for transient failures
async function retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1 || !isRetryable(error)) {
        throw error;
      }
      
      const delay = Math.pow(2, i) * 1000; // 1s, 2s, 4s
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

function isRetryable(error) {
  return error.code === 'SERVICE_UNAVAILABLE' || 
         error.code === 'RATE_LIMIT_EXCEEDED' ||
         error.message === 'Network request failed';
}
```


## Testing Strategy

### Testing Pyramid

```
        /\
       /  \
      / E2E \         10% - End-to-End Tests
     /______\
    /        \
   /Integration\      30% - Integration Tests
  /____________\
 /              \
/   Unit Tests   \    60% - Unit Tests
/________________\
```

### Unit Testing

**Backend (Jest + Supertest)**:

```javascript
// Example: Compatibility scoring unit test
describe('Compatibility Scoring', () => {
  test('should calculate budget score correctly', () => {
    const user1 = { budget_min: 800, budget_max: 1200 };
    const user2 = { budget_min: 1000, budget_max: 1400 };
    
    const score = calculateBudgetScore(user1, user2);
    
    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThanOrEqual(100);
  });
  
  test('should return 0 for non-overlapping budgets', () => {
    const user1 = { budget_min: 500, budget_max: 800 };
    const user2 = { budget_min: 1500, budget_max: 2000 };
    
    const score = calculateBudgetScore(user1, user2);
    
    expect(score).toBe(0);
  });
});
```

**Frontend (Jest + React Native Testing Library)**:

```javascript
// Example: Profile form validation test
import { render, fireEvent } from '@testing-library/react-native';
import ProfileForm from './ProfileForm';

describe('ProfileForm', () => {
  test('should show error for invalid budget', () => {
    const { getByTestId, getByText } = render(<ProfileForm />);
    
    const budgetInput = getByTestId('budget-min-input');
    fireEvent.changeText(budgetInput, '-100');
    fireEvent.press(getByTestId('submit-button'));
    
    expect(getByText('Budget must be greater than 0')).toBeTruthy();
  });
});
```

### Integration Testing

**API Integration Tests**:

```javascript
// Example: User registration flow
describe('POST /api/v1/auth/register', () => {
  test('should create user and send verification email', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'test@nyu.edu',
        password: 'SecurePass123!',
        name: 'Test User',
        role: 'student'
      });
    
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.userId).toBeDefined();
    
    // Verify user in database
    const user = await db.query(
      'SELECT * FROM users WHERE email = $1',
      ['test@nyu.edu']
    );
    expect(user.rows.length).toBe(1);
    expect(user.rows[0].verified_email).toBe(false);
  });
});
```

**Database Integration Tests**:

```javascript
// Example: Proximity search test
describe('Proximity Search', () => {
  beforeEach(async () => {
    await seedTestListings();
  });
  
  test('should return listings within radius', async () => {
    const listings = await searchListings({
      latitude: 40.7308,
      longitude: -73.9973,
      radius: 2
    });
    
    expect(listings.length).toBeGreaterThan(0);
    listings.forEach(listing => {
      expect(listing.distance_miles).toBeLessThanOrEqual(2);
    });
  });
});
```

### End-to-End Testing

**Mobile App E2E (Detox)**:

```javascript
// Example: Complete user flow
describe('Roommate Matching Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });
  
  test('should complete full matching flow', async () => {
    // Login
    await element(by.id('email-input')).typeText('emma@nyu.edu');
    await element(by.id('password-input')).typeText('password123');
    await element(by.id('login-button')).tap();
    
    // Navigate to search
    await element(by.id('search-tab')).tap();
    
    // Apply filters
    await element(by.id('university-dropdown')).tap();
    await element(by.text('NYU')).tap();
    await element(by.id('search-button')).tap();
    
    // View match
    await waitFor(element(by.id('match-card-0')))
      .toBeVisible()
      .withTimeout(5000);
    await element(by.id('match-card-0')).tap();
    
    // Send message
    await element(by.id('message-button')).tap();
    await element(by.id('message-input')).typeText('Hi! Looking for a roommate?');
    await element(by.id('send-button')).tap();
    
    // Verify message sent
    await expect(element(by.text('Hi! Looking for a roommate?'))).toBeVisible();
  });
});
```

### Performance Testing

**Load Testing (Artillery)**:

```yaml
# artillery-config.yml
config:
  target: 'https://api.Housemate.com'
  phases:
    - duration: 60
      arrivalRate: 10
      name: "Warm up"
    - duration: 300
      arrivalRate: 50
      name: "Sustained load"
  
scenarios:
  - name: "Search listings"
    flow:
      - post:
          url: "/api/v1/auth/login"
          json:
            email: "test@example.com"
            password: "password"
          capture:
            - json: "$.data.token"
              as: "token"
      - get:
          url: "/api/v1/listings/search?radius=5"
          headers:
            Authorization: "Bearer {{ token }}"
```

### Test Coverage Goals

- Unit Tests: 80% code coverage
- Integration Tests: All critical API endpoints
- E2E Tests: Core user flows (registration, matching, messaging, listing)
- Performance: API response time < 500ms for 90% of requests under load


## Security Considerations

### Authentication and Authorization

**JWT Token Structure**:
```json
{
  "userId": "usr_abc123",
  "email": "user@example.com",
  "role": "student",
  "verificationLevel": "basic",
  "iat": 1705315200,
  "exp": 1705401600
}
```

**Token Management**:
- Access tokens: 24-hour expiration
- Refresh tokens: 30-day expiration, stored in secure HTTP-only cookies
- Token rotation on refresh
- Blacklist for revoked tokens (Redis)

**Password Security**:
```javascript
const bcrypt = require('bcrypt');

async function hashPassword(password) {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
}

async function verifyPassword(password, hash) {
  return await bcrypt.compare(password, hash);
}
```

**Password Requirements**:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

### Data Protection

**Encryption at Rest**:
- Database: AWS RDS encryption enabled
- S3 buckets: AES-256 encryption
- ID documents: Client-side encryption before upload

**Encryption in Transit**:
- HTTPS/TLS 1.3 for all API communication
- WSS (WebSocket Secure) for messaging
- Certificate pinning in mobile app

**PII Handling**:
- Minimal data collection
- Email addresses hashed for search/matching
- Phone numbers (if added) stored encrypted
- Right to deletion (GDPR/CCPA compliance)

### Input Validation

**Request Validation Middleware**:
```javascript
const Joi = require('joi');

const profileSchema = Joi.object({
  age: Joi.number().integer().min(18).max(100).required(),
  budget_min: Joi.number().integer().min(0).required(),
  budget_max: Joi.number().integer().min(Joi.ref('budget_min')).required(),
  smoking: Joi.boolean().required(),
  pets_allowed: Joi.boolean().required(),
  sleep_habits: Joi.string().valid('night_owl', 'early_bird', 'flexible').required()
});

function validateProfile(req, res, next) {
  const { error } = profileSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: error.details[0].message
      }
    });
  }
  next();
}
```

**SQL Injection Prevention**:
- Parameterized queries only
- No string concatenation for SQL
- ORM/query builder usage (e.g., Knex.js)

**XSS Prevention**:
- Content Security Policy headers
- Input sanitization for user-generated content
- Output encoding in frontend

### Rate Limiting

```javascript
const rateLimit = require('express-rate-limit');

// General API rate limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later'
});

// Stricter limit for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 attempts per window
  skipSuccessfulRequests: true
});

app.use('/api/', apiLimiter);
app.use('/api/v1/auth/', authLimiter);
```

### Content Moderation

**AI Moderation Rules**:
```javascript
function flagSuspiciousListing(listing) {
  const flags = [];
  
  // Price anomaly detection
  const marketAverage = getMarketAverage(listing.location);
  if (listing.rent < marketAverage * 0.5) {
    flags.push('PRICE_TOO_LOW');
  }
  
  // Missing critical information
  if (!listing.photos || listing.photos.length === 0) {
    flags.push('NO_PHOTOS');
  }
  
  // Suspicious keywords
  const suspiciousKeywords = ['wire transfer', 'western union', 'urgent', 'act now'];
  const description = listing.description.toLowerCase();
  if (suspiciousKeywords.some(keyword => description.includes(keyword))) {
    flags.push('SUSPICIOUS_KEYWORDS');
  }
  
  return flags;
}
```

**Manual Review Queue**:
- Flagged listings reviewed within 24 hours
- Moderator dashboard with approve/reject actions
- User notification on listing status change

### GDPR/CCPA Compliance

**Data Subject Rights**:
- Right to access: API endpoint to export user data
- Right to deletion: Soft delete with 30-day grace period
- Right to rectification: Profile update endpoints
- Right to portability: JSON export of all user data

**Privacy Controls**:
- Opt-in for marketing communications
- Granular notification preferences
- Profile visibility settings (public, verified users only)

### Audit Logging

```javascript
// Log sensitive actions
async function auditLog(action, userId, details) {
  await db.query(
    `INSERT INTO audit_logs (action, user_id, details, ip_address, timestamp)
     VALUES ($1, $2, $3, $4, NOW())`,
    [action, userId, JSON.stringify(details), req.ip]
  );
}

// Example usage
await auditLog('PROFILE_UPDATE', userId, { 
  fields: ['budget_min', 'budget_max'],
  oldValues: { budget_min: 800, budget_max: 1200 },
  newValues: { budget_min: 900, budget_max: 1300 }
});
```


## Deployment and Infrastructure

### AWS Infrastructure

**Compute**:
- EC2 instances: t3.medium (2 vCPU, 4GB RAM) for API servers
- Auto Scaling Group: Min 2, Max 10 instances
- Application Load Balancer for traffic distribution
- ECS for containerized deployment (optional)

**Database**:
- RDS PostgreSQL 15: db.t3.medium (2 vCPU, 4GB RAM)
- Multi-AZ deployment for high availability
- Automated backups with 7-day retention
- Read replicas for scaling read operations

**Caching**:
- ElastiCache Redis: cache.t3.micro (1 vCPU, 0.5GB RAM)
- Cluster mode disabled for MVP
- Automatic failover enabled

**Storage**:
- S3 buckets with versioning enabled
- Lifecycle policies: Archive to Glacier after 90 days
- CloudFront CDN with edge locations

**Networking**:
- VPC with public and private subnets
- NAT Gateway for private subnet internet access
- Security groups for network isolation
- Route 53 for DNS management

### CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test
      - run: npm run lint
  
  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run build
      - uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      - run: |
          docker build -t Housemate-api .
          docker tag Housemate-api:latest $ECR_REGISTRY/Housemate-api:latest
          docker push $ECR_REGISTRY/Housemate-api:latest
  
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - run: |
          aws ecs update-service \
            --cluster Housemate-cluster \
            --service Housemate-api \
            --force-new-deployment
```

### Environment Configuration

**Development**:
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://localhost:5432/Housemate_dev
REDIS_URL=redis://localhost:6379
AWS_REGION=us-east-1
S3_BUCKET=Housemate-dev
GOOGLE_MAPS_API_KEY=dev_key
JWT_SECRET=dev_secret
```

**Production**:
```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://prod-db.rds.amazonaws.com:5432/Housemate
REDIS_URL=redis://prod-cache.elasticache.amazonaws.com:6379
AWS_REGION=us-east-1
S3_BUCKET=Housemate-prod
GOOGLE_MAPS_API_KEY=prod_key
JWT_SECRET=<secure-random-secret>
SENTRY_DSN=<sentry-url>
```

### Monitoring and Logging

**CloudWatch Metrics**:
- API response times (p50, p95, p99)
- Error rates by endpoint
- Database connection pool usage
- Cache hit/miss rates
- Active WebSocket connections

**CloudWatch Alarms**:
- High error rate (> 5% for 5 minutes)
- Slow response time (p95 > 1s for 5 minutes)
- High CPU usage (> 80% for 10 minutes)
- Database connection exhaustion

**Application Logging**:
```javascript
const winston = require('winston');
const CloudWatchTransport = require('winston-cloudwatch');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new CloudWatchTransport({
      logGroupName: '/aws/Housemate/api',
      logStreamName: process.env.INSTANCE_ID,
      awsRegion: 'us-east-1'
    })
  ]
});

// Usage
logger.info('User registered', { userId, email });
logger.error('Database error', { error: err.message, stack: err.stack });
```

**Error Tracking (Sentry)**:
```javascript
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

### Backup and Disaster Recovery

**Database Backups**:
- Automated daily snapshots (7-day retention)
- Manual snapshots before major deployments
- Point-in-time recovery enabled (5-minute granularity)

**S3 Backups**:
- Versioning enabled on all buckets
- Cross-region replication for critical data
- Lifecycle policies for cost optimization

**Disaster Recovery Plan**:
1. RTO (Recovery Time Objective): 4 hours
2. RPO (Recovery Point Objective): 1 hour
3. Failover procedure documented
4. Quarterly DR drills

### Cost Estimation (Monthly)

| Service | Configuration | Estimated Cost |
|---------|--------------|----------------|
| EC2 (2x t3.medium) | 24/7 operation | $120 |
| RDS PostgreSQL | db.t3.medium, Multi-AZ | $150 |
| ElastiCache Redis | cache.t3.micro | $25 |
| S3 Storage | 100GB | $3 |
| CloudFront | 500GB transfer | $40 |
| Load Balancer | ALB | $25 |
| SageMaker | Inference endpoint | $50 |
| Google Maps API | 10K requests/day | $50 |
| **Total** | | **~$463/month** |

Note: Costs will scale with user growth. Auto-scaling and caching strategies help optimize costs.


## Mobile App Design

### Screen Architecture

**Navigation Structure**:
```
App
├── Auth Stack (Unauthenticated)
│   ├── Welcome Screen
│   ├── Login Screen
│   ├── Register Screen
│   └── Email Verification Screen
│
└── Main Stack (Authenticated)
    ├── Tab Navigator
    │   ├── Home Tab
    │   │   └── Suggested Matches Screen
    │   ├── Search Tab
    │   │   ├── Roommate Search Screen
    │   │   └── Listing Search Screen
    │   ├── Messages Tab
    │   │   ├── Conversations List Screen
    │   │   └── Chat Screen
    │   └── Profile Tab
    │       ├── My Profile Screen
    │       ├── Edit Profile Screen
    │       └── Settings Screen
    │
    └── Modal Stack
        ├── Match Detail Screen
        ├── Listing Detail Screen
        ├── Create Listing Screen
        └── Report Screen
```

### Key Screen Designs

#### 1. Suggested Matches Screen

**Layout**:
- Header with filter button
- Scrollable list of match cards
- Each card shows: photo, name, age, compatibility score, budget, key lifestyle traits
- "View Profile" and "Message" buttons

**State Management**:
```javascript
const [matches, setMatches] = useState([]);
const [loading, setLoading] = useState(true);
const [filters, setFilters] = useState({
  radius: 5,
  budgetMin: 0,
  budgetMax: 5000
});

useEffect(() => {
  fetchMatches(filters);
}, [filters]);
```

#### 2. Listing Search Screen

**Layout**:
- Search bar with location input
- Filter chips (price, lease terms, amenities)
- Map view toggle
- Scrollable listing cards with photos, rent, distance, commute time
- "View Details" button

**Features**:
- Real-time search as user types
- Map markers for listings
- Saved searches

#### 3. Chat Screen

**Layout**:
- Header with match name and photo
- Message list (reverse chronological)
- Input field with send button
- Icebreaker prompts (collapsible)

**Real-time Updates**:
```javascript
useEffect(() => {
  messagingService.connect(authToken);
  
  messagingService.on('new_message', (message) => {
    if (message.conversationId === currentConversation) {
      setMessages(prev => [...prev, message]);
    }
  });
  
  return () => messagingService.disconnect();
}, []);
```

#### 4. Create Listing Screen

**Layout**:
- Multi-step form (3 steps)
  - Step 1: Basic info (rent, utilities, deposit, lease terms)
  - Step 2: Location and amenities
  - Step 3: Photos and video upload
- Progress indicator
- "Save Draft" and "Publish" buttons

**Photo Upload**:
```javascript
import * as ImagePicker from 'expo-image-picker';

async function pickImage() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsMultipleSelection: true,
    quality: 0.8,
    maxFiles: 5
  });
  
  if (!result.canceled) {
    uploadPhotos(result.assets);
  }
}
```

### UI Component Library

**Design System**:
- Color Palette:
  - Primary: #4A90E2 (Blue)
  - Secondary: #50C878 (Green)
  - Accent: #FF6B6B (Red)
  - Background: #F8F9FA (Light Gray)
  - Text: #2C3E50 (Dark Gray)

**Typography**:
- Headings: Inter Bold
- Body: Inter Regular
- Captions: Inter Light

**Common Components**:
```javascript
// MatchCard.js
export function MatchCard({ match, onPress, onMessage }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image source={{ uri: match.photo }} style={styles.photo} />
      <View style={styles.info}>
        <Text style={styles.name}>{match.name}, {match.age}</Text>
        <View style={styles.scoreContainer}>
          <Text style={styles.score}>{match.compatibilityScore}% Match</Text>
        </View>
        <Text style={styles.budget}>
          ${match.budget.min} - ${match.budget.max}/mo
        </Text>
        <View style={styles.traits}>
          {!match.smoking && <Chip label="Non-smoker" />}
          {match.pets_allowed && <Chip label="Pet-friendly" />}
        </View>
      </View>
      <Button title="Message" onPress={onMessage} />
    </TouchableOpacity>
  );
}
```

### Offline Support

**Strategy**:
- Cache user profile locally
- Cache recent matches and conversations
- Queue messages for sending when online
- Show offline indicator

**Implementation**:
```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

// Cache profile
async function cacheProfile(profile) {
  await AsyncStorage.setItem('user_profile', JSON.stringify(profile));
}

// Check connectivity
const [isOnline, setIsOnline] = useState(true);

useEffect(() => {
  const unsubscribe = NetInfo.addEventListener(state => {
    setIsOnline(state.isConnected);
  });
  
  return () => unsubscribe();
}, []);
```

### Push Notifications

**Setup**:
```javascript
import * as Notifications from 'expo-notifications';

async function registerForPushNotifications() {
  const { status } = await Notifications.requestPermissionsAsync();
  
  if (status === 'granted') {
    const token = await Notifications.getExpoPushTokenAsync();
    await sendTokenToServer(token.data);
  }
}

// Handle notifications
Notifications.addNotificationReceivedListener(notification => {
  console.log('Notification received:', notification);
});

Notifications.addNotificationResponseReceivedListener(response => {
  // Navigate to relevant screen
  const { screen, params } = response.notification.request.content.data;
  navigation.navigate(screen, params);
});
```

### Performance Optimization

**Image Optimization**:
- Use react-native-fast-image for caching
- Lazy load images in lists
- Compress images before upload

**List Performance**:
```javascript
import { FlashList } from '@shopify/flash-list';

<FlashList
  data={matches}
  renderItem={({ item }) => <MatchCard match={item} />}
  estimatedItemSize={200}
  keyExtractor={item => item.userId}
/>
```

**Code Splitting**:
- Lazy load screens not in initial view
- Split large components
- Use React.memo for expensive components


## Design Decisions and Rationale

### 1. React Native vs Native Development

**Decision**: Use React Native

**Rationale**:
- Single codebase for iOS and Android reduces development time by 40-50%
- Large ecosystem of libraries and community support
- Faster iteration and hot reloading for development
- Sufficient performance for MVP requirements
- Team can leverage JavaScript/TypeScript expertise

**Trade-offs**:
- Slightly lower performance than native (acceptable for MVP)
- Some platform-specific features require native modules
- Larger app bundle size

### 2. PostgreSQL vs MongoDB

**Decision**: Use PostgreSQL

**Rationale**:
- Structured data with clear relationships (users, profiles, listings, messages)
- ACID compliance for transactional integrity
- PostGIS extension for geospatial queries
- Strong consistency requirements for matching and messaging
- Better support for complex queries and joins

**Trade-offs**:
- Less flexible schema (requires migrations)
- Vertical scaling limitations (mitigated by read replicas)

### 3. REST API vs GraphQL

**Decision**: Use REST API for MVP

**Rationale**:
- Simpler to implement and debug
- Well-understood by team
- Sufficient for MVP requirements
- Easier caching strategies
- Lower learning curve for frontend developers

**Future Consideration**: Migrate to GraphQL for better mobile performance and flexible queries

### 4. WebSocket vs Polling for Messaging

**Decision**: Use WebSocket (Socket.io)

**Rationale**:
- Real-time bidirectional communication
- Lower latency for message delivery
- Reduced server load compared to polling
- Better user experience for chat

**Trade-offs**:
- Requires persistent connections
- More complex scaling (addressed with Redis adapter)

### 5. Logistic Regression vs Deep Learning for ML

**Decision**: Start with Logistic Regression

**Rationale**:
- Simpler to implement and interpret
- Faster training and inference
- Sufficient for MVP with limited data
- Lower computational costs
- Easier to debug and explain predictions

**Future Consideration**: Upgrade to collaborative filtering or neural networks with more data

### 6. Client-Side vs Server-Side Video Compression

**Decision**: Server-side compression with AWS Lambda

**Rationale**:
- Consistent quality across all uploads
- Reduces mobile app complexity
- Offloads processing from user devices
- Better control over output format and bitrate
- Handles large files without app crashes

**Trade-offs**:
- Increased AWS costs (acceptable for MVP scale)
- Slight delay in video availability

### 7. Caching Strategy

**Decision**: Multi-layer caching (Redis + CloudFront)

**Rationale**:
- Redis for API responses and computed data (match scores, geolocation)
- CloudFront for static assets (photos, videos)
- Reduces database load and API response times
- Cost-effective for read-heavy workload

**Cache Invalidation**:
- Profile updates: Invalidate user's match cache
- Listing updates: Invalidate search result cache
- Time-based expiration: 24 hours for most cached data

### 8. Monolithic vs Microservices Architecture

**Decision**: Monolithic architecture for MVP

**Rationale**:
- Simpler deployment and debugging
- Faster development velocity
- Lower operational complexity
- Sufficient for MVP scale (1,000 users)
- Easier to refactor later with clear boundaries

**Future Consideration**: Extract high-load services (ML, messaging) into microservices as scale increases

### 9. Email Verification vs SMS Verification

**Decision**: Email verification for MVP

**Rationale**:
- Lower cost (AWS SES vs SMS providers)
- University email verification builds trust
- Sufficient for student demographic
- Easier to implement

**Future Consideration**: Add SMS verification for professionals or as premium feature

### 10. Static University List vs Dynamic Integration

**Decision**: Static list of 10-20 universities for MVP

**Rationale**:
- Faster implementation
- Sufficient for pilot launch in 2-3 cities
- No dependency on external university APIs
- Easier to curate and maintain quality

**Future Consideration**: Integrate with university databases or allow user-submitted universities with verification

## Open Questions and Future Enhancements

### Open Questions

1. **Lease Transfer Liability**: How to handle legal aspects of sudo agent lease transfers?
   - Recommendation: Add disclaimer, require users to contact landlords directly

2. **Payment Integration**: Should we facilitate rent payments or security deposits?
   - MVP Decision: No payment processing, users handle offline
   - Future: Integrate Stripe for security deposits

3. **Background Checks**: Should we offer third-party background check integration?
   - MVP Decision: No, rely on two-tier verification
   - Future: Partner with background check providers

4. **Roommate Agreements**: Should we provide legal templates?
   - MVP Decision: No, recommend users consult legal resources
   - Future: Partner with legal services for templates

### Future Enhancements

**Phase 2 Features**:
- Video calls for virtual apartment tours
- Bill-splitting and expense tracking
- University-specific forums and groups
- Roommate compatibility quizzes
- Calendar integration for move-in coordination

**Monetization Strategy**:
- Freemium model: Basic features free, premium verification paid
- Transaction fees: 2-3% on facilitated lease transfers
- Featured listings: Pay to boost visibility
- University partnerships: Sponsored housing options

**Scalability Improvements**:
- Migrate to microservices for ML and messaging
- Implement GraphQL for mobile API
- Add Elasticsearch for advanced search
- Deploy multi-region for global expansion

**Advanced ML Features**:
- Deep learning for image-based apartment quality scoring
- NLP for analyzing user bios and chat compatibility
- Recommendation system for personalized listing suggestions
- Fraud detection using anomaly detection algorithms

