# API Documentation

## Overview

The Housemate API is a RESTful API that powers the Housemate mobile application. This document provides comprehensive information about all available endpoints, authentication, and usage examples.

**Base URL:** `https://api.housemate.app/api/v1`

**API Version:** 1.0

## Authentication

### JWT Token Authentication

Most endpoints require authentication using JWT (JSON Web Token). Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Obtaining a Token

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "userId": "usr_abc123",
      "email": "user@example.com",
      "name": "John Doe"
    }
  }
}
```

## Error Handling

### Error Response Format

All errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": []
  },
  "timestamp": "2025-11-23T10:30:00Z",
  "requestId": "req_abc123"
}
```

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (authentication required) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate resource) |
| 429 | Too Many Requests (rate limit exceeded) |
| 500 | Internal Server Error |
| 503 | Service Unavailable |

## Rate Limiting

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 attempts per 15 minutes

Rate limit headers included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1700740800
```

## Endpoints

### Authentication

#### Register User

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe",
  "role": "student"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "userId": "usr_abc123",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "student",
    "verificationEmailSent": true
  },
  "message": "Registration successful. Please check your email to verify your account."
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

#### Verify Email

```http
GET /auth/verify-email?token=<verification-token>
```

#### Resend Verification Email

```http
POST /auth/resend-verification
Content-Type: application/json

{
  "email": "user@example.com"
}
```

### Profiles

#### Get Profile

```http
GET /profiles/:userId
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "userId": "usr_abc123",
    "name": "John Doe",
    "age": 22,
    "gender": "male",
    "pronouns": "he/him",
    "photoUrl": "https://cdn.housemate.app/photos/usr_abc123.jpg",
    "budgetMin": 800,
    "budgetMax": 1200,
    "smoking": false,
    "petsAllowed": false,
    "sleepHabits": "early_bird",
    "accessibilityNeeded": false,
    "university": "NYU",
    "major": "Computer Science",
    "bio": "Looking for a quiet roommate near campus.",
    "verifiedStudent": true,
    "verificationLevel": "basic"
  }
}
```

#### Create Profile

```http
POST /profiles
Authorization: Bearer <token>
Content-Type: application/json

{
  "age": 22,
  "gender": "male",
  "pronouns": "he/him",
  "budgetMin": 800,
  "budgetMax": 1200,
  "smoking": false,
  "petsAllowed": false,
  "sleepHabits": "early_bird",
  "accessibilityNeeded": false,
  "university": "NYU",
  "major": "Computer Science",
  "bio": "Looking for a quiet roommate near campus."
}
```

#### Update Profile

```http
PUT /profiles/:userId
Authorization: Bearer <token>
Content-Type: application/json

{
  "budgetMin": 900,
  "budgetMax": 1300,
  "bio": "Updated bio text"
}
```

#### Upload Profile Photo

```http
PATCH /profiles/:userId/photo
Authorization: Bearer <token>
Content-Type: multipart/form-data

photo: <file>
```

### Matching

#### Get Suggested Matches

```http
GET /matches/suggested
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "matches": [
      {
        "userId": "usr_xyz789",
        "name": "Sarah Chen",
        "age": 20,
        "photo": "https://cdn.housemate.app/photos/usr_xyz789.jpg",
        "compatibilityScore": 87,
        "budget": {
          "min": 900,
          "max": 1100
        },
        "lifestyle": {
          "smoking": false,
          "petsAllowed": false,
          "sleepHabits": "early_bird"
        },
        "university": "NYU",
        "major": "Computer Science",
        "verifiedStudent": true,
        "distance": 1.2
      }
    ],
    "total": 5
  }
}
```

#### Search Roommates

```http
GET /matches/search?location=NYU&radius=3&budgetMin=800&budgetMax=1200&pets=false&smoking=false
Authorization: Bearer <token>
```

**Query Parameters:**
- `location` (required): University name or coordinates
- `radius` (optional): Search radius in miles (1-5, default: 5)
- `budgetMin` (optional): Minimum budget
- `budgetMax` (optional): Maximum budget
- `smoking` (optional): true/false
- `pets` (optional): true/false
- `sleepHabits` (optional): night_owl, early_bird, flexible
- `leaseTerms` (optional): short_term, semester, annual

#### Calculate Compatibility

```http
POST /matches/calculate-compatibility
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId1": "usr_abc123",
  "userId2": "usr_xyz789"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "score": 87,
    "breakdown": {
      "budget": 85,
      "lifestyle": 90,
      "location": 88
    },
    "distance": 1.2
  }
}
```

### Listings

#### Get Listing

```http
GET /listings/:listingId
Authorization: Bearer <token>
```

#### Search Listings

```http
GET /listings/search?latitude=40.7308&longitude=-73.9973&radius=3&priceMin=1000&priceMax=2000
Authorization: Bearer <token>
```

**Query Parameters:**
- `latitude` (required): Latitude
- `longitude` (required): Longitude
- `radius` (optional): Search radius in miles (1-5, default: 5)
- `priceMin` (optional): Minimum total rent (including utilities)
- `priceMax` (optional): Maximum total rent
- `leaseTerms` (optional): short_term, semester, annual
- `amenities` (optional): Comma-separated list

#### Create Listing

```http
POST /listings
Authorization: Bearer <token>
Content-Type: application/json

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

