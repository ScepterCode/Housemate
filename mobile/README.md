# Housemate Mobile App

React Native mobile application for iOS and Android built with Expo.

## Tech Stack

- React Native 0.73
- Expo ~50.0
- TypeScript
- React Navigation 6
- AsyncStorage

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI
- iOS Simulator (macOS) or Android Emulator

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment file:
   ```bash
   cp .env.example .env
   ```

3. Start Expo development server:
   ```bash
   npm start
   ```

4. Run on platform:
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your phone

## Available Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm run web` - Run on web
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run lint:fix` - Fix linting issues
- `npm run format` - Format code with Prettier
- `npm run type-check` - Check TypeScript types

## Project Structure

```
src/
├── components/      # Reusable components
├── config/          # Configuration
├── context/         # React Context
├── hooks/           # Custom hooks
├── navigation/      # React Navigation
├── screens/         # Screen components
├── services/        # API services
├── types/           # TypeScript types
└── utils/           # Utility functions
```

## Features

- User authentication
- Profile management
- Roommate matching
- Apartment listings
- Real-time messaging
- Push notifications
- Offline support

## Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Environment Variables

See `.env.example` for required environment variables.

Key variables:
- `API_URL` - Backend API URL

## Code Quality

- ESLint for linting
- Prettier for formatting
- TypeScript for type safety

## Building for Production

### iOS

```bash
expo build:ios
```

### Android

```bash
expo build:android
```

## License

MIT
