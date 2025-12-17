# Housemate Web Application

User-facing web application for the Housemate platform.

## Features

- **Authentication**: Login and registration for students and professionals
- **Profile Management**: Create and edit user profiles with preferences
- **Roommate Search**: Find compatible roommates based on budget, lifestyle, and location
- **Listing Search**: Browse available apartments and rooms
- **Create Listings**: Post your own apartment listings
- **Messaging**: Real-time chat with potential roommates

## Getting Started

### Prerequisites
- Node.js 18+
- Backend API running on http://localhost:3000

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at http://localhost:3002 (or 3003 if 3002 is in use)

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
webapp/
├── src/
│   ├── components/      # Reusable components
│   │   └── Layout.tsx   # Main layout with navigation
│   ├── context/         # React context providers
│   │   └── AuthContext.tsx
│   ├── pages/           # Page components
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── RoommateSearchPage.tsx
│   │   ├── ListingSearchPage.tsx
│   │   ├── CreateListingPage.tsx
│   │   └── MessagesPage.tsx
│   ├── services/        # API services
│   │   └── api.ts
│   ├── App.tsx          # Main app component with routing
│   └── main.tsx         # Entry point
├── public/              # Static assets
└── index.html           # HTML template
```

## API Integration

The webapp connects to the backend API at `/api/v1` through a Vite proxy configured in `vite.config.ts`.

All API calls are made through the `api` service which handles:
- Authentication headers
- Error handling
- Token management

## Authentication

User authentication is managed through the `AuthContext` which provides:
- `user`: Current user object
- `login(email, password)`: Login function
- `register(email, password, name, role)`: Registration function
- `logout()`: Logout function

Protected routes automatically redirect to login if the user is not authenticated.

## Available Routes

- `/login` - Login page
- `/register` - Registration page
- `/` - Home dashboard (protected)
- `/profile` - User profile management (protected)
- `/roommates` - Roommate search (protected)
- `/listings` - Listing search (protected)
- `/create-listing` - Create new listing (protected)
- `/messages` - Messaging interface (protected)

## Technologies

- **React 18** - UI library
- **TypeScript** - Type safety
- **React Router 7** - Routing
- **Axios** - HTTP client
- **Vite** - Build tool and dev server
- **Socket.io Client** - Real-time messaging (planned)

## Development Notes

- The app uses CSS modules for styling
- All forms include validation
- Error handling is implemented for all API calls
- The UI is responsive and mobile-friendly

## Next Steps

- Add Socket.io integration for real-time messaging
- Implement photo upload functionality
- Add map integration for location search
- Implement advanced filtering options
- Add user notifications
- Implement video tour playback