#### Upload Listing Photos

```http
POST /listings/:listingId/photos
Authorization: Bearer <token>
Content-Type: multipart/form-data

photos: <file1>, <file2>, ...
```

#### Upload Video Tour

```http
POST /listings/:listingId/video
Authorization: Bearer <token>
Content-Type: multipart/form-data

video: <file>
```

#### Get Commute Information

```http
GET /listings/:listingId/commute
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "listingId": "lst_def456",
    "destination": "NYU",
    "walking": {
      "duration": 900,
      "durationText": "15 mins",
      "distance": 1200,
      "distanceText": "1.2 km",
      "formattedText": "15-minute walk to NYU"
    },
    "transit": {
      "duration": 600,
      "durationText": "10 mins",
      "distance": 1500,
      "distanceText": "1.5 km",
      "formattedText": "10-minute transit to NYU"
    }
  }
}
```

### Geolocation

#### Get Universities

```http
GET /geo/universities
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "universityId": "uni_001",
      "name": "New York University",
      "city": "New York",
      "state": "NY",
      "latitude": 40.7308,
      "longitude": -73.9973
    }
  ]
}
```

#### Get Coworking Spaces

```http
GET /geo/coworking-spaces?city=New York
Authorization: Bearer <token>
```

#### Calculate Distance

```http
POST /geo/calculate-distance
Authorization: Bearer <token>
Content-Type: application/json

{
  "origin": {
    "latitude": 40.7308,
    "longitude": -73.9973
  },
  "destination": {
    "latitude": 40.7589,
    "longitude": -73.9851
  }
}
```

### Messages

#### Get Conversations

```http
GET /messages/conversations
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "conversationId": "conv_abc123",
      "otherUserId": "usr_xyz789",
      "otherUserName": "Sarah Chen",
      "otherUserPhoto": "https://cdn.housemate.app/photos/usr_xyz789.jpg",
      "lastMessage": "Hi! Are you still looking for a roommate?",
      "lastMessageAt": "2025-11-23T10:30:00Z",
      "unreadCount": 2
    }
  ]
}
```

#### Get Conversation Messages

```http
GET /messages/conversations/:conversationId?limit=50&offset=0
Authorization: Bearer <token>
```

#### Send Message

```http
POST /messages/conversations/:conversationId/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Hi! Are you still looking for a roommate?"
}
```

#### Get Icebreaker Prompts

```http
GET /messages/icebreakers
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "student": [
      "What's your typical study schedule?",
      "Do you prefer studying at home or in libraries?",
      "What's your major and what year are you in?"
    ],
    "professional": [
      "What's your typical work schedule?",
      "Do you work from home or commute to an office?",
      "What industry are you in?"
    ],
    "general": [
      "What are your hobbies outside of work/school?",
      "How do you like to spend weekends?",
      "What's important to you in a living space?"
    ]
  }
}
```

### Moderation

#### Submit Report

```http
POST /moderation/reports
Authorization: Bearer <token>
Content-Type: application/json

{
  "reportedUserId": "usr_xyz789",
  "issueType": "harassment",
  "description": "User sent inappropriate messages"
}
```

