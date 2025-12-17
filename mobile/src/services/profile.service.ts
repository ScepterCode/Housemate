import { API_URL } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/storage';
import { offlineService } from './offline.service';
import { networkService } from './network.service';

export interface ProfileData {
  age: number;
  gender?: string;
  pronouns?: string;
  budget_min: number;
  budget_max: number;
  smoking: boolean;
  pets_allowed: boolean;
  sleep_habits: 'night_owl' | 'early_bird' | 'flexible';
  accessibility_needed?: boolean;
  university?: string;
  major?: string;
  industry?: string;
  workplace_location?: {
    latitude: number;
    longitude: number;
  };
  bio?: string;
}

export interface Profile extends ProfileData {
  profile_id: string;
  user_id: string;
  photo_url?: string;
  created_at: string;
  updated_at: string;
}

class ProfileService {
  private async getAuthToken(): Promise<string | null> {
    return await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
  }

  async createProfile(profileData: ProfileData): Promise<Profile> {
    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_URL}/profiles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(profileData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to create profile');
    }

    return data.data;
  }

  async getProfile(userId: string): Promise<Profile> {
    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_URL}/profiles/${userId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to fetch profile');
    }

    return data.data;
  }

  async updateProfile(userId: string, profileData: Partial<ProfileData>): Promise<Profile> {
    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_URL}/profiles/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(profileData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to update profile');
    }

    return data.data;
  }

  async uploadPhoto(userId: string, photoUri: string): Promise<Profile> {
    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    // Create form data
    const formData = new FormData();
    const filename = photoUri.split('/').pop() || 'photo.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('photo', {
      uri: photoUri,
      name: filename,
      type,
    } as any);

    const response = await fetch(`${API_URL}/profiles/${userId}/photo`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to upload photo');
    }

    return data.data;
  }

  async verifyStudent(userId: string, eduEmail: string): Promise<{ success: boolean; message: string }> {
    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_URL}/profiles/${userId}/verify-student`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ eduEmail }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to verify student status');
    }

    return data.data;
  }

  async getMyProfile(): Promise<any> {
    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    // Check if offline and return cached data
    const isOnline = await networkService.isOnline();
    if (!isOnline) {
      const cachedProfile = await offlineService.getCachedProfile();
      if (cachedProfile) {
        return cachedProfile;
      }
      throw new Error('No internet connection and no cached profile available');
    }

    try {
      // Get current user info from auth service
      const userResponse = await fetch(`${API_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const userData = await userResponse.json();

      if (!userResponse.ok) {
        throw new Error(userData.error?.message || 'Failed to fetch user data');
      }

      const userId = userData.data.userId;

      // Get profile data
      const profileResponse = await fetch(`${API_URL}/profiles/${userId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const profileData = await profileResponse.json();

      if (!profileResponse.ok) {
        throw new Error(profileData.error?.message || 'Failed to fetch profile');
      }

      // Combine user and profile data
      const profile = {
        userId: userData.data.userId,
        name: userData.data.name,
        email: userData.data.email,
        role: userData.data.role,
        verifiedStudent: userData.data.verifiedStudent,
        verificationLevel: userData.data.verificationLevel,
        ...profileData.data,
        photoUrl: profileData.data.photo_url,
        budgetMin: profileData.data.budget_min,
        budgetMax: profileData.data.budget_max,
        petsAllowed: profileData.data.pets_allowed,
        sleepHabits: profileData.data.sleep_habits,
        accessibilityNeeded: profileData.data.accessibility_needed,
      };

      // Cache the profile data
      await offlineService.cacheProfile(profile);

      return profile;
    } catch (error) {
      // If online request fails, try to return cached data
      const cachedProfile = await offlineService.getCachedProfile();
      if (cachedProfile) {
        return cachedProfile;
      }
      throw error;
    }
  }
}

export default new ProfileService();
