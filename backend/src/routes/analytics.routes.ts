/**
 * Analytics Routes
 * 
 * Endpoints for retrieving analytics and monitoring data
 */

import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';
import { analyticsService } from '../services/analytics.service';

const router = Router();

/**
 * GET /api/v1/analytics/api-metrics
 * Get API metrics summary
 * Admin only
 */
router.get('/api-metrics', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { endpoint, timeRange } = req.query;
    
    const metrics = await analyticsService.getAPIMetricsSummary(
      endpoint as string | undefined,
      timeRange ? parseInt(timeRange as string) : undefined
    );
    
    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/analytics/ml-performance
 * Get ML model performance metrics
 * Admin only
 */
router.get('/ml-performance', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { modelName = 'compatibility_model' } = req.query;
    
    const performance = await analyticsService.getMLPerformanceSummary(modelName as string);
    
    res.json({
      success: true,
      data: performance,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/analytics/health
 * Get system health metrics
 * Admin only
 */
router.get('/health', authenticate, requireAdmin, async (req, res, next) => {
  try {
    // Get various health metrics
    const apiMetrics = await analyticsService.getAPIMetricsSummary();
    const mlPerformance = await analyticsService.getMLPerformanceSummary('compatibility_model');
    
    const health = {
      api: {
        totalRequests: apiMetrics.totalRequests,
        avgResponseTime: Math.round(apiMetrics.avgResponseTime),
        errorRate: (apiMetrics.errorRate * 100).toFixed(2) + '%',
        status: apiMetrics.errorRate < 0.05 ? 'healthy' : 'degraded',
      },
      ml: {
        avgLatency: Math.round(mlPerformance.avgLatency),
        avgAccuracy: (mlPerformance.avgAccuracy * 100).toFixed(2) + '%',
        predictionCount: mlPerformance.predictionCount,
        status: mlPerformance.avgLatency < 500 ? 'healthy' : 'degraded',
      },
      timestamp: new Date().toISOString(),
    };
    
    res.json({
      success: true,
      data: health,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
