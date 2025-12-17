import { Request, Response, NextFunction } from 'express';
import logger from '../config/logger';
import { AppError } from '../utils/errors';

/**
 * Centralized error handling middleware
 * Handles all errors thrown in the application
 */
export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Default values
  let statusCode = 500;
  let code = 'INTERNAL_SERVER_ERROR';
  let message = 'An unexpected error occurred';
  let details: any = undefined;

  // Check if it's an operational error (AppError)
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
    
    // Include validation details if available
    if ('details' in err && err.details) {
      details = err.details;
    }
  } else {
    // For non-operational errors, only expose message in development
    if (process.env.NODE_ENV !== 'production') {
      message = err.message;
    }
  }

  // Log error with request context
  const errorLog = {
    requestId: req.requestId,
    method: req.method,
    url: req.url,
    statusCode,
    code,
    message: err.message,
    stack: err.stack,
    userId: (req as any).user?.userId,
    ip: req.ip,
  };

  // Log based on severity
  if (statusCode >= 500) {
    logger.error('Server Error', errorLog);
  } else if (statusCode >= 400) {
    logger.warn('Client Error', errorLog);
  }

  // Build error response
  const errorResponse: any = {
    success: false,
    error: {
      code,
      message,
      ...(details && { details }),
    },
    timestamp: new Date().toISOString(),
    requestId: req.requestId,
  };

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
  }

  res.status(statusCode).json(errorResponse);
}

/**
 * Middleware to handle 404 errors for undefined routes
 */
export function notFoundHandler(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const error = {
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.url} not found`,
    },
    timestamp: new Date().toISOString(),
    requestId: req.requestId,
  };

  logger.warn('Route not found', {
    requestId: req.requestId,
    method: req.method,
    url: req.url,
    ip: req.ip,
  });

  res.status(404).json(error);
}

/**
 * Async error wrapper to catch errors in async route handlers
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
