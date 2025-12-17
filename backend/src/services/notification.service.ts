import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import pool from '../config/database';

interface PushToken {
  user_id: string;
  push_token: string;
  platform: 'ios' | 'android';
  created_at: Date;
}

export class NotificationService {
  private snsClient: SNSClient;

  constructor() {
    this.snsClient = new SNSClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });
  }

  /**
   * Send push notification to a user
   */
  async sendPushNotification(
    userId: string,
    title: string,
    body: string,
    data?: Record<string, any>
  ): Promise<void> {
    try {
      // Get user's push tokens
      const tokens = await this.getUserPushTokens(userId);

      if (tokens.length === 0) {
        console.log(`No push tokens found for user ${userId}`);
        return;
      }

      // Send notification to each token
      const promises = tokens.map((token) =>
        this.sendToToken(token.push_token, token.platform, title, body, data)
      );

      await Promise.allSettled(promises);
    } catch (error) {
      console.error('Error sending push notification:', error);
      // Don't throw - push notifications are non-critical
    }
  }

  /**
   * Send notification to a specific token
   */
  private async sendToToken(
    token: string,
    platform: 'ios' | 'android',
    title: string,
    body: string,
    data?: Record<string, any>
  ): Promise<void> {
    try {
      // For Expo push notifications, we use a different format
      // This is a simplified version - in production, you'd use Expo's push notification service
      const message = {
        to: token,
        sound: 'default',
        title,
        body,
        data: data || {},
      };

      // If using AWS SNS for mobile push (requires platform application ARN)
      if (process.env.AWS_SNS_PLATFORM_APPLICATION_ARN) {
        const command = new PublishCommand({
          TargetArn: process.env.AWS_SNS_PLATFORM_APPLICATION_ARN,
          Message: JSON.stringify(message),
          MessageStructure: 'json',
        });

        await this.snsClient.send(command);
      } else {
        // For development/testing, just log
        console.log('Push notification (dev mode):', { token, title, body, data });
      }
    } catch (error) {
      console.error('Error sending to token:', error);
      // Don't throw - continue with other tokens
    }
  }

  /**
   * Get user's push tokens from database
   */
  private async getUserPushTokens(userId: string): Promise<PushToken[]> {
    try {
      const result = await pool.query<PushToken>(
        `SELECT * FROM push_tokens WHERE user_id = $1 AND active = TRUE`,
        [userId]
      );

      return result.rows;
    } catch (error) {
      // Table might not exist yet - return empty array
      console.log('Push tokens table not found or error:', error);
      return [];
    }
  }

  /**
   * Register a push token for a user
   */
  async registerPushToken(
    userId: string,
    pushToken: string,
    platform: 'ios' | 'android'
  ): Promise<void> {
    try {
      await pool.query(
        `INSERT INTO push_tokens (user_id, push_token, platform, active)
         VALUES ($1, $2, $3, TRUE)
         ON CONFLICT (user_id, push_token) 
         DO UPDATE SET active = TRUE, updated_at = NOW()`,
        [userId, pushToken, platform]
      );
    } catch (error) {
      console.error('Error registering push token:', error);
      // Table might not exist - this is optional for MVP
    }
  }

  /**
   * Unregister a push token
   */
  async unregisterPushToken(userId: string, pushToken: string): Promise<void> {
    try {
      await pool.query(
        `UPDATE push_tokens 
         SET active = FALSE 
         WHERE user_id = $1 AND push_token = $2`,
        [userId, pushToken]
      );
    } catch (error) {
      console.error('Error unregistering push token:', error);
    }
  }

  /**
   * Check if user is online (has active socket connection)
   */
  async isUserOnline(userId: string): Promise<boolean> {
    try {
      const { getIO } = await import('../config/socket');
      const io = getIO();
      const sockets = await io.in(`user:${userId}`).fetchSockets();
      return sockets.length > 0;
    } catch (error) {
      // If socket.io not initialized or error, assume offline
      return false;
    }
  }

  /**
   * Send message notification
   */
  async sendMessageNotification(
    recipientId: string,
    senderName: string,
    messageContent: string,
    conversationId: string
  ): Promise<void> {
    // Check if user is online
    const isOnline = await this.isUserOnline(recipientId);

    if (isOnline) {
      // User is online, they'll receive the message via socket
      console.log(`User ${recipientId} is online, skipping push notification`);
      return;
    }

    // User is offline, send push notification
    const preview = messageContent.length > 50 
      ? `${messageContent.substring(0, 50)}...` 
      : messageContent;

    await this.sendPushNotification(
      recipientId,
      `New message from ${senderName}`,
      preview,
      {
        type: 'new_message',
        conversationId,
        screen: 'Chat',
      }
    );
  }
}

export const notificationService = new NotificationService();
