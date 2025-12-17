import { API_URL } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/storage';
import { offlineService } from './offline.service';
import { networkService } from './network.service';

export interface MatchSearchFilters {
  location?: {
    latitude: number;
    longitude: number;
  };
  radius?: number;
  budgetMin?: number;
  budgetMax?: number;
  smoking?: boolean;
  pets?: boolean;
  sleepHabits?: 'night_owl' | 'early_bird' | 'flexible';
  university?: string;
  industry?: string;
  page?: number;
  limit?: number;
}

export interface MatchResult {
  userId: string;
  name: string;
  age?: number;
  photo?: string;
  compatibilityScore: number;
  budget: {
    min: number;
    max: number;
  };
  lifestyle: {
    smoking: boolean;
    pets: boolean;
    sleepHabits: string;
  };
  university?: string;
  major?: string;
  industry?: string;
  verifiedStudent?: boolean;
  distance?: number;
  breakdown: {
    budget: number;
    lifestyle: number;
    location: number;
  };
}

export interface MatchSearchResponse {
  matches: MatchResult[];
  total: number;
  page: number;
  limit: number;
}

export interface SuggestedMatchesResponse {
  matches: MatchResult[];
  total: number;
}

class MatchService {
  private async getAuthToken(): Promise<string | null> {
    return await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
  }

  async searchMatches(filters: MatchSearchFilters): Promise<MatchSearchResponse> {
    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    // Build query string
    const queryParams = new URLSearchParams();
    
    if (filters.location) {
      queryParams.append('latitude', filters.location.latitude.toString());
      queryParams.append('longitude', filters.location.longitude.toString());
    }
    if (filters.radius !== undefined) queryParams.append('radius', filters.radius.toString());
    if (filters.budgetMin !== undefined) queryParams.append('budgetMin', filters.budgetMin.toString());
    if (filters.budgetMax !== undefined) queryParams.append('budgetMax', filters.budgetMax.toString());
    if (filters.smoking !== undefined) queryParams.append('smoking', filters.smoking.toString());
    if (filters.pets !== undefined) queryParams.append('pets', filters.pets.toString());
    if (filters.sleepHabits) queryParams.append('sleepHabits', filters.sleepHabits);
    if (filters.university) queryParams.append('university', filters.university);
    if (filters.industry) queryParams.append('industry', filters.industry);
    if (filters.page) queryParams.append('page', filters.page.toString());
    if (filters.limit) queryParams.append('limit', filters.limit.toString());

    const response = await fetch(`${API_URL}/matches/search?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to search matches');
    }

    return data.data;
  }

  async getSuggestedMatches(): Promise<SuggestedMatchesResponse> {
    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    // Check if offline and return cached data
    const isOnline = await networkService.isOnline();
    if (!isOnline) {
      const cachedMatches = await offlineService.getCachedMatches();
      if (cachedMatches) {
        return { matches: cachedMatches, total: cachedMatches.length };
      }
      throw new Error('No internet connection and no cached matches available');
    }

    try {
      const response = await fetch(`${API_URL}/matches/suggested`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to fetch suggested matches');
      }

      // Cache the matches data
      if (data.data.matches) {
        await offlineService.cacheMatches(data.data.matches);
      }

      return data.data;
    } catch (error) {
      // If online request fails, try to return cached data
      const cachedMatches = await offlineService.getCachedMatches();
      if (cachedMatches) {
        return { matches: cachedMatches, total: cachedMatches.length };
      }
      throw error;
    }
  }
}

export default new MatchService();
