# Housemate Mobile Screens

This directory contains all screen components for the Housemate mobile app.

## Authentication Screens

### WelcomeScreen
- Entry point for unauthenticated users
- Displays app branding and key features
- Navigation to Login and Register screens

### LoginScreen
- Email and password login form
- Form validation with error messages
- Loading states during authentication
- Navigation to Register screen
- Secure token storage using AsyncStorage

### RegisterScreen
- User registration form with:
  - Full name input
  - Email input with validation
  - Password input with strength indicator
  - Role selection (Student/Professional)
- Form validation for all fields
- Password strength visualization
- Loading states during registration
- Navigation to Login screen after successful registration

## Profile Screens

### CreateProfileScreen
- Multi-step profile creation for new users
- Role-specific fields (student/professional)
- Budget range selection
- Lifestyle preferences
- Photo upload

### EditProfileScreen
- Edit existing user profile
- Update all profile fields
- Photo management

## Roommate Matching Screens

### SuggestedMatchesScreen
- Displays top 3-5 roommate matches based on user profile
- Shows compatibility percentage for each match
- Pull-to-refresh functionality
- Navigate to detailed profile or search
- Empty state with call-to-action

**Features:**
- Automatic match calculation based on profile
- Real-time compatibility scoring
- Quick access to search filters

### RoommateSearchScreen
- Advanced search for roommates with multiple filters
- Filter options:
  - Distance radius (1-10 miles)
  - Budget range (min/max)
  - Smoking preference
  - Pet preference
  - Sleep habits (night owl, early bird, flexible)
- Displays compatibility percentage for each match
- Active filter indicators
- Modal filter interface

**Features:**
- Real-time search results
- Filter persistence
- Reset filters option
- Empty state handling

### MatchDetailScreen
- View detailed profile of a potential roommate
- Full profile information display:
  - Profile photo
  - Age, gender, pronouns
  - Budget range
  - Lifestyle preferences
  - Education/professional info
  - Bio
- Send message button
- Loading and error states

**Features:**
- Complete profile view
- Direct messaging integration
- Accessibility information display

## Listing Screens

### CreateListingScreen
- Multi-step apartment listing creation (3 steps)
- Step 1: Basic information
  - Rent, utilities, deposit
  - Lease terms (short-term, semester, annual)
  - Move-in date
  - Sudo agent options (reason leaving, lease transferable)
- Step 2: Location and amenities
  - Address input
  - Latitude/longitude coordinates
  - Amenity selection (wifi, parking, laundry, etc.)
  - Description
- Step 3: Photos and video
  - Photo picker (up to 5 photos)
  - Video picker (30-60 seconds)
  - Upload progress indicator
- Form validation at each step
- Progress bar showing current step

**Features:**
- Multi-step form with validation
- Photo and video upload with progress tracking
- Sudo agent specific fields
- Amenity selection with chips
- Real-time validation feedback

## Upcoming Screens

The following screens will be implemented in future tasks:
- Apartment Listings Search
- Listing Detail
- Messaging/Chat
- Conversations List
- Settings

## Components

### MatchCard
Reusable component for displaying match information:
- Profile photo with placeholder
- Name, age, and verification badge
- Compatibility score with visual bar
- Budget range
- Lifestyle traits (smoking, pets, sleep habits)
- University/industry information
- Distance indicator

## Features

### Form Validation
- Email format validation
- Password strength requirements:
  - Minimum 8 characters
  - At least 1 uppercase letter
  - At least 1 lowercase letter
  - At least 1 number
  - At least 1 special character (@$!%*?&)
- Name length validation (2-100 characters)
- Budget range validation

### Error Handling
- Field-level error messages
- API error handling with user-friendly alerts
- Network error handling
- Retry mechanisms

### Loading States
- Activity indicators during API calls
- Disabled form inputs during submission
- Visual feedback for user actions
- Pull-to-refresh indicators

### Security
- Secure password input (masked)
- JWT token storage in AsyncStorage
- Automatic token inclusion in API requests

## API Integration

The screens use the following services:
- `authService` - Authentication operations
- `profileService` - Profile CRUD operations
- `matchService` - Roommate matching and search

## Navigation Structure

```
App
├── Auth Stack (Unauthenticated)
│   ├── Welcome
│   ├── Login
│   └── Register
│
└── Main Stack (Authenticated)
    └── Tab Navigator
        ├── Home Tab
        │   ├── Suggested Matches
        │   ├── Roommate Search
        │   └── Match Detail (Modal)
        ├── Messages Tab
        └── Profile Tab
```

## Styling

All screens follow the Housemate design system:
- Primary color: #4A90E2 (blue)
- Secondary color: #50C878 (green)
- Accent color: #FF6B6B (red)
- Background: #F8F9FA (light gray)
- Text colors: #2C3E50 (dark), #6C757D (gray)
- Error color: #DC3545 (red)
- Success color: #28A745 (green)

## Screen Conventions

Each screen should follow these conventions:
- Use TypeScript for type safety
- Include proper navigation types
- Handle loading and error states
- Follow the app's design system
- Include accessibility features
- Use pull-to-refresh where appropriate
- Show empty states with helpful messages
- Implement proper error boundaries
