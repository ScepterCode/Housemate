// Common types and interfaces for mobile app

export interface User {
  userId: string;
  email: string;
  name: string;
  role: 'student' | 'professional';
  verifiedEmail: boolean;
  verifiedStudent: boolean;
  verificationLevel: 'none' | 'basic' | 'premium';
}

export interface Profile {
  profileId: string;
  userId: string;
  age: number;
  gender?: string;
  pronouns?: string;
  photoUrl?: string;
  budgetMin: number;
  budgetMax: number;
  smoking: boolean;
  petsAllowed: boolean;
  sleepHabits: 'night_owl' | 'early_bird' | 'flexible';
  accessibilityNeeded: boolean;
  university?: string;
  major?: string;
  industry?: string;
  bio?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any[];
  };
  timestamp: string;
}
