import { useState, useEffect } from 'react';
import { networkService, NetworkStatus } from '../services/network.service';

/**
 * Hook to monitor network connectivity status
 */
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [status, setStatus] = useState<NetworkStatus>('online');

  useEffect(() => {
    // Get initial status
    networkService.getStatus().then((initialStatus) => {
      setStatus(initialStatus);
      setIsOnline(initialStatus === 'online');
    });

    // Subscribe to status changes
    const unsubscribe = networkService.subscribe((newStatus) => {
      setStatus(newStatus);
      setIsOnline(newStatus === 'online');
    });

    // Cleanup subscription
    return () => {
      unsubscribe();
    };
  }, []);

  return { isOnline, isOffline: !isOnline, status };
};
