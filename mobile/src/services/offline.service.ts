import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const STORAGE_KEYS = {
  PROFILE: '@housemate_cached_profile',
  MATCHES: '@housemate_cached_matches',
  CONVERSATIONS: '@housemate_cached_conversations',
  MESSAGES_PREFIX: '@housemate_cached_messages_',
  LISTINGS: '@housemate_cached_listings',
  LAST_SYNC: '@housemate_last_sync',
};

export interface CachedData<T> {
  data: T;
  timestamp: number;
  expiresAt?: number;
}

class OfflineService {
  /**
   * Cache user profile data
   */
  async cacheProfile(profile: any): Promise<void> {
    try {
      const cached: CachedData<any> = {
        data: profile,
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(cached));
    } catch (error) {
      console.error('Error caching profile:', error);
    }
  }

  /**
   * Get cached profile data
   */
  async getCachedProfile(): Promise<any | null> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE);
      if (!cached) return null;

      const parsed: CachedData<any> = JSON.parse(cached);
      return parsed.data;
    } catch (error) {
      console.error('Error getting cached profile:', error);
      return null;
    }
  }

  /**
   * Cache matches data
   */
  async cacheMatches(matches: any[]): Promise<void> {
    try {
      const cached: CachedData<any[]> = {
        data: matches,
        timestamp: Date.now(),
        expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      };
      await AsyncStorage.setItem(STORAGE_KEYS.MATCHES, JSON.stringify(cached));
    } catch (error) {
      console.error('Error caching matches:', error);
    }
  }

  /**
   * Get cached matches data
   */
  async getCachedMatches(): Promise<any[] | null> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.MATCHES);
      if (!cached) return null;

      const parsed: CachedData<any[]> = JSON.parse(cached);
      
      // Check if expired
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        await AsyncStorage.removeItem(STORAGE_KEYS.MATCHES);
        return null;
      }

      return parsed.data;
    } catch (error) {
      console.error('Error getting cached matches:', error);
      return null;
    }
  }

  /**
   * Cache conversations data
   */
  async cacheConversations(conversations: any[]): Promise<void> {
    try {
      const cached: CachedData<any[]> = {
        data: conversations,
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(cached));
    } catch (error) {
      console.error('Error caching conversations:', error);
    }
  }

  /**
   * Get cached conversations data
   */
  async getCachedConversations(): Promise<any[] | null> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
      if (!cached) return null;

      const parsed: CachedData<any[]> = JSON.parse(cached);
      return parsed.data;
    } catch (error) {
      console.error('Error getting cached conversations:', error);
      return null;
    }
  }

  /**
   * Cache messages for a specific conversation
   */
  async cacheMessages(conversationId: string, messages: any[]): Promise<void> {
    try {
      const key = `${STORAGE_KEYS.MESSAGES_PREFIX}${conversationId}`;
      const cached: CachedData<any[]> = {
        data: messages,
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(key, JSON.stringify(cached));
    } catch (error) {
      console.error('Error caching messages:', error);
    }
  }

  /**
   * Get cached messages for a specific conversation
   */
  async getCachedMessages(conversationId: string): Promise<any[] | null> {
    try {
      const key = `${STORAGE_KEYS.MESSAGES_PREFIX}${conversationId}`;
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const parsed: CachedData<any[]> = JSON.parse(cached);
      return parsed.data;
    } catch (error) {
      console.error('Error getting cached messages:', error);
      return null;
    }
  }

  /**
   * Cache listings data
   */
  async cacheListings(listings: any[]): Promise<void> {
    try {
      const cached: CachedData<any[]> = {
        data: listings,
        timestamp: Date.now(),
        expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      };
      await AsyncStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(cached));
    } catch (error) {
      console.error('Error caching listings:', error);
    }
  }

  /**
   * Get cached listings data
   */
  async getCachedListings(): Promise<any[] | null> {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.LISTINGS);
      if (!cached) return null;

      const parsed: CachedData<any[]> = JSON.parse(cached);
      
      // Check if expired
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        await AsyncStorage.removeItem(STORAGE_KEYS.LISTINGS);
        return null;
      }

      return parsed.data;
    } catch (error) {
      console.error('Error getting cached listings:', error);
      return null;
    }
  }

  /**
   * Update last sync timestamp
   */
  async updateLastSync(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, Date.now().toString());
    } catch (error) {
      console.error('Error updating last sync:', error);
    }
  }

  /**
   * Get last sync timestamp
   */
  async getLastSync(): Promise<number | null> {
    try {
      const timestamp = await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);
      return timestamp ? parseInt(timestamp, 10) : null;
    } catch (error) {
      console.error('Error getting last sync:', error);
      return null;
    }
  }

  /**
   * Clear all cached data
   */
  async clearCache(): Promise<void> {
    try {
      const keys = Object.values(STORAGE_KEYS);
      await AsyncStorage.multiRemove(keys);
      
      // Also remove all message caches
      const allKeys = await AsyncStorage.getAllKeys();
      const messageKeys = allKeys.filter(key => key.startsWith(STORAGE_KEYS.MESSAGES_PREFIX));
      if (messageKeys.length > 0) {
        await AsyncStorage.multiRemove(messageKeys);
      }
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  /**
   * Get cache size info
   */
  async getCacheInfo(): Promise<{ itemCount: number; keys: string[] }> {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const cacheKeys = allKeys.filter(key => 
        key.startsWith('@housemate_cached_')
      );
      
      return {
        itemCount: cacheKeys.length,
        keys: cacheKeys,
      };
    } catch (error) {
      console.error('Error getting cache info:', error);
      return { itemCount: 0, keys: [] };
    }
  }
}

export const offlineService = new OfflineService();
