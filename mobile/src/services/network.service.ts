import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

export type NetworkStatus = 'online' | 'offline';

class NetworkService {
  private listeners: Set<(status: NetworkStatus) => void> = new Set();
  private currentStatus: NetworkStatus = 'online';

  constructor() {
    this.initialize();
  }

  private initialize() {
    // Subscribe to network state changes
    NetInfo.addEventListener((state: NetInfoState) => {
      const newStatus: NetworkStatus = state.isConnected ? 'online' : 'offline';
      
      if (newStatus !== this.currentStatus) {
        this.currentStatus = newStatus;
        this.notifyListeners(newStatus);
      }
    });

    // Get initial state
    NetInfo.fetch().then((state: NetInfoState) => {
      this.currentStatus = state.isConnected ? 'online' : 'offline';
    });
  }

  /**
   * Get current network status
   */
  async getStatus(): Promise<NetworkStatus> {
    const state = await NetInfo.fetch();
    return state.isConnected ? 'online' : 'offline';
  }

  /**
   * Check if device is online
   */
  async isOnline(): Promise<boolean> {
    const status = await this.getStatus();
    return status === 'online';
  }

  /**
   * Check if device is offline
   */
  async isOffline(): Promise<boolean> {
    const status = await this.getStatus();
    return status === 'offline';
  }

  /**
   * Subscribe to network status changes
   */
  subscribe(callback: (status: NetworkStatus) => void): () => void {
    this.listeners.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Notify all listeners of status change
   */
  private notifyListeners(status: NetworkStatus) {
    this.listeners.forEach((callback) => {
      try {
        callback(status);
      } catch (error) {
        console.error('Error in network status listener:', error);
      }
    });
  }

  /**
   * Get current cached status (synchronous)
   */
  getCurrentStatus(): NetworkStatus {
    return this.currentStatus;
  }
}

export const networkService = new NetworkService();
