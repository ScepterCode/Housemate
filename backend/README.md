# Housemate Backend API

Node.js/Express REST API server for the Housemate platform.

## Tech Stack

- Node.js 18+
- Express 4.x
- TypeScript
- PostgreSQL 15 with PostGIS
- Redis 7
- Socket.io for real-time messaging

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15 (via Docker)
- Redis 7 (via Docker)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment file:
   ```bash
   cp .env.example .env
   ```

3. Start Docker services (from root directory):
   ```bash
   docker-compose up -d
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run lint:fix` - Fix linting issues
- `npm run format` - Format code with Prettier

## Project Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Request handlers
├── middleware/      # Express middleware
├── models/          # Data models
├── routes/          # API routes
├── services/        # Business logic
├── socket/          # WebSocket handlers
├── types/           # TypeScript types
├── utils/           # Utility functions
└── index.ts         # Entry point
```

## API Documentation

API endpoints will be documented as they are implemented. See the design document for planned endpoints.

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
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - Secret for JWT tokens
- `PORT` - Server port (default: 3000)

## Database

PostgreSQL with PostGIS extension for geospatial queries.

Connection is managed through `src/config/database.ts`.

## Caching

Redis is used for:
- API response caching
- Session storage
- Real-time messaging pub/sub

Connection is managed through `src/config/redis.ts`.

## Code Quality

- ESLint for linting
- Prettier for formatting
- Husky for Git hooks
- TypeScript for type safety

## License

MIT
