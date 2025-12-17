import Redis from 'ioredis';
import logger from './logger';

// Redis client configuration
const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB || '0', 10),
  retryStrategy: (times: number) => {
    // Stop retrying after 2 attempts in development
    if (times > 2) {
      return null; // Stop retrying
    }
    return Math.min(times * 100, 500);
  },
  maxRetriesPerRequest: 1,
  enableReadyCheck: false,
  lazyConnect: true, // Don't connect immediately
  connectTimeout: 1000, // 1 second timeout
};

// Create Redis client instance
const redisClient = new Redis(redisConfig);

// Redis event handlers (suppress errors in development)
redisClient.on('connect', () => {
  logger.info('Redis client connected');
});

redisClient.on('ready', () => {
  logger.info('Redis client ready');
});

redisClient.on('error', (error: Error) => {
  // Suppress connection errors if Redis is optional
  if (process.env.NODE_ENV === 'development') {
    logger.debug('Redis error (optional service):', error.message);
  } else {
    logger.error('Redis client error', {
      message: error.message,
      stack: error.stack,
    });
  }
});

redisClient.on('close', () => {
  logger.debug('Redis client connection closed');
});

redisClient.on('reconnecting', () => {
  logger.debug('Redis client reconnecting');
});

// Test Redis connection
export async function testRedisConnection(): Promise<boolean> {
  try {
    await redisClient.connect();
    await redisClient.ping();
    logger.info('✓ Redis connected successfully');
    return true;
  } catch (error) {
    logger.warn('✗ Redis not available (optional service)');
    return false;
  }
}

// Close Redis connection (for graceful shutdown)
export async function closeRedis(): Promise<void> {
  await redisClient.quit();
  logger.info('Redis connection closed');
}

export default redisClient;
