/**
 * Analytics Service
 * 
 * Logs API endpoint usage, response times, user actions, and ML model metrics
 */

import logger from '../config/logger';
import redisClient from '../config/redis';

export interface AnalyticsEvent {
  event: string;
  userId?: string;
  properties?: Record<string, any>;
  timestamp: Date;
  requestId?: string;
}

export interface APIMetrics {
  endpoint: string;
  method: string;
  statusCode: number;
  responseTime: number;
  userId?: string;
  timestamp: Date;
  requestId?: string;
}

export interface UserAction {
  action: string;
  userId: string;
  resourceId?: string;
  resourceType?: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface MLMetrics {
  modelName: string;
  predictionId?: string;
  inputFeatures?: Record<string, any>;
  prediction?: any;
  actualOutcome?: any;
  accuracy?: number;
  latency: number;
  timestamp: Date;
}

class AnalyticsService {
  /**
   * Log an analytics event
   */
  async logEvent(event: AnalyticsEvent): Promise<void> {
    try {
      logger.info('Analytics Event', {
        type: 'analytics_event',
        event: event.event,
        userId: event.userId,
        properties: event.properties,
        timestamp: event.timestamp,
        requestId: event.requestId,
      });

      // Store in Redis for real-time analytics (optional)
      await this.storeInRedis('events', event);
    } catch (error) {
      logger.error('Failed to log analytics event', { error, event });
    }
  }

  /**
   * Log API endpoint metrics
   */
  async logAPIMetrics(metrics: APIMetrics): Promise<void> {
    try {
      logger.info('API Metrics', {
        type: 'api_metrics',
        endpoint: metrics.endpoint,
        method: metrics.method,
        statusCode: metrics.statusCode,
        responseTime: metrics.responseTime,
        userId: metrics.userId,
        timestamp: metrics.timestamp,
        requestId: metrics.requestId,
      });

      // Store aggregated metrics in Redis
      await this.aggregateAPIMetrics(metrics);
    } catch (error) {
      logger.error('Failed to log API metrics', { error, metrics });
    }
  }

  /**
   * Log user action
   */
  async logUserAction(action: UserAction): Promise<void> {
    try {
      logger.info('User Action', {
        type: 'user_action',
        action: action.action,
        userId: action.userId,
        resourceId: action.resourceId,
        resourceType: action.resourceType,
        metadata: action.metadata,
        timestamp: action.timestamp,
      });

      // Store in Redis for analytics
      await this.storeInRedis('user_actions', action);
    } catch (error) {
      logger.error('Failed to log user action', { error, action });
    }
  }

  /**
   * Log ML model metrics
   */
  async logMLMetrics(metrics: MLMetrics): Promise<void> {
    try {
      logger.info('ML Metrics', {
        type: 'ml_metrics',
        modelName: metrics.modelName,
        predictionId: metrics.predictionId,
        prediction: metrics.prediction,
        actualOutcome: metrics.actualOutcome,
        accuracy: metrics.accuracy,
        latency: metrics.latency,
        timestamp: metrics.timestamp,
      });

      // Store ML metrics for model monitoring
      await this.storeMLMetrics(metrics);
    } catch (error) {
      logger.error('Failed to log ML metrics', { error, metrics });
    }
  }

  /**
   * Track search performed
   */
  async trackSearch(
    userId: string,
    searchType: 'roommate' | 'listing',
    filters: Record<string, any>,
    resultsCount: number
  ): Promise<void> {
    await this.logUserAction({
      action: `${searchType}_search`,
      userId,
      metadata: {
        filters,
        resultsCount,
      },
      timestamp: new Date(),
    });
  }

  /**
   * Track match interaction
   */
  async trackMatchInteraction(
    userId: string,
    matchUserId: string,
    action: 'viewed' | 'accepted' | 'rejected' | 'messaged',
    compatibilityScore?: number
  ): Promise<void> {
    await this.logUserAction({
      action: `match_${action}`,
      userId,
      resourceId: matchUserId,
      resourceType: 'match',
      metadata: {
        compatibilityScore,
      },
      timestamp: new Date(),
    });
  }

  /**
   * Track listing interaction
   */
  async trackListingInteraction(
    userId: string,
    listingId: string,
    action: 'viewed' | 'created' | 'updated' | 'contacted'
  ): Promise<void> {
    await this.logUserAction({
      action: `listing_${action}`,
      userId,
      resourceId: listingId,
      resourceType: 'listing',
      timestamp: new Date(),
    });
  }

