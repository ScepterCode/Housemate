export interface MatchSearchFilters {
  location?: {
    latitude: number;
    longitude: number;
  };
  radius?: number; // in miles, default 5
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
  distance?: number; // in miles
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
