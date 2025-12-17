import { Request, Response, NextFunction } from 'express';
import { messageService } from '../services/message.service';
import { getIcebreakers } from '../config/icebreakers';
import pool from '../config/database';

export class MessageController {
  /**
   * GET /api/v1/messages/conversations
   * Get all conversations for the authenticated user
   */
  async getConversations(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user!.userId;

      const conversations = await messageService.getUserConversations(userId);

      res.json({
        success: true,
        data: { conversations },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/messages/conversations/:conversationId
   * Get messages for a specific conversation
   */
  async getConversationMessages(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { conversationId } = req.params;
      const userId = req.user!.userId;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      // Verify user is part of conversation
      const isParticipant = await messageService.isUserInConversation(
        conversationId,
        userId
      );

      if (!isParticipant) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'You are not a participant in this conversation',
          },
        });
        return;
      }

      const messages = await messageService.getConversationMessages(
        conversationId,
        limit,
        offset
      );

      res.json({
        success: true,
        data: { messages },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/messages/conversations/:conversationId/messages
   * Send a message in a conversation
   */
  async sendMessage(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { conversationId } = req.params;
      const { content } = req.body;
      const userId = req.user!.userId;

      // Validate content
      if (!content || typeof content !== 'string' || content.trim().length === 0) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Message content is required',
          },
        });
        return;
      }

      if (content.length > 5000) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Message content must be less than 5000 characters',
          },
        });
        return;
      }

      // Verify user is part of conversation
      const isParticipant = await messageService.isUserInConversation(
        conversationId,
        userId
      );

      if (!isParticipant) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'You are not a participant in this conversation',
          },
        });
        return;
      }

      const message = await messageService.createMessage(
        conversationId,
        userId,
        content.trim()
      );

      res.status(201).json({
        success: true,
        data: { message },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/messages/conversations/:conversationId/read
   * Mark all messages in a conversation as read
   */
  async markAsRead(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { conversationId } = req.params;
      const userId = req.user!.userId;

      // Verify user is part of conversation
      const isParticipant = await messageService.isUserInConversation(
        conversationId,
        userId
      );

      if (!isParticipant) {
        res.status(403).json({
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'You are not a participant in this conversation',
          },
        });
        return;
      }

      await messageService.markMessagesAsRead(conversationId, userId);

      res.json({
        success: true,
        message: 'Messages marked as read',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/messages/conversations
   * Create or get a conversation with another user
   */
  async createConversation(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { otherUserId } = req.body;
      const userId = req.user!.userId;

      if (!otherUserId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'otherUserId is required',
          },
        });
        return;
      }

      if (otherUserId === userId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Cannot create conversation with yourself',
          },
        });
        return;
      }

      const conversation = await messageService.getOrCreateConversation(
        userId,
        otherUserId
      );

      res.status(201).json({
        success: true,
        data: { conversation },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/messages/push-token
   * Register a push notification token
   */
  async registerPushToken(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { pushToken, platform } = req.body;
      const userId = req.user!.userId;

      if (!pushToken || !platform) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'pushToken and platform are required',
          },
        });
        return;
      }

      if (platform !== 'ios' && platform !== 'android') {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'platform must be either "ios" or "android"',
          },
        });
        return;
      }

      const { notificationService } = await import('../services/notification.service');
      await notificationService.registerPushToken(userId, pushToken, platform);

      res.json({
        success: true,
        message: 'Push token registered successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/messages/push-token
   * Unregister a push notification token
   */
  async unregisterPushToken(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { pushToken } = req.body;
      const userId = req.user!.userId;

      if (!pushToken) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'pushToken is required',
          },
        });
        return;
      }

      const { notificationService } = await import('../services/notification.service');
      await notificationService.unregisterPushToken(userId, pushToken);

      res.json({
        success: true,
        message: 'Push token unregistered successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/messages/icebreakers
   * Get icebreaker prompts based on user role and conversation context
   */
  async getIcebreakers(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { conversationId } = req.query;

      let role: 'student' | 'professional' | undefined;

      // If conversationId provided, get the other user's role
      if (conversationId) {
        const conversation = await messageService.getConversationById(conversationId as string);
        
        if (conversation) {
          // Verify user is part of conversation
          const isParticipant = await messageService.isUserInConversation(
            conversationId as string,
            userId
          );

          if (isParticipant) {
            // Get the other user's role
            const otherUserId =
              conversation.user1_id === userId
                ? conversation.user2_id
                : conversation.user1_id;

            const userResult = await pool.query(
              'SELECT role FROM users WHERE user_id = $1',
              [otherUserId]
            );

            if (userResult.rows.length > 0) {
              role = userResult.rows[0].role;
            }
          }
        }
      }

      // If no conversation or role not found, use current user's role
      if (!role) {
        const userResult = await pool.query(
          'SELECT role FROM users WHERE user_id = $1',
          [userId]
        );

        if (userResult.rows.length > 0) {
          role = userResult.rows[0].role;
        }
      }

      const prompts = getIcebreakers(role);

      res.json({
        success: true,
        data: { prompts },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const messageController = new MessageController();