**Issue Types:**
- `fraud`
- `harassment`
- `spam`
- `inappropriate_content`
- `other`

#### Get Reports (Admin Only)

```http
GET /moderation/reports?status=pending
Authorization: Bearer <admin-token>
```

#### Resolve Report (Admin Only)

```http
PATCH /moderation/reports/:reportId/resolve
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "resolutionNotes": "Investigated and took appropriate action"
}
```

### Feedback

#### Submit Feedback

```http
POST /feedback
Authorization: Bearer <token>
Content-Type: application/json

{
  "feedbackType": "video_tour",
  "rating": 5,
  "comment": "Great video quality!",
  "metadata": {
    "listingId": "lst_def456"
  }
}
```

**Feedback Types:**
- `video_tour`
- `match_accuracy`
- `coworking_filter`
- `general`

#### Get My Feedback

```http
GET /feedback/my-feedback?limit=50
Authorization: Bearer <token>
```

#### Get Feedback Statistics (Admin Only)

```http
GET /feedback/statistics
Authorization: Bearer <admin-token>
```

### Analytics

#### Track Event

```http
POST /analytics/events
Authorization: Bearer <token>
Content-Type: application/json

{
  "eventName": "match_viewed",
  "properties": {
    "matchId": "usr_xyz789",
    "compatibilityScore": 87
  }
}
```

## Webhooks

### Video Processing Complete

When a video tour is processed, a webhook is sent to the configured URL:

```http
POST <your-webhook-url>
Content-Type: application/json

{
  "event": "video.processed",
  "listingId": "lst_def456",
  "videoUrl": "https://cdn.housemate.app/videos/lst_def456.mp4",
  "status": "success",
  "timestamp": "2025-11-23T10:30:00Z"
}
```

## SDK Examples

### JavaScript/TypeScript

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://api.housemate.app/api/v1',
  timeout: 30000,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login
const login = async (email: string, password: string) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

// Get suggested matches
const getSuggestedMatches = async () => {
  const response = await api.get('/matches/suggested');
  return response.data.data.matches;
};

// Search listings
const searchListings = async (params: {
  latitude: number;
  longitude: number;
  radius?: number;
  priceMin?: number;
  priceMax?: number;
}) => {
  const response = await api.get('/listings/search', { params });
  return response.data.data;
};
```

### Python

```python
import requests

class HousemateAPI:
    def __init__(self, base_url='https://api.housemate.app/api/v1'):
        self.base_url = base_url
        self.token = None
    
    def login(self, email, password):
        response = requests.post(
            f'{self.base_url}/auth/login',
            json={'email': email, 'password': password}
        )
        data = response.json()
        self.token = data['data']['token']
        return data
    
    def get_headers(self):
        return {
            'Authorization': f'Bearer {self.token}',
            'Content-Type': 'application/json'
        }
    
    def get_suggested_matches(self):
        response = requests.get(
            f'{self.base_url}/matches/suggested',
            headers=self.get_headers()
        )
        return response.json()['data']['matches']
    
    def search_listings(self, latitude, longitude, radius=5):
        params = {
            'latitude': latitude,
            'longitude': longitude,
            'radius': radius
        }
        response = requests.get(
            f'{self.base_url}/listings/search',
            params=params,
            headers=self.get_headers()
        )
        return response.json()['data']
```

## Testing

### Postman Collection

Import the Postman collection for easy API testing:

```bash
# Download collection
curl -o housemate-api.postman_collection.json \
  https://api.housemate.app/docs/postman-collection.json

# Import into Postman
```

### Test Credentials

For testing purposes, use these credentials:

```
Email: test@example.com
Password: TestPass123!
```

**Note:** Test data is reset daily.

## Changelog

### v1.0.0 (2025-11-23)
- Initial API release
- Authentication endpoints
- Profile management
- Roommate matching
- Listing management
- Messaging
- Geolocation services
- Moderation
- Feedback collection
- Analytics

## Support

- **Documentation**: https://docs.housemate.app
- **API Status**: https://status.housemate.app
- **Support Email**: api-support@housemate.app
- **Developer Forum**: https://forum.housemate.app

---

**Last Updated:** November 2025  
**API Version:** 1.0  
**Maintained By:** API Team
