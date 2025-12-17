import { Request, Response } from 'express';
import feedbackService from '../services/feedback.service';
import { FeedbackSubmission } from '../types/feedback.types';
import logger from '../config/logger';

export const submitFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: 'User not authenticated',
        },
      });
      return;
    }

    const { feedbackType, rating, comment, metadata } = req.body;

    // Validate required fields
    if (!feedbackType || !rating) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Feedback type and rating are required',
        },
      });
      return;
    }

    // Validate rating range
    if (rating < 1 || rating > 5) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Rating must be between 1 and 5',
        },
      });
      return;
    }

    // Validate feedback type
    const validTypes = ['video_tour', 'match_accuracy', 'coworking_filter', 'general'];
    if (!validTypes.includes(feedbackType)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid feedback type',
        },
      });
      return;
    }

    const feedbackData: FeedbackSubmission = {
      userId,
      feedbackType,
      rating,
      comment,
      metadata,
    };

    const feedback = await feedbackService.submitFeedback(feedbackData);

    res.status(201).json({
      success: true,
      data: feedback,
      message: 'Feedback submitted successfully',
    });
  } catch (error) {
    logger.error('Error in submitFeedback controller', { error });
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to submit feedback',
      },
    });
  }
};

export const getUserFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: 'User not authenticated',
        },
      });
      return;
    }

    const limit = parseInt(req.query.limit as string) || 50;
    const feedback = await feedbackService.getFeedbackByUser(userId, limit);

    res.json({
      success: true,
      data: feedback,
    });
  } catch (error) {
    logger.error('Error in getUserFeedback controller', { error });
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch feedback',
      },
    });
  }
};

export const getFeedbackStatistics = async (req: Request, res: Response): Promise<void> => {
  try {
    // This endpoint should be admin-only in production
    const statistics = await feedbackService.getFeedbackStatistics();

    res.json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    logger.error('Error in getFeedbackStatistics controller', { error });
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch feedback statistics',
      },
    });
  }
};
