// Load environment variables FIRST
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import { testConnection, closePool } from './config/database';
import { testRedisConnection, closeRedis } from './config/redis';
import authRoutes from './routes/auth.routes';
import adminRoutes from './routes/admin.routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { initializeSocket } from './config/socket';
import { generalLimiter } from './middleware/rateLimiter.middleware';
import { requestIdMiddleware } from './middleware/requestId.middleware';
import { loggingMiddleware } from './middleware/logging.middleware';
import { analyticsMiddleware } from './middleware/analytics.middleware';
import logger from './config/logger';
import {
  helmetConfig,
  corsConfig,
  enforceHttps,
  additionalSecurityHeaders,
} from './config/security';

const app = express();
const httpServer = http.createServer(app);
const PORT = process.env.PORT || 3000;

// Middleware - Order matters!
// 1. HTTPS enforcement (must be first in production)
app.use(enforceHttps);

// 2. Request ID (track all requests)
app.use(requestIdMiddleware);

// 3. Logging (after request ID)
app.use(loggingMiddleware);

// 4. Analytics tracking (after logging)
app.use(analyticsMiddleware);

// 5. Security headers (helmet)
app.use(helmetConfig);

// 6. Additional security headers
app.use(additionalSecurityHeaders);

// 7. CORS
app.use(corsConfig);

// 8. Body parsing
app.use(express.json({ limit: '10mb' })); // Limit payload size
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 9. Rate limiting (apply to all API routes)
app.use('/api', generalLimiter);

// Health check endpoint
app.get('/health', async (_req, res) => {
  const dbHealthy = await testConnection();
  const redisHealthy = await testRedisConnection();
  
  const status = dbHealthy && redisHealthy ? 'ok' : 'degraded';
  
  res.json({
    status,
    timestamp: new Date().toISOString(),
    database: dbHealthy ? 'connected' : 'disconnected',
    redis: redisHealthy ? 'connected' : 'disconnected',
  });
});

// API routes
app.get('/api/v1', (_req, res) => {
  res.json({ message: 'Housemate API v1' });
});

// Auth routes
app.use('/api/v1/auth', authRoutes);

// Profile routes
import profileRoutes from './routes/profile.routes';
app.use('/api/v1/profiles', profileRoutes);

// Match routes
import matchRoutes from './routes/match.routes';
app.use('/api/v1/matches', matchRoutes);

// Listing routes
import listingRoutes from './routes/listing.routes';
app.use('/api/v1/listings', listingRoutes);

// Geo routes
import geoRoutes from './routes/geo.routes';
app.use('/api/v1/geo', geoRoutes);

// Message routes
import messageRoutes from './routes/message.routes';
app.use('/api/v1/messages', messageRoutes);

// Admin routes
app.use('/api/v1/admin', adminRoutes);

// Moderation routes
import moderationRoutes from './routes/moderation.routes';
app.use('/api/v1/moderation', moderationRoutes);

// Analytics routes
import analyticsRoutes from './routes/analytics.routes';
app.use('/api/v1/analytics', analyticsRoutes);

// Feedback routes
import feedbackRoutes from './routes/feedback.routes';
app.use('/api/v1/feedback', feedbackRoutes);

// 404 handler for undefined routes (must be after all routes)
app.use(notFoundHandler);

// Error handling middleware (must be last)
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  await closeRedis();
  await closePool();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT signal received: closing HTTP server');
  await closeRedis();
  await closePool();
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception', {
    message: error.message,
    stack: error.stack,
  });
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any) => {
  logger.error('Unhandled Rejection', {
    reason: reason?.message || reason,
    stack: reason?.stack,
  });
  process.exit(1);
});

// Start server
async function startServer() {
  try {
    // Test database connection
    const dbConnected = await testConnection();
    if (!dbConnected) {
      logger.error('Failed to connect to database. Exiting...');
      process.exit(1);
    }

    logger.info('Database connection established');

    // Test Redis connection (optional)
    try {
      const redisConnected = await testRedisConnection();
      if (!redisConnected) {
        logger.warn('Redis connection failed. Caching will be disabled.');
      } else {
        logger.info('Redis connection established');
      }
    } catch (error) {
      logger.warn('Redis not available. Continuing without caching.');
    }

    // Initialize Socket.io (optional for now)
    try {
      await initializeSocket(httpServer);
      logger.info('Socket.io initialized');
    } catch (error) {
      logger.warn('Socket.io initialization failed. Real-time features disabled.');
    }

    httpServer.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('Failed to start server', {
      error: error instanceof Error ? error.message : error,
    });
    process.exit(1);
  }
}

startServer();

export default app;
