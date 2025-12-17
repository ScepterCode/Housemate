import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../config/api';
import { ApiResponse } from '../types';

const TOKEN_KEY = '@housemate_token';
const USER_KEY = '@housemate_user';

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role: 'student' | 'professional';
}

export interface LoginData {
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

class AuthService {
  async register(data: RegisterData): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data;
  }

  async login(data: LoginData): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data);
    
    if (response.data.success && response.data.data?.token) {
      // Store token and user data
      await this.storeToken(response.data.data.token);
      await this.storeUser(response.data.data);
    }
    
    return response.data;
  }

  async logout(): Promise<void> {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  }

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(TOKEN_KEY);
  }

  async storeToken(token: string): Promise<void> {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  }

  async getUser(): Promise<AuthResponse | null> {
    const userJson = await AsyncStorage.getItem(USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  }

  async storeUser(user: AuthResponse): Promise<void> {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return token !== null;
  }

  async resendVerification(email: string): Promise<ApiResponse> {
    const response = await apiClient.post<ApiResponse>('/auth/resend-verification', { email });
    return response.data;
  }
}

export default new AuthService();
