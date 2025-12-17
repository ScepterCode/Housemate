export interface FeedbackSubmission {
  userId: string;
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
  createdAt: Date;
}
