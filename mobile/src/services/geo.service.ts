import { API_URL } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/storage';

export interface University {
  university_id: string;
  name: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
}

export interface CoworkingSpace {
  space_id: string;
  name: string;
  brand?: string;
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state: string;
}

export interface CityHub {
  hub_id: string;
  name: string;
  hub_type: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  description?: string;
}

class GeoService {
  private async getAuthToken(): Promise<string | null> {
    return await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
  }

  /**
   * Get all universities
   */
  async getUniversities(): Promise<University[]> {
    const token = await this.getAuthToken();
    
    const response = await fetch(`${API_URL}/geo/universities`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to fetch universities');
    }

    return data.data;
  }

  /**
   * Get all coworking spaces
   */
  async getCoworkingSpaces(): Promise<CoworkingSpace[]> {
    const token = await this.getAuthToken();
    
    const response = await fetch(`${API_URL}/geo/coworking-spaces`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to fetch coworking spaces');
    }

    return data.data;
  }

  /**
   * Get coworking spaces by city
   */
  async getCoworkingSpacesByCity(city: string): Promise<CoworkingSpace[]> {
    const token = await this.getAuthToken();
    
    const response = await fetch(`${API_URL}/geo/coworking-spaces?city=${encodeURIComponent(city)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to fetch coworking spaces');
    }

    return data.data;
  }

  /**
   * Get city hubs
   */
  async getCityHubs(): Promise<CityHub[]> {
    const token = await this.getAuthToken();
    
    const response = await fetch(`${API_URL}/geo/city-hubs`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to fetch city hubs');
    }

    return data.data;
  }
}

export default new GeoService();
