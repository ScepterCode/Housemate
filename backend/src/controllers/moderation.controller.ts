import { Request, Response } from 'express';
import { moderationService } from '../services/moderation.service';

export class ModerationController {
  // ID Verification Endpoints
  async submitIdVerification(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { documentType } = req.body;

      // Verify user is submitting their own verification
      if (req.user?.userId !== userId) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'You can only submit verification for your own account'
          }
        });
        return;
      }

      if (!req.file) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'ID document file is required'
          }
        });
        return;
      }

      const verification = await moderationService.submitIdVerification(
        userId,
        req.file.buffer,
        documentType,
        req.file.mimetype
      );

      res.status(201).json({
        success: true,
        data: verification,
        message: 'ID verification submitted successfully. It will be reviewed within 24-48 hours.'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  async getVerificationStatus(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      // Verify user is checking their own status
      if (req.user?.userId !== userId) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'You can only check your own verification status'
          }
        });
        return;
      }

      const verification = await moderationService.getVerificationRequest(userId);

      res.json({
        success: true,
        data: verification
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  async getPendingVerifications(req: Request, res: Response): Promise<void> {
    try {
      // Admin only
      if (req.user?.role !== 'admin' && !req.user?.isModerator) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'Admin access required'
          }
        });
        return;
      }

      const verifications = await moderationService.getPendingVerifications();

      res.json({
        success: true,
        data: verifications
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  async approveVerification(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      // Admin only
      if (req.user?.role !== 'admin' && !req.user?.isModerator) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'Admin access required'
          }
        });
        return;
      }

      await moderationService.approveIdVerification(userId, req.user.userId);

      res.json({
        success: true,
        message: 'ID verification approved successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  async rejectVerification(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { reason } = req.body;

      // Admin only
      if (req.user?.role !== 'admin' && !req.user?.isModerator) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'Admin access required'
          }
        });
        return;
      }

      if (!reason) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Rejection reason is required'
          }
        });
        return;
      }

      await moderationService.rejectIdVerification(userId, req.user.userId, reason);

      res.json({
        success: true,
        message: 'ID verification rejected'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  // Listing Moderation Endpoints
  async getFlaggedListings(req: Request, res: Response): Promise<void> {
    try {
      // Admin only
      if (req.user?.role !== 'admin' && !req.user?.isModerator) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'Admin access required'
          }
        });
        return;
      }

      const listings = await moderationService.getFlaggedListings();

      res.json({
        success: true,
        data: listings
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  async approveListing(req: Request, res: Response): Promise<void> {
    try {
      const { listingId } = req.params;

      // Admin only
      if (req.user?.role !== 'admin' && !req.user?.isModerator) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'Admin access required'
          }
        });
        return;
      }

      await moderationService.approveListing(listingId, req.user.userId);

      res.json({
        success: true,
        message: 'Listing approved successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  async rejectListing(req: Request, res: Response): Promise<void> {
    try {
      const { listingId } = req.params;
      const { reason } = req.body;

      // Admin only
      if (req.user?.role !== 'admin' && !req.user?.isModerator) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'Admin access required'
          }
        });
        return;
      }

      if (!reason) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Rejection reason is required'
          }
        });
        return;
      }

      await moderationService.rejectListing(listingId, req.user.userId, reason);

      res.json({
        success: true,
        message: 'Listing rejected'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  // Report Endpoints
  async createReport(req: Request, res: Response): Promise<void> {
    try {
      const { reportedUserId, listingId, issueType, description } = req.body;

      if (!issueType || !description) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Issue type and description are required'
          }
        });
        return;
      }

      if (!reportedUserId && !listingId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Either reportedUserId or listingId must be provided'
          }
        });
        return;
      }

      const report = await moderationService.createReport(
        req.user!.userId,
        reportedUserId,
        listingId,
        issueType,
        description
      );

      res.status(201).json({
        success: true,
        data: report,
        message: 'Report submitted successfully. We will review it shortly.'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  async getReports(req: Request, res: Response): Promise<void> {
    try {
      // Admin only
      if (req.user?.role !== 'admin' && !req.user?.isModerator) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'Admin access required'
          }
        });
        return;
      }

      const { status } = req.query;
      const reports = await moderationService.getReports(status as string);

      res.json({
        success: true,
        data: reports
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  async resolveReport(req: Request, res: Response): Promise<void> {
    try {
      const { reportId } = req.params;
      const { resolutionNotes } = req.body;

      // Admin only
      if (req.user?.role !== 'admin' && !req.user?.isModerator) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'Admin access required'
          }
        });
        return;
      }

      if (!resolutionNotes) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Resolution notes are required'
          }
        });
        return;
      }

      await moderationService.resolveReport(reportId, req.user.userId, resolutionNotes);

      res.json({
        success: true,
        message: 'Report resolved successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }

  async dismissReport(req: Request, res: Response): Promise<void> {
    try {
      const { reportId } = req.params;

      // Admin only
      if (req.user?.role !== 'admin' && !req.user?.isModerator) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'Admin access required'
          }
        });
        return;
      }

      await moderationService.dismissReport(reportId, req.user.userId);

      res.json({
        success: true,
        message: 'Report dismissed'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message
        }
      });
    }
  }
}

export const moderationController = new ModerationController();
