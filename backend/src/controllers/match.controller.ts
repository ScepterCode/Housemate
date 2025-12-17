import { Request, Response, NextFunction } from 'express';
import { searchMatches, getSuggestedMatches, acceptMatch, rejectMatch } from '../services/match.service';
import { MatchSearchFilters } from '../types/match.types';

class MatchController {
  /**
   * Search for compatible roommates
   * @route GET /api/v1/matches/search
   */
  async search(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const currentUserId = req.user?.userId;

      if (!currentUserId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated',
        });
        return;
      }

      // Parse query parameters
      const filters: MatchSearchFilters = {
        location: req.query.latitude && req.query.longitude
          ? {
              latitude: parseFloat(req.query.latitude as string),
              longitude: parseFloat(req.query.longitude as string),
            }
          : undefined,
        radius: req.query.radius ? parseFloat(req.query.radius as string) : undefined,
        budgetMin: req.query.budgetMin ? parseInt(req.query.budgetMin as string, 10) : undefined,
        budgetMax: req.query.budgetMax ? parseInt(req.query.budgetMax as string, 10) : undefined,
        smoking: req.query.smoking === 'true' ? true : req.query.smoking === 'false' ? false : undefined,
        pets: req.query.pets === 'true' ? true : req.query.pets === 'false' ? false : undefined,
        sleepHabits: req.query.sleepHabits as 'night_owl' | 'early_bird' | 'flexible' | undefined,
        university: req.query.university as string | undefined,
        industry: req.query.industry as string | undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      const result = await searchMatches(currentUserId, filters);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get suggested matches for the current user
   * @route GET /api/v1/matches/suggested
   */
  async getSuggested(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const currentUserId = req.user?.userId;

      if (!currentUserId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated',
        });
        return;
      }

      const result = await getSuggestedMatches(currentUserId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Accept a match
   * @route POST /api/v1/matches/:matchId/accept
   */
  async acceptMatch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const currentUserId = req.user?.userId;
      const matchUserId = req.params.matchId;

      if (!currentUserId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated',
        });
        return;
      }

      if (!matchUserId) {
        res.status(400).json({
          success: false,
          message: 'Match user ID is required',
        });
        return;
      }

      const result = await acceptMatch(currentUserId, matchUserId);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reject a match
   * @route POST /api/v1/matches/:matchId/reject
   */
  async rejectMatch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const currentUserId = req.user?.userId;
      const matchUserId = req.params.matchId;

      if (!currentUserId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated',
        });
        return;
      }

      if (!matchUserId) {
        res.status(400).json({
          success: false,
          message: 'Match user ID is required',
        });
        return;
      }

      const result = await rejectMatch(currentUserId, matchUserId);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new MatchController();
