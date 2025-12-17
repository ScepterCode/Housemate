import { API_URL } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/storage';

export interface Location {
  latitude: number;
  longitude: number;
}

export interface CreateListingData {
  rent: number;
  utilities?: number;
  deposit?: number;
  lease_terms: 'short_term' | 'semester' | 'annual';
  move_in_date: string;
  location: Location;
  address: string;
  amenities?: string[];
  is_sudo_agent?: boolean;
  reason_leaving?: string;
  lease_transferable?: boolean;
  description?: string;
}

export interface Listing {
  listing_id: string;
  user_id: string;
  rent: number;
  utilities: number;
  deposit: number;
  lease_terms: string;
  move_in_date: string;
  location: Location;
  address: string;
  amenities: string[];
  is_sudo_agent: boolean;
  reason_leaving?: string;
  lease_transferable?: boolean;
  description?: string;
  video_url?: string;
  status: string;
  created_at: string;
  updated_at: string;
  photos?: ListingPhoto[];
}

export interface ListingPhoto {
  photo_id: string;
  photo_url: string;
  display_order: number;
}

class ListingService {
  private async getAuthToken(): Promise<string | null> {
    return await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
  }

  /**
   * Create a new listing
   */
  async createListing(listingData: CreateListingData): Promise<Listing> {
    const token = await this.getAuthToken();
    
    const response = await fetch(`${API_URL}/listings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(listingData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to create listing');
    }

    return data.data;
  }

  /**
   * Get listing by ID
   */
  async getListingById(listingId: string): Promise<Listing> {
    const token = await this.getAuthToken();
    
    const response = await fetch(`${API_URL}/listings/${listingId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to fetch listing');
    }

    return data.data;
  }

  /**
   * Update listing
   */
  async updateListing(listingId: string, listingData: Partial<CreateListingData>): Promise<Listing> {
    const token = await this.getAuthToken();
    
    const response = await fetch(`${API_URL}/listings/${listingId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(listingData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to update listing');
    }

    return data.data;
  }

  /**
   * Upload photos for listing
   */
  async uploadPhotos(listingId: string, photoUris: string[]): Promise<ListingPhoto[]> {
    const token = await this.getAuthToken();
    
    const formData = new FormData();
    
    // Add each photo to form data
    for (let i = 0; i < photoUris.length; i++) {
      const uri = photoUris[i];
      const filename = uri.split('/').pop() || `photo_${i}.jpg`;
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      
      formData.append('photos', {
        uri,
        name: filename,
        type,
      } as any);
    }

    const response = await fetch(`${API_URL}/listings/${listingId}/photos`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to upload photos');
    }

    return data.data.photos;
  }

  /**
   * Upload video for listing
   */
  async uploadVideo(listingId: string, videoUri: string): Promise<{ video_url: string; status: string }> {
    const token = await this.getAuthToken();
    
    const formData = new FormData();
    const filename = videoUri.split('/').pop() || 'video.mp4';
    
    formData.append('video', {
      uri: videoUri,
      name: filename,
      type: 'video/mp4',
    } as any);

    const response = await fetch(`${API_URL}/listings/${listingId}/video`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to upload video');
    }

    return data.data;
  }

  /**
   * Search listings with filters
   */
  async searchListings(filters: {
    latitude?: number;
    longitude?: number;
    radius?: number;
    minPrice?: number;
    maxPrice?: number;
    leaseTerms?: string[];
    amenities?: string[];
    includeUtilities?: boolean;
    universityId?: string;
    cityHubId?: string;
    transitStationId?: string;
    coworkingSpaceId?: string;
    nearTransit?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{
    listings: Listing[];
    total: number;
    page: number;
    limit: number;
  }> {
    const token = await this.getAuthToken();
    
    // Build query string
    const params = new URLSearchParams();
    
    if (filters.latitude !== undefined) params.append('latitude', filters.latitude.toString());
    if (filters.longitude !== undefined) params.append('longitude', filters.longitude.toString());
    if (filters.radius !== undefined) params.append('radius', filters.radius.toString());
    if (filters.minPrice !== undefined) params.append('minPrice', filters.minPrice.toString());
    if (filters.maxPrice !== undefined) params.append('maxPrice', filters.maxPrice.toString());
    if (filters.leaseTerms) {
      filters.leaseTerms.forEach(term => params.append('leaseTerms', term));
    }
    if (filters.amenities) {
      filters.amenities.forEach(amenity => params.append('amenities', amenity));
    }
    if (filters.includeUtilities !== undefined) {
      params.append('includeUtilities', filters.includeUtilities.toString());
    }
    if (filters.universityId) params.append('universityId', filters.universityId);
    if (filters.cityHubId) params.append('cityHubId', filters.cityHubId);
    if (filters.transitStationId) params.append('transitStationId', filters.transitStationId);
    if (filters.coworkingSpaceId) params.append('coworkingSpaceId', filters.coworkingSpaceId);
    if (filters.nearTransit !== undefined) {
      params.append('nearTransit', filters.nearTransit.toString());
    }
    if (filters.page !== undefined) params.append('page', filters.page.toString());
    if (filters.limit !== undefined) params.append('limit', filters.limit.toString());

    const response = await fetch(`${API_URL}/listings/search?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to search listings');
    }

    return data.data;
  }

  /**
   * Get commute estimates for a listing
   */
  async getListingCommute(listingId: string): Promise<{
    listing_id: string;
    destination: string;
    walking: {
      duration: number;
      durationText: string;
      distance: number;
      distanceText: string;
      formattedText: string;
    };
    transit: {
      duration: number;
      durationText: string;
      distance: number;
      distanceText: string;
      formattedText: string;
    };
  }> {
    const token = await this.getAuthToken();
    
    const response = await fetch(`${API_URL}/listings/${listingId}/commute`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to fetch commute estimates');
    }

    return data.data;
  }
}

export default new ListingService();
