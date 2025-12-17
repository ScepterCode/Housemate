import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { RegisterRequest, LoginRequest } from '../types/auth.types';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const data: RegisterRequest = req.body;
      const result = await authService.register(data);

      res.status(201).json({
        success: true,
        data: result,
        message: 'Registration successful. Please check your email to verify your account.',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      res.status(400).json({
        success: false,
        error: {
          code: 'REGISTRATION_ERROR',
          message: errorMessage,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const data: LoginRequest = req.body;
      const result = await authService.login(data);

      res.status(200).json({
        success: true,
        data: result,
        message: 'Login successful',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      res.status(401).json({
        success: false,
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: errorMessage,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.query;

      if (!token || typeof token !== 'string') {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Verification token is required',
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const result = await authService.verifyEmail(token);

      res.status(200).json({
        success: true,
        data: result,
        message: result.message,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Email verification failed';
      res.status(400).json({
        success: false,
        error: {
          code: 'VERIFICATION_ERROR',
          message: errorMessage,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  async resendVerificationEmail(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;

      if (!email) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Email is required',
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const result = await authService.resendVerificationEmail(email);

      res.status(200).json({
        success: true,
        data: result,
        message: result.message,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to resend verification email';
      res.status(400).json({
        success: false,
        error: {
          code: 'RESEND_ERROR',
          message: errorMessage,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: 'Authentication required',
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const result = await authService.getCurrentUser(req.user.userId);

      res.status(200).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get user';
      res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: errorMessage,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }
}
