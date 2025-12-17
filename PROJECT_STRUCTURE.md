# Housemate MVP - Project Structure

## Overview

This document describes the complete project structure for the Housemate MVP application.

## Directory Structure

```
housemate-mvp/
├── .kiro/
│   └── specs/
│       └── housemate-mvp/
│           ├── requirements.md      # Feature requirements
│           ├── design.md            # System design
│           └── tasks.md             # Implementation tasks
│
├── backend/                         # Node.js/Express API Server
│   ├── src/
│   │   ├── config/                  # Configuration files
│   │   │   ├── database.ts          # PostgreSQL connection
│   │   │   └── redis.ts             # Redis connection
│   │   ├── types/                   # TypeScript type definitions
│   │   │   └── index.ts
│   │   └── index.ts                 # Application entry point
│   ├── database/
│   │   └── init.sql                 # Database initialization
│   ├── .env.example                 # Environment variables template
│   ├── .eslintrc.json               # ESLint configuration
│   ├── .prettierrc                  # Prettier configuration
│   ├── .gitignore                   # Git ignore rules
│   ├── .dockerignore                # Docker ignore rules
│   ├── Dockerfile                   # Docker image definition
│   ├── jest.config.js               # Jest test configuration
│   ├── nodemon.json                 # Nodemon configuration
│   ├── package.json                 # Dependencies and scripts
│   └── tsconfig.json                # TypeScript configuration
│
├── mobile/                          # React Native Mobile App (Expo)
│   ├── src/
│   │   ├── config/                  # Configuration files
│   │   │   └── api.ts               # API client setup
│   │   └── types/                   # TypeScript type definitions
│   │       └── index.ts
│   ├── assets/                      # Images, fonts, etc.
│   │   └── .gitkeep
│   ├── .env.example                 # Environment variables template
│   ├── .eslintrc.json               # ESLint configuration
│   ├── .prettierrc                  # Prettier configuration
│   ├── .gitignore                   # Git ignore rules
│   ├── app.json                     # Expo configuration
│   ├── App.tsx                      # Application entry point
│   ├── babel.config.js              # Babel configuration
│   ├── jest.config.js               # Jest test configuration
│   ├── package.json                 # Dependencies and scripts
│   └── tsconfig.json                # TypeScript configuration
│
├── .husky/                          # Git hooks
│   └── pre-commit                   # Pre-commit hook
│
├── .gitignore                       # Root Git ignore rules
├── docker-compose.yml               # Docker services definition
├── README.md                        # Project overview
├── SETUP.md                         # Setup instructions
├── PROJECT_STRUCTURE.md             # This file
├── setup.sh                         # Setup script (macOS/Linux)
└── setup.ps1                        # Setup script (Windows)
```

## Backend Structure (Detailed)

The backend will be organized as follows (to be created in subsequent tasks):

```
backend/src/
├── config/                          # Configuration
│   ├── database.ts                  # PostgreSQL connection
│   ├── redis.ts                     # Redis connection
│   └── aws.ts                       # AWS SDK configuration
│
├── middleware/                      # Express middleware
│   ├── auth.ts                      # JWT authentication
│   ├── validation.ts                # Request validation
│   ├── errorHandler.ts              # Error handling
│   └── rateLimiter.ts               # Rate limiting
│
├── routes/                          # API routes
│   ├── auth.routes.ts               # Authentication endpoints
│   ├── profile.routes.ts            # Profile endpoints
│   ├── match.routes.ts              # Matching endpoints
│   ├── listing.routes.ts            # Listing endpoints
│   ├── message.routes.ts            # Messaging endpoints
│   ├── geo.routes.ts                # Geolocation endpoints
│   └── moderation.routes.ts         # Moderation endpoints
│
├── controllers/                     # Request handlers
│   ├── auth.controller.ts
│   ├── profile.controller.ts
│   ├── match.controller.ts
│   ├── listing.controller.ts
│   ├── message.controller.ts
│   ├── geo.controller.ts
│   └── moderation.controller.ts
│
├── services/                        # Business logic
│   ├── auth.service.ts
│   ├── profile.service.ts
│   ├── match.service.ts
│   ├── listing.service.ts
│   ├── message.service.ts
│   ├── geo.service.ts
│   ├── ml.service.ts                # ML model integration
│   └── moderation.service.ts
│
├── models/                          # Data models
│   ├── user.model.ts
│   ├── profile.model.ts
│   ├── listing.model.ts
│   ├── message.model.ts
│   └── report.model.ts
│
├── utils/                           # Utility functions
│   ├── logger.ts                    # Winston logger
│   ├── validation.ts                # Joi schemas
│   ├── email.ts                     # Email sending
│   ├── s3.ts                        # S3 operations
│   └── jwt.ts                       # JWT utilities
│
├── types/                           # TypeScript types
│   └── index.ts
│
├── socket/                          # WebSocket handlers
│   └── messaging.ts
│
└── index.ts                         # Application entry point
```

