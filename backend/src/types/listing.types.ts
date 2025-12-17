export interface Listing {
  listing_id: string;
  user_id: string;
  rent: number;
  utilities: number;
  deposit: number;
  lease_terms: 'short_term' | 'semester' | 'annual';
  move_in_date: Date;
  location: {
    latitude: number;
    longitude: number;
  };
  address: string;
  amenities: string[];
  is_sudo_agent: boolean;
  reason_leaving?: string;
  lease_transferable?: boolean;
  description?: string;
  video_url?: string;
  status: 'pending' | 'approved' | 'rejected' | 'inactive';
  flagged: boolean;
  flag_reason?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateListingRequest {
  rent: number;
  utilities?: number;
  deposit?: number;
  lease_terms: 'short_term' | 'semester' | 'annual';
  move_in_date: string; // ISO date string
  location: {
    latitude: number;
    longitude: number;
  };
  address: string;
  amenities?: string[];
  is_sudo_agent?: boolean;
  reason_leaving?: string;
  lease_transferable?: boolean;
  description?: string;
}

export interface UpdateListingRequest {
  rent?: number;
  utilities?: number;
  deposit?: number;
  lease_terms?: 'short_term' | 'semester' | 'annual';
  move_in_date?: string; // ISO date string
  location?: {
    latitude: number;
    longitude: number;
  };
  address?: string;
  amenities?: string[];
  is_sudo_agent?: boolean;
  reason_leaving?: string;
  lease_transferable?: boolean;
  description?: string;
  status?: 'pending' | 'approved' | 'rejected' | 'inactive';
}

export interface ListingResponse {
  listing_id: string;
  user_id: string;
  rent: number;
  utilities: number;
  deposit: number;
  lease_terms: string;
  move_in_date: string;
  location: {
    latitude: number;
    longitude: number;
  };
  address: string;
  amenities: string[];
  is_sudo_agent: boolean;
  reason_leaving?: string;
  lease_transferable?: boolean;
  description?: string;
  video_url?: string;
  status: string;
  flagged: boolean;
  flag_reason?: string;
  created_at: string;
  updated_at: string;
  photos?: { photo_id: string; photo_url: string; display_order: number }[];
}

export interface ListingPhoto {
  photo_id: string;
  listing_id: string;
  photo_url: string;
  display_order: number;
  uploaded_at: Date;
}

export interface ListingSearchFilters {
  latitude?: number;
  longitude?: number;
  radius?: number; // in miles (1-5)
  minPrice?: number;
  maxPrice?: number;
  leaseTerms?: ('short_term' | 'semester' | 'annual')[];
  amenities?: string[];
  includeUtilities?: boolean; // whether to include utilities in price calculation
  
  // Workplace-centric search options
  cityHubId?: string; // Search near a specific city hub
  transitStationId?: string; // Search near a specific transit station
  coworkingSpaceId?: string; // Search near a specific coworking space
  nearTransit?: boolean; // Filter listings near any transit station (within 1 mile)
  
  page?: number;
  limit?: number;
}

export interface ListingSearchResult extends ListingResponse {
  distance_miles?: number;
  total_cost?: number; // rent + utilities if includeUtilities is true
  nearest_transit_station?: {
    name: string;
    distance_miles: number;
    station_type: string;
  };
  nearest_coworking_space?: {
    name: string;
    brand: string;
    distance_miles: number;
  };
}
