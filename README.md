# Housemate MVP

A mobile-first platform connecting college students and young professionals with compatible roommates and apartment sublets.

## Project Structure

```
housemate-mvp/
├── backend/          # Node.js/Express API server
├── mobile/           # React Native mobile app (Expo)
├── docker-compose.yml # Local development services
└── README.md
```

## Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Git

## Getting Started

### 1. Start Local Services

Start PostgreSQL and Redis using Docker Compose:

```bash
docker-compose up -d
```

Verify services are running:

```bash
docker-compose ps
```

### 2. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Copy the environment file and configure:

```bash
cp .env.example .env
```

Start the development server:

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### 3. Mobile App Setup

Navigate to the mobile directory and install dependencies:

```bash
cd mobile
npm install
```

Copy the environment file:

```bash
cp .env.example .env
```

Start the Expo development server:

```bash
npm start
```

Follow the Expo CLI instructions to run on iOS simulator, Android emulator, or physical device.

## Available Scripts

### Backend

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run format` - Format code with Prettier

### Mobile

- `npm start` - Start Expo development server
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm run web` - Run on web
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run format` - Format code with Prettier

## Development Workflow

1. Create a feature branch from `main`
2. Make your changes
3. Run linting and tests
4. Commit with descriptive messages
5. Push and create a pull request

## Code Quality

This project uses:

- **ESLint** for code linting
- **Prettier** for code formatting
- **Husky** for Git hooks
- **TypeScript** for type safety
- **Jest** for testing

## Database

PostgreSQL with PostGIS extension is used for:

- User and profile data
- Apartment listings
- Messages and conversations
- Geospatial queries

Redis is used for:

- API response caching
- Session storage
- Real-time messaging pub/sub

## Environment Variables

See `.env.example` files in `backend/` and `mobile/` directories for required configuration.

## Tech Stack

### Backend
- Node.js 18+
- Express 4.x
- TypeScript
- PostgreSQL 15 with PostGIS
- Redis 7
- Socket.io for real-time messaging

### Mobile
- React Native 0.73
- Expo ~50.0
- TypeScript
- React Navigation
- AsyncStorage

## Documentation

- [Requirements](.kiro/specs/housemate-mvp/requirements.md)
- [Design](.kiro/specs/housemate-mvp/design.md)
- [Tasks](.kiro/specs/housemate-mvp/tasks.md)

## License

MIT