## Mobile Structure (Detailed)

The mobile app will be organized as follows (to be created in subsequent tasks):

```
mobile/src/
├── config/                          # Configuration
│   └── api.ts                       # API client
│
├── navigation/                      # React Navigation
│   ├── AuthNavigator.tsx            # Auth stack
│   ├── MainNavigator.tsx            # Main stack
│   └── TabNavigator.tsx             # Bottom tabs
│
├── screens/                         # Screen components
│   ├── auth/
│   │   ├── WelcomeScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   └── RegisterScreen.tsx
│   ├── home/
│   │   └── SuggestedMatchesScreen.tsx
│   ├── search/
│   │   ├── RoommateSearchScreen.tsx
│   │   └── ListingSearchScreen.tsx
│   ├── messages/
│   │   ├── ConversationsScreen.tsx
│   │   └── ChatScreen.tsx
│   ├── profile/
│   │   ├── MyProfileScreen.tsx
│   │   ├── EditProfileScreen.tsx
│   │   └── SettingsScreen.tsx
│   └── listings/
│       ├── CreateListingScreen.tsx
│       └── ListingDetailScreen.tsx
│
├── components/                      # Reusable components
│   ├── common/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Card.tsx
│   ├── match/
│   │   └── MatchCard.tsx
│   ├── listing/
│   │   └── ListingCard.tsx
│   └── message/
│       └── MessageBubble.tsx
│
├── services/                        # API services
│   ├── authService.ts
│   ├── profileService.ts
│   ├── matchService.ts
│   ├── listingService.ts
│   └── messageService.ts
│
├── hooks/                           # Custom React hooks
│   ├── useAuth.ts
│   ├── useApi.ts
│   └── useNetworkStatus.ts
│
├── context/                         # React Context
│   ├── AuthContext.tsx
│   └── ThemeContext.tsx
│
├── utils/                           # Utility functions
│   ├── storage.ts                   # AsyncStorage wrapper
│   ├── validation.ts                # Form validation
│   └── formatting.ts                # Data formatting
│
├── types/                           # TypeScript types
│   └── index.ts
│
└── constants/                       # Constants
    ├── colors.ts
    └── config.ts
```

## Database Schema

PostgreSQL tables (to be created in task 2):

- `users` - User accounts
- `profiles` - User profiles
- `listings` - Apartment listings
- `listing_photos` - Listing photos
- `conversations` - Chat conversations
- `messages` - Chat messages
- `match_interactions` - User interactions for ML
- `reports` - User reports
- `universities` - Static university data
- `coworking_spaces` - Static coworking space data

## Technology Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express 4.x
- **Language**: TypeScript
- **Database**: PostgreSQL 15 with PostGIS
- **Cache**: Redis 7
- **Real-time**: Socket.io
- **Testing**: Jest + Supertest
- **Linting**: ESLint + Prettier

### Mobile
- **Framework**: React Native 0.73
- **Platform**: Expo ~50.0
- **Language**: TypeScript
- **Navigation**: React Navigation 6
- **State**: React Context + React Query
- **Storage**: AsyncStorage
- **Testing**: Jest + React Native Testing Library
- **Linting**: ESLint + Prettier

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Cloud**: AWS (RDS, ElastiCache, S3, CloudFront, SES, SNS, SageMaker)
- **CI/CD**: GitHub Actions
- **Monitoring**: CloudWatch, Sentry

## Development Tools

- **Version Control**: Git
- **Code Quality**: ESLint, Prettier, Husky
- **API Testing**: Postman/Insomnia
- **Database Client**: pgAdmin/DBeaver
- **Redis Client**: RedisInsight

## Environment Variables

### Backend (.env)
- Database connection
- Redis connection
- JWT secrets
- AWS credentials
- Google Maps API key
- Email service configuration

### Mobile (.env)
- API URL
- Environment (dev/staging/prod)

## Next Steps

1. Run setup script to install dependencies
2. Start Docker services
3. Configure environment variables
4. Begin implementing tasks from `.kiro/specs/housemate-mvp/tasks.md`

## Notes

- All TypeScript files use strict mode
- Code follows ESLint and Prettier rules
- Git hooks enforce code quality before commits
- Tests are required for core functionality
- API follows RESTful conventions
- Mobile app supports iOS 15+ and Android 10+
