import { Alert } from 'react-native';

export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: any;
}

/**
 * Retry configuration for exponential backoff
 */
export interface RetryConfig {
  maxRetries?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffMultiplier?: number;
}

const DEFAULT_RETRY_CONFIG: Required<RetryConfig> = {
  maxRetries: 3,
  initialDelay: 1000, // 1 second
  maxDelay: 10000, // 10 seconds
  backoffMultiplier: 2,
};

/**
 * Parse error from various sources into a consistent format
 */
export function parseError(error: any): ApiError {
  // Handle Axios errors
  if (error.response) {
    return {
      message: error.response.data?.message || 'An error occurred',
      code: error.response.data?.code,
      statusCode: error.response.status,
      details: error.response.data?.details,
    };
  }

  // Handle network errors
  if (error.request) {
    return {
      message: 'Network error. Please check your connection.',
      code: 'NETWORK_ERROR',
      statusCode: 0,
    };
  }

  // Handle generic errors
  if (error instanceof Error) {
    return {
      message: error.message,
      code: 'UNKNOWN_ERROR',
    };
  }

  // Handle string errors
  if (typeof error === 'string') {
    return {
      message: error,
      code: 'UNKNOWN_ERROR',
    };
  }

  return {
    message: 'An unexpected error occurred',
    code: 'UNKNOWN_ERROR',
  };
}

/**
 * Get user-friendly error message based on error code
 */
export function getUserFriendlyMessage(error: ApiError): string {
  const errorMessages: Record<string, string> = {
    NETWORK_ERROR: 'Unable to connect. Please check your internet connection.',
    UNAUTHORIZED: 'Your session has expired. Please log in again.',
    FORBIDDEN: "You don't have permission to perform this action.",
    NOT_FOUND: 'The requested resource was not found.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    SERVER_ERROR: 'Server error. Please try again later.',
    TIMEOUT: 'Request timed out. Please try again.',
  };

  // Check by error code
  if (error.code && errorMessages[error.code]) {
    return errorMessages[error.code];
  }

  // Check by status code
  if (error.statusCode) {
    if (error.statusCode === 401) return errorMessages.UNAUTHORIZED;
    if (error.statusCode === 403) return errorMessages.FORBIDDEN;
    if (error.statusCode === 404) return errorMessages.NOT_FOUND;
    if (error.statusCode === 422) return errorMessages.VALIDATION_ERROR;
    if (error.statusCode >= 500) return errorMessages.SERVER_ERROR;
  }

  return error.message || 'An unexpected error occurred';
}

/**
 * Show error alert to user
 */
export function showErrorAlert(error: any, title: string = 'Error') {
  const parsedError = parseError(error);
  const message = getUserFriendlyMessage(parsedError);

  Alert.alert(title, message, [{ text: 'OK' }]);
}

/**
 * Calculate delay for exponential backoff
 */
function calculateDelay(attempt: number, config: Required<RetryConfig>): number {
  const delay = config.initialDelay * Math.pow(config.backoffMultiplier, attempt);
  return Math.min(delay, config.maxDelay);
}

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Determine if error is retryable
 */
function isRetryableError(error: any): boolean {
  const parsedError = parseError(error);

  // Don't retry client errors (4xx except 408, 429)
  if (parsedError.statusCode) {
    if (parsedError.statusCode >= 400 && parsedError.statusCode < 500) {
      // Retry timeout and rate limit errors
      return parsedError.statusCode === 408 || parsedError.statusCode === 429;
    }
  }

  // Retry network errors and server errors
  return (
    parsedError.code === 'NETWORK_ERROR' ||
    parsedError.code === 'TIMEOUT' ||
    (parsedError.statusCode !== undefined && parsedError.statusCode >= 500)
  );
}

/**
 * Retry a function with exponential backoff
 * @param fn Function to retry
 * @param config Retry configuration
 * @returns Promise with function result
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  config: RetryConfig = {}
): Promise<T> {
  const finalConfig = { ...DEFAULT_RETRY_CONFIG, ...config };
  let lastError: any;

  for (let attempt = 0; attempt <= finalConfig.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Don't retry if it's the last attempt
      if (attempt === finalConfig.maxRetries) {
        break;
      }

      // Don't retry if error is not retryable
      if (!isRetryableError(error)) {
        break;
      }

      // Calculate delay and wait
      const delay = calculateDelay(attempt, finalConfig);
      console.log(`Retry attempt ${attempt + 1}/${finalConfig.maxRetries} after ${delay}ms`);
      await sleep(delay);
    }
  }

  throw lastError;
}

/**
 * Handle async errors with optional retry
 */
export async function handleAsyncError<T>(
  fn: () => Promise<T>,
  options: {
    retry?: boolean;
    retryConfig?: RetryConfig;
    showAlert?: boolean;
    alertTitle?: string;
    onError?: (error: ApiError) => void;
  } = {}
): Promise<T | null> {
  try {
    if (options.retry) {
      return await retryWithBackoff(fn, options.retryConfig);
    }
    return await fn();
  } catch (error) {
    const parsedError = parseError(error);

    // Show alert if requested
    if (options.showAlert) {
      showErrorAlert(parsedError, options.alertTitle);
    }

    // Call custom error handler
    if (options.onError) {
      options.onError(parsedError);
    }

    return null;
  }
}

/**
 * Create a fallback value handler for failed API calls
 */
export function withFallback<T>(
  promise: Promise<T>,
  fallbackValue: T
): Promise<T> {
  return promise.catch((error) => {
    console.warn('API call failed, using fallback value:', error);
    return fallbackValue;
  });
}
