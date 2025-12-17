import redisClient from '../config/redis';
import logger from '../config/logger';

/**
 * Cache Key Naming Conventions:
 * 
 * - match:search:{userId}:{filters_hash} - Match search results
 * - match:suggested:{userId} - Suggested matches for a user
 * - match:compatibility:{userId1}:{userId2} - Compatibility score between two users
 * - listing:search:{filters_hash} - Listing search results
 * - listing:detail:{listingId} - Individual listing details
 * - geo:commute:{originKey}:{destKey}:{mode} - Commute calculation results
 * - geo:distance:{originKey}:{destKey} - Distance calculation results
 * - ml:prediction:{userId1}:{userId2} - ML model predictions
 * - profile:{userId} - User profile data
 * - user:{userId} - User data
 */

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
}

/**
 * Get a value from cache
 */
export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const value = await redisClient.get(key);
    
    if (!value) {
      return null;
    }
    
    return JSON.parse(value) as T;
  } catch (error) {
    logger.error('Cache get error', {
      key,
      error: error instanceof Error ? error.message : error,
    });
    return null;
  }
}

/**
 * Set a value in cache with optional TTL
 */
export async function cacheSet(
  key: string,
  value: any,
  options?: CacheOptions
): Promise<boolean> {
  try {
    const serialized = JSON.stringify(value);
    
    if (options?.ttl) {
      await redisClient.setex(key, options.ttl, serialized);
    } else {
      await redisClient.set(key, serialized);
    }
    
    return true;
  } catch (error) {
    logger.error('Cache set error', {
      key,
      error: error instanceof Error ? error.message : error,
    });
    return false;
  }
}

/**
 * Delete a value from cache
 */
export async function cacheDelete(key: string): Promise<boolean> {
  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    logger.error('Cache delete error', {
      key,
      error: error instanceof Error ? error.message : error,
    });
    return false;
  }
}

/**
 * Delete multiple keys matching a pattern
 */
export async function cacheDeletePattern(pattern: string): Promise<number> {
  try {
    const keys = await redisClient.keys(pattern);
    
    if (keys.length === 0) {
      return 0;
    }
    
    await redisClient.del(...keys);
    return keys.length;
  } catch (error) {
    logger.error('Cache delete pattern error', {
      pattern,
      error: error instanceof Error ? error.message : error,
    });
    return 0;
  }
}

/**
 * Set expiration time for a key
 */
export async function cacheExpire(key: string, seconds: number): Promise<boolean> {
  try {
    await redisClient.expire(key, seconds);
    return true;
  } catch (error) {
    logger.error('Cache expire error', {
      key,
      seconds,
      error: error instanceof Error ? error.message : error,
    });
    return false;
  }
}

/**
 * Check if a key exists in cache
 */
export async function cacheExists(key: string): Promise<boolean> {
  try {
    const exists = await redisClient.exists(key);
    return exists === 1;
  } catch (error) {
    logger.error('Cache exists error', {
      key,
      error: error instanceof Error ? error.message : error,
    });
    return false;
  }
}

/**
 * Get multiple values from cache
 */
export async function cacheGetMultiple<T>(keys: string[]): Promise<(T | null)[]> {
  try {
    if (keys.length === 0) {
      return [];
    }
    
    const values = await redisClient.mget(...keys);
    
    return values.map((value) => {
      if (!value) {
        return null;
      }
      try {
        return JSON.parse(value) as T;
      } catch {
        return null;
      }
    });
  } catch (error) {
    logger.error('Cache get multiple error', {
      keys,
      error: error instanceof Error ? error.message : error,
    });
    return keys.map(() => null);
  }
}

/**
 * Set multiple values in cache
 */
export async function cacheSetMultiple(
  entries: Array<{ key: string; value: any; ttl?: number }>
): Promise<boolean> {
  try {
    const pipeline = redisClient.pipeline();
    
    for (const entry of entries) {
      const serialized = JSON.stringify(entry.value);
      
      if (entry.ttl) {
        pipeline.setex(entry.key, entry.ttl, serialized);
      } else {
        pipeline.set(entry.key, serialized);
      }
    }
    
    await pipeline.exec();
    return true;
  } catch (error) {
    logger.error('Cache set multiple error', {
      error: error instanceof Error ? error.message : error,
    });
    return false;
  }
}

/**
 * Increment a counter in cache
 */
export async function cacheIncrement(key: string, amount: number = 1): Promise<number> {
  try {
    const result = await redisClient.incrby(key, amount);
    return result;
  } catch (error) {
    logger.error('Cache increment error', {
      key,
      amount,
      error: error instanceof Error ? error.message : error,
    });
    return 0;
  }
}

/**
 * Get TTL (time to live) for a key
 */
export async function cacheGetTTL(key: string): Promise<number> {
  try {
    const ttl = await redisClient.ttl(key);
    return ttl;
  } catch (error) {
    logger.error('Cache get TTL error', {
      key,
      error: error instanceof Error ? error.message : error,
    });
    return -1;
  }
}

/**
 * Flush all cache (use with caution!)
 */
export async function cacheFlushAll(): Promise<boolean> {
  try {
    await redisClient.flushall();
    logger.warn('Cache flushed - all keys deleted');
    return true;
  } catch (error) {
    logger.error('Cache flush error', {
      error: error instanceof Error ? error.message : error,
    });
    return false;
  }
}

/**
 * Cache key builders for consistent naming
 */
export const CacheKeys = {
  // Match-related keys
  matchSearch: (userId: string, filtersHash: string) => 
    `match:search:${userId}:${filtersHash}`,
  
  matchSuggested: (userId: string) => 
    `match:suggested:${userId}`,
  
  matchCompatibility: (userId1: string, userId2: string) => {
    // Sort user IDs to ensure consistent key regardless of order
    const [id1, id2] = [userId1, userId2].sort();
    return `match:compatibility:${id1}:${id2}`;
  },
  
  // Listing-related keys
  listingSearch: (filtersHash: string) => 
    `listing:search:${filtersHash}`,
  
  listingDetail: (listingId: string) => 
    `listing:detail:${listingId}`,
  
  // Geolocation-related keys
  geoCommute: (originKey: string, destKey: string, mode: string) => 
    `geo:commute:${originKey}:${destKey}:${mode}`,
  
  geoDistance: (originKey: string, destKey: string) => 
    `geo:distance:${originKey}:${destKey}`,
  
  // ML-related keys
  mlPrediction: (userId1: string, userId2: string) => {
    const [id1, id2] = [userId1, userId2].sort();
    return `ml:prediction:${id1}:${id2}`;
  },
  
  // User-related keys
  profile: (userId: string) => 
    `profile:${userId}`,
  
  user: (userId: string) => 
    `user:${userId}`,
};

/**
 * Default TTL values (in seconds)
 */
export const CacheTTL = {
  SHORT: 300, // 5 minutes
  MEDIUM: 1800, // 30 minutes
  LONG: 3600, // 1 hour
  DAY: 86400, // 24 hours
  WEEK: 604800, // 7 days
};
