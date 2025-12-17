import express from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  submitFeedback,
  getUserFeedback,
  getFeedbackStatistics,
} from '../controllers/feedback.controller';

const router = express.Router();

/**
 * @route   POST /api/v1/feedback
 * @desc    Submit user feedback
 * @access  Private
 */
router.post('/', authenticate, submitFeedback);

/**
 * @route   GET /api/v1/feedback/my-feedback
 * @desc    Get current user's feedback history
 * @access  Private
 */
router.get('/my-feedback', authenticate, getUserFeedback);

/**
 * @route   GET /api/v1/feedback/statistics
 * @desc    Get feedback statistics (admin only in production)
 * @access  Private
 */
router.get('/statistics', authenticate, getFeedbackStatistics);

export default router;
