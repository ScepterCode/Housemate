import api from '../config/api';

export interface ReportRequest {
  reportedUserId?: string;
  listingId?: string;
  issueType: 'fraud' | 'harassment' | 'spam' | 'inappropriate_content' | 'other';
  description: string;
}

export interface Report {
  reportId: string;
  reporterUserId: string;
  reportedUserId?: string;
  listingId?: string;
  issueType: string;
  description: string;
  status: string;
  createdAt: string;
}

class ModerationService {
  /**
   * Submit a report
   */
  async submitReport(reportData: ReportRequest): Promise<Report> {
    try {
      const response = await api.post('/moderation/reports', reportData);
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Failed to submit report');
    }
  }

  /**
   * Submit ID verification
   */
  async submitIdVerification(userId: string, documentUri: string, documentType: string): Promise<any> {
    try {
      const formData = new FormData();
      formData.append('documentType', documentType);
      
      // Convert URI to blob for upload
      const response = await fetch(documentUri);
      const blob = await response.blob();
      formData.append('document', blob as any, 'id-document.jpg');

      const uploadResponse = await api.post(
        `/moderation/profiles/${userId}/verify-id`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return uploadResponse.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Failed to submit ID verification');
    }
  }

  /**
   * Get verification status
   */
  async getVerificationStatus(userId: string): Promise<any> {
    try {
      const response = await api.get(`/moderation/profiles/${userId}/verification-status`);
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Failed to get verification status');
    }
  }
}

export default new ModerationService();
