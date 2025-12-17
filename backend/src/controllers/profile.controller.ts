import { Request, Response, NextFunction } from 'express';
import profileService from '../services/profile.service';
import { CreateProfileRequest, UpdateProfileRequest } from '../types/profile.types';
import { ApiResponse } from '../types';

export class ProfileController {
  /**
   * Create a new profile
   * POST /api/v1/profiles
   */
  async createProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const profileData: CreateProfileRequest = req.body;

      const profile = await profileService.createProfile(userId, profileData);

      const response: ApiResponse = {
        success: true,
        data: profile,
        timestamp: new Date().toISOString()
      };

      res.status(201).json(response);
    } catch (error: any) {
      if (error.message === 'Profile already exists for this user') {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'CONFLICT',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(409).json(response);
      } else {
        next(error);
      }
    }
  }

  /**
   * Get profile by user ID
   * GET /api/v1/profiles/:userId
   */
  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;

      const profile = await profileService.getProfileByUserId(userId);

      if (!profile) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Profile not found'
          },
          timestamp: new Date().toISOString()
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        data: profile,
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Verify student status
   * POST /api/v1/profiles/:userId/verify-student
   */
  async verifyStudent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const requestingUserId = req.user!.userId;
      const { eduEmail } = req.body;

      // Check if user is verifying their own profile
      if (userId !== requestingUserId) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'You can only verify your own student status'
          },
          timestamp: new Date().toISOString()
        };
        res.status(403).json(response);
        return;
      }

      if (!eduEmail) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Educational email address is required'
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
        return;
      }

      const result = await profileService.verifyStudent(userId, eduEmail);

      const response: ApiResponse = {
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error: any) {
      if (error.message.includes('.edu') || error.message.includes('Only students')) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
      } else if (error.message === 'User not found') {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(404).json(response);
      } else {
        next(error);
      }
    }
  }

  /**
   * Confirm student verification
   * GET /api/v1/profiles/verify-student/confirm
   */
  async confirmStudentVerification(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = req.query;

      if (!token || typeof token !== 'string') {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Verification token is required'
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
        return;
      }

      const result = await profileService.confirmStudentVerification(token);

      const response: ApiResponse = {
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message
        },
        timestamp: new Date().toISOString()
      };
      res.status(400).json(response);
    }
  }

  /**
   * Upload profile photo
   * PATCH /api/v1/profiles/:userId/photo
   */
  async uploadPhoto(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const requestingUserId = req.user!.userId;

      // Check if user is updating their own profile
      if (userId !== requestingUserId) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'You can only update your own profile photo'
          },
          timestamp: new Date().toISOString()
        };
        res.status(403).json(response);
        return;
      }

      // Check if file was uploaded
      if (!req.file) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'No photo file provided'
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
        return;
      }

      // Import upload service
      const uploadService = (await import('../services/upload.service')).default;

      // Upload photo to S3
      const photoUrl = await uploadService.uploadPhoto(
        req.file.buffer,
        userId,
        'profile',
        req.file.mimetype
      );

      // Update profile with photo URL
      const profile = await profileService.updateProfilePhoto(userId, photoUrl);

      const response: ApiResponse = {
        success: true,
        data: profile,
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error: any) {
      if (error.message === 'Profile not found') {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(404).json(response);
      } else if (error.message.includes('Invalid file type') || error.message.includes('File size exceeds')) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
      } else {
        next(error);
      }
    }
  }

  /**
   * Update profile
   * PUT /api/v1/profiles/:userId
   */
  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const requestingUserId = req.user!.userId;

      // Check if user is updating their own profile
      if (userId !== requestingUserId) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'You can only update your own profile'
          },
          timestamp: new Date().toISOString()
        };
        res.status(403).json(response);
        return;
      }

      const profileData: UpdateProfileRequest = req.body;

      const profile = await profileService.updateProfile(userId, profileData);

      const response: ApiResponse = {
        success: true,
        data: profile,
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error: any) {
      if (error.message === 'Profile not found') {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(404).json(response);
      } else {
        next(error);
      }
    }
  }
}

export default new ProfileController();
