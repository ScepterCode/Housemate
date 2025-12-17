import { useState } from 'react';

interface FeedbackConfig {
  feedbackType: 'video_tour' | 'match_accuracy' | 'coworking_filter' | 'general';
  title: string;
  metadata?: {
    listingId?: string;
    matchId?: string;
    featureName?: string;
  };
}

export function useFeedback() {
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState<FeedbackConfig>({
    feedbackType: 'general',
    title: 'Share Your Feedback',
  });

  const showFeedback = (feedbackConfig: FeedbackConfig) => {
    setConfig(feedbackConfig);
    setVisible(true);
  };

  const hideFeedback = () => {
    setVisible(false);
  };

  // Convenience methods for specific feedback types
  const showVideoTourFeedback = (listingId: string) => {
    showFeedback({
      feedbackType: 'video_tour',
      title: 'Rate This Video Tour',
      metadata: { listingId },
    });
  };

  const showMatchAccuracyFeedback = (matchId: string) => {
    showFeedback({
      feedbackType: 'match_accuracy',
      title: 'How Accurate Was This Match?',
      metadata: { matchId },
    });
  };

  const showCoworkingFilterFeedback = () => {
    showFeedback({
      feedbackType: 'coworking_filter',
      title: 'Rate Coworking Space Filter',
      metadata: { featureName: 'coworking_filter' },
    });
  };

  const showGeneralFeedback = () => {
    showFeedback({
      feedbackType: 'general',
      title: 'Share Your Feedback',
    });
  };

  return {
    visible,
    config,
    showFeedback,
    hideFeedback,
    showVideoTourFeedback,
    showMatchAccuracyFeedback,
    showCoworkingFilterFeedback,
    showGeneralFeedback,
  };
}
