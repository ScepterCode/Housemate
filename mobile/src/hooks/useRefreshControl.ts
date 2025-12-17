import { useState, useCallback } from 'react';

/**
 * Custom hook for pull-to-refresh functionality
 * @param onRefresh Async function to call when refreshing
 * @returns Object with refreshing state and refresh handler
 */
export function useRefreshControl(onRefresh: () => Promise<void>) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } catch (error) {
      console.error('Error during refresh:', error);
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh]);

  return {
    refreshing,
    onRefresh: handleRefresh,
  };
}
