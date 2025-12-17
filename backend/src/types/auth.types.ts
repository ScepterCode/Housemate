export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role: 'student' | 'professional';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  userId: string;
  email: string;
  name: string;
  role: string;
  token?: string;
  verificationEmailSent?: boolean;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  verificationLevel: string;
  isModerator?: boolean;
  iat?: number;
  exp?: number;
}

export interface VerifyEmailRequest {
  token: string;
}