  /**
   * Get API metrics summary
   */
  async getAPIMetricsSummary(
    endpoint?: string,
    timeRange: number = 3600
  ): Promise<{
    totalRequests: number;
    avgResponseTime: number;
    errorRate: number;
    requestsByStatus: Record<number, number>;
  }> {
    try {
      const key = endpoint
        ? `api_metrics:${endpoint}:${Math.floor(Date.now() / 1000 / timeRange)}`
        : `api_metrics:all:${Math.floor(Date.now() / 1000 / timeRange)}`;

      const data = await redisClient.hgetall(key);

      if (!data || Object.keys(data).length === 0) {
        return {
          totalRequests: 0,
          avgResponseTime: 0,
          errorRate: 0,
          requestsByStatus: {},
        };
      }

      const totalRequests = parseInt(data.total_requests || '0');
      const totalResponseTime = parseInt(data.total_response_time || '0');
      const errorCount = parseInt(data.error_count || '0');

      return {
        totalRequests,
        avgResponseTime: totalRequests > 0 ? totalResponseTime / totalRequests : 0,
        errorRate: totalRequests > 0 ? errorCount / totalRequests : 0,
        requestsByStatus: JSON.parse(data.requests_by_status || '{}'),
      };
    } catch (error) {
      logger.error('Failed to get API metrics summary', { error });
      return {
        totalRequests: 0,
        avgResponseTime: 0,
        errorRate: 0,
        requestsByStatus: {},
      };
    }
  }

  /**
   * Store data in Redis with TTL
   */
  private async storeInRedis(type: string, data: any): Promise<void> {
    try {
      const key = `analytics:${type}:${Date.now()}`;
      await redisClient.setex(key, 86400, JSON.stringify(data)); // 24 hour TTL
    } catch (error) {
      logger.error('Failed to store in Redis', { error, type });
    }
  }

  /**
   * Aggregate API metrics in Redis
   */
  private async aggregateAPIMetrics(metrics: APIMetrics): Promise<void> {
    try {
      const timeWindow = Math.floor(Date.now() / 1000 / 3600); // 1 hour windows
      const key = `api_metrics:${metrics.endpoint}:${timeWindow}`;

      // Increment counters
      await redisClient.hincrby(key, 'total_requests', 1);
      await redisClient.hincrby(key, 'total_response_time', metrics.responseTime);

      if (metrics.statusCode >= 400) {
        await redisClient.hincrby(key, 'error_count', 1);
      }

      // Track status code distribution
      const statusKey = `status_${metrics.statusCode}`;
      await redisClient.hincrby(key, statusKey, 1);

      // Set expiration (7 days)
      await redisClient.expire(key, 604800);
    } catch (error) {
      logger.error('Failed to aggregate API metrics', { error, metrics });
    }
  }

  /**
   * Store ML metrics for monitoring
   */
  private async storeMLMetrics(metrics: MLMetrics): Promise<void> {
    try {
      const key = `ml_metrics:${metrics.modelName}:${Date.now()}`;
      await redisClient.setex(key, 604800, JSON.stringify(metrics)); // 7 day TTL

      // Track average latency
      const latencyKey = `ml_latency:${metrics.modelName}`;
      await redisClient.lpush(latencyKey, metrics.latency.toString());
      await redisClient.ltrim(latencyKey, 0, 999); // Keep last 1000 predictions
      await redisClient.expire(latencyKey, 604800);

      // Track accuracy if available
      if (metrics.accuracy !== undefined) {
        const accuracyKey = `ml_accuracy:${metrics.modelName}`;
        await redisClient.lpush(accuracyKey, metrics.accuracy.toString());
        await redisClient.ltrim(accuracyKey, 0, 999);
        await redisClient.expire(accuracyKey, 604800);
      }
    } catch (error) {
      logger.error('Failed to store ML metrics', { error, metrics });
    }
  }

  /**
   * Get ML model performance summary
   */
  async getMLPerformanceSummary(modelName: string): Promise<{
    avgLatency: number;
    avgAccuracy: number;
    predictionCount: number;
  }> {
    try {
      const latencyKey = `ml_latency:${modelName}`;
      const accuracyKey = `ml_accuracy:${modelName}`;

      const latencies = await redisClient.lrange(latencyKey, 0, -1);
      const accuracies = await redisClient.lrange(accuracyKey, 0, -1);

      const avgLatency =
        latencies.length > 0
          ? latencies.reduce((sum: number, val: string) => sum + parseFloat(val), 0) / latencies.length
          : 0;

      const avgAccuracy =
        accuracies.length > 0
          ? accuracies.reduce((sum: number, val: string) => sum + parseFloat(val), 0) / accuracies.length
          : 0;

      return {
        avgLatency,
        avgAccuracy,
        predictionCount: latencies.length,
      };
    } catch (error) {
      logger.error('Failed to get ML performance summary', { error, modelName });
      return {
        avgLatency: 0,
        avgAccuracy: 0,
        predictionCount: 0,
      };
    }
  }
}

export const analyticsService = new AnalyticsService();
