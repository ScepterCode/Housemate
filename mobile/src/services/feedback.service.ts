import api from '../config/api';

export interface FeedbackSubmission {
  feedbackType: 'video_tour' | 'match_accuracy' | 'coworking_filter' | 'general';
  rating: number; // 1-5
  comment?: string;
  metadata?: {
    listingId?: string;
    matchId?: string;
    featureName?: string;
  };
}

export interface Feedback {
  feedbackId: string;
  userId: string;
  feedbackType: string;
  rating: number;
  comment?: string;
  metadata?: any;
  createdAt: string;
}

class FeedbackService {
  /**
   * Submit feedback
   */
  async submitFeedback(feedback: FeedbackSubmission): Promise<Feedback> {
    try {
      const response = await api.post('/feedback', feedback);
      return response.data.data;
    } catch (error: any) {
      console.error('Error submitting feedback:', error);
      throw new Error(
        error.response?.data?.error?.message || 'Failed to submit feedback'
      );
    }
  }

  /**
   * Get user's feedback history
   */
  async getMyFeedback(limit: number = 50): Promise<Feedback[]> {
    try {
      const response = await api.get(`/feedback/my-feedback?limit=${limit}`);
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching feedback:', error);
      throw new Error(
        error.response?.data?.error?.message || 'Failed to fetch feedback'
      );
    }
  }

  /**
   * Get feedback statistics (admin only)
   */
  async getFeedbackStatistics(): Promise<{
    totalFeedback: number;
    averageRating: number;
    ratingDistribution: { rating: number; count: number }[];
    typeDistribution: { type: string; count: number; averageRating: number }[];
  }> {
    try {
      const response = await api.get('/feedback/statistics');
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching feedback statistics:', error);
      throw new Error(
        error.response?.data?.error?.message || 'Failed to fetch statistics'
      );
    }
  }
}

export default new FeedbackService();
