export interface Profile {
  profile_id: string;
  user_id: string;
  age?: number;
  gender?: string;
  pronouns?: string;
  photo_url?: string;
  budget_min?: number;
  budget_max?: number;
  smoking?: boolean;
  pets_allowed?: boolean;
  sleep_habits?: 'night_owl' | 'early_bird' | 'flexible';
  accessibility_needed?: boolean;
  
  // Student-specific fields
  university?: string;
  major?: string;
  
  // Professional-specific fields
  industry?: string;
  workplace_location?: {
    latitude: number;
    longitude: number;
  };
  
  bio?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateProfileRequest {
  age: number;
  gender?: string;
  pronouns?: string;
  budget_min: number;
  budget_max: number;
  smoking: boolean;
  pets_allowed: boolean;
  sleep_habits: 'night_owl' | 'early_bird' | 'flexible';
  accessibility_needed?: boolean;
  
  // Student-specific fields
  university?: string;
  major?: string;
  
  // Professional-specific fields
  industry?: string;
  workplace_location?: {
    latitude: number;
    longitude: number;
  };
  
  bio?: string;
}

export interface UpdateProfileRequest {
  age?: number;
  gender?: string;
  pronouns?: string;
  budget_min?: number;
  budget_max?: number;
  smoking?: boolean;
  pets_allowed?: boolean;
  sleep_habits?: 'night_owl' | 'early_bird' | 'flexible';
  accessibility_needed?: boolean;
  
  // Student-specific fields
  university?: string;
  major?: string;
  
  // Professional-specific fields
  industry?: string;
  workplace_location?: {
    latitude: number;
    longitude: number;
  };
  
  bio?: string;
}

export interface ProfileResponse {
  profile_id: string;
  user_id: string;
  age?: number;
  gender?: string;
  pronouns?: string;
  photo_url?: string;
  budget_min?: number;
  budget_max?: number;
  smoking?: boolean;
  pets_allowed?: boolean;
  sleep_habits?: string;
  accessibility_needed?: boolean;
  university?: string;
  major?: string;
  industry?: string;
  workplace_location?: {
    latitude: number;
    longitude: number;
  };
  bio?: string;
  created_at: string;
  updated_at: string;
}
