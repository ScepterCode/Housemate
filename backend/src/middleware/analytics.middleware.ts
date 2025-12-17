/**
 * Analytics Middleware
 * 
 * Automatically tracks API endpoint usage and response times
 */

import { Request, Response, NextFunction } from 'express';
import { analyticsService } from '../services/analytics.service';

/**
 * Middleware to track API metrics
 */
export const analyticsMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();

  // Capture the original end function
  const originalEnd = res.end;

  // Override the end function to capture metrics
  res.end = function (this: Response, ...args: any[]): Response {
    const responseTime = Date.now() - startTime;

    // Log API metrics asynchronously (don't block response)
    setImmediate(() => {
      analyticsService.logAPIMetrics({
        endpoint: req.path,
        method: req.method,
        statusCode: res.statusCode,
        responseTime,
        userId: (req as any).user?.userId,
        timestamp: new Date(),
        requestId: (req as any).id,
      });
    });

    // Call the original end function
    return originalEnd.apply(this, args);
  };

  next();
};
