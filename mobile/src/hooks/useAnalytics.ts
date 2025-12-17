/**
 * useAnalytics Hook
 * 
 * React hook for tracking analytics events and screen views
 */

import { useEffect, useCallback, useRef } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  analyticsService,
  AnalyticsEvent,
  AnalyticsScreen,
} from '../services/analytics.service';

interface UseAnalyticsReturn {
  trackEvent: (event: AnalyticsEvent, properties?: Record<string, any>) => void;
  trackScreen: (screen: AnalyticsScreen, properties?: Record<string, any>) => void;
  trackTiming: (category: string, variable: string, timeMs: number) => void;
  trackError: (error: Error, context?: Record<string, any>) => void;
}

/**
 * Hook for tracking analytics events
 */
export function useAnalytics(): UseAnalyticsReturn {
  const trackEvent = useCallback(
    (event: AnalyticsEvent, properties?: Record<string, any>) => {
      analyticsService.trackEvent(event, properties);
    },
    []
  );

  const trackScreen = useCallback(
    (screen: AnalyticsScreen, properties?: Record<string, any>) => {
      analyticsService.trackScreen(screen, properties);
    },
    []
  );

  const trackTiming = useCallback(
    (category: string, variable: string, timeMs: number) => {
      analyticsService.trackTiming(category, variable, timeMs);
    },
    []
  );

  const trackError = useCallback((error: Error, context?: Record<string, any>) => {
    analyticsService.trackError(error, context);
  }, []);

  return {
    trackEvent,
    trackScreen,
    trackTiming,
    trackError,
  };
}

/**
 * Hook for automatic screen view tracking
 * Use this in screen components to automatically track when they're viewed
 */
export function useScreenTracking(
  screenName: AnalyticsScreen,
  properties?: Record<string, any>
): void {
  const route = useRoute();
  const hasTracked = useRef(false);

  useEffect(() => {
    // Track screen view only once when component mounts
    if (!hasTracked.current) {
      analyticsService.trackScreen(screenName, {
        ...properties,
        route_name: route.name,
        route_params: JSON.stringify(route.params || {}),
      });
      hasTracked.current = true;
    }
  }, [screenName, properties, route]);
}

/**
 * Hook for tracking component mount/unmount timing
 * Useful for performance monitoring
 */
export function usePerformanceTracking(
  componentName: string,
  category: string = 'component_render'
): void {
  const mountTime = useRef<number>(Date.now());

  useEffect(() => {
    // Track mount time
    const mountDuration = Date.now() - mountTime.current;
    analyticsService.trackTiming(category, `${componentName}_mount`, mountDuration);

    // Track unmount
    return () => {
      const totalDuration = Date.now() - mountTime.current;
      analyticsService.trackTiming(
        category,
        `${componentName}_total_time`,
        totalDuration
      );
    };
  }, [componentName, category]);
}

/**
 * Hook for tracking navigation patterns
 */
export function useNavigationTracking(): void {
  const navigation = useNavigation();
  const previousScreen = useRef<string | null>(null);

  useEffect(() => {
    const unsubscribe = navigation.addListener('state', () => {
      const currentRoute = navigation.getState().routes[navigation.getState().index];
      const currentScreen = currentRoute?.name;

      if (previousScreen.current && currentScreen) {
        analyticsService.trackNavigation(previousScreen.current, currentScreen);
      }

      previousScreen.current = currentScreen || null;
    });

    return unsubscribe;
  }, [navigation]);
}
