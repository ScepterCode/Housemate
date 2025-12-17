import { Router } from 'express';
import matchController from '../controllers/match.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * @route   GET /api/v1/matches/suggested
 * @desc    Get suggested matches for the current user
 * @access  Private
 */
router.get(
  '/suggested',
  authenticate,
  matchController.getSuggested.bind(matchController)
);

/**
 * @route   GET /api/v1/matches/search
 * @desc    Search for compatible roommates with filters
 * @access  Private
 */
router.get(
  '/search',
  authenticate,
  matchController.search.bind(matchController)
);

/**
 * @route   POST /api/v1/matches/:matchId/accept
 * @desc    Accept a match (log interaction for ML training)
 * @access  Private
 */
router.post(
  '/:matchId/accept',
  authenticate,
  matchController.acceptMatch.bind(matchController)
);

/**
 * @route   POST /api/v1/matches/:matchId/reject
 * @desc    Reject a match (log interaction for ML training)
 * @access  Private
 */
router.post(
  '/:matchId/reject',
  authenticate,
  matchController.rejectMatch.bind(matchController)
);

export default router;
