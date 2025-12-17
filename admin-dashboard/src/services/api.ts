import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('adminToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('adminToken');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async login(email: string, password: string) {
    const response = await this.api.post('/auth/login', { email, password });
    return response.data;
  }

  // Flagged Listings
  async getFlaggedListings(page = 1, limit = 20) {
    const response = await this.api.get('/moderation/listings/flagged', {
      params: { page, limit },
    });
    return response.data;
  }

  async approveListing(listingId: string) {
    const response = await this.api.patch(`/moderation/listings/${listingId}/approve`);
    return response.data;
  }

  async rejectListing(listingId: string, reason: string) {
    const response = await this.api.patch(`/moderation/listings/${listingId}/reject`, {
      reason,
    });
    return response.data;
  }

  // ID Verifications
  async getPendingVerifications(page = 1, limit = 20) {
    const response = await this.api.get('/moderation/verifications/pending', {
      params: { page, limit },
    });
    return response.data;
  }

  async approveVerification(userId: string) {
    const response = await this.api.patch(
      `/moderation/verifications/${userId}/approve`
    );
    return response.data;
  }

  async rejectVerification(userId: string, reason: string) {
    const response = await this.api.patch(
      `/moderation/verifications/${userId}/reject`,
      { reason }
    );
    return response.data;
  }

  // Reports
  async getReports(status?: string, page = 1, limit = 20) {
    const response = await this.api.get('/moderation/reports', {
      params: { status, page, limit },
    });
    return response.data;
  }

  async resolveReport(reportId: string, resolutionNotes: string) {
    const response = await this.api.patch(`/moderation/reports/${reportId}/resolve`, {
      resolutionNotes,
    });
    return response.data;
  }
}

export default new ApiService();
