import pool from '../config/database';
import {
  Conversation,
  ConversationWithDetails,
  Message,
  MessageWithSender,
} from '../types/message.types';

export class MessageService {
  /**
   * Get or create a conversation between two users
   */
  async getOrCreateConversation(
    user1Id: string,
    user2Id: string
  ): Promise<Conversation> {
    // Ensure consistent ordering (user1_id < user2_id)
    const [smallerId, largerId] =
      user1Id < user2Id ? [user1Id, user2Id] : [user2Id, user1Id];

    // Try to find existing conversation
    const existingResult = await pool.query<Conversation>(
      `SELECT * FROM conversations 
       WHERE user1_id = $1 AND user2_id = $2`,
      [smallerId, largerId]
    );

    if (existingResult.rows.length > 0) {
      return existingResult.rows[0];
    }

    // Create new conversation
    const createResult = await pool.query<Conversation>(
      `INSERT INTO conversations (user1_id, user2_id)
       VALUES ($1, $2)
       RETURNING *`,
      [smallerId, largerId]
    );

    return createResult.rows[0];
  }

  /**
   * Get all conversations for a user
   */
  async getUserConversations(
    userId: string
  ): Promise<ConversationWithDetails[]> {
    const result = await pool.query<ConversationWithDetails>(
      `SELECT 
        c.*,
        CASE 
          WHEN c.user1_id = $1 THEN c.user2_id
          ELSE c.user1_id
        END as other_user_id,
        u.name as other_user_name,
        p.photo_url as other_user_photo,
        (
          SELECT content 
          FROM messages 
          WHERE conversation_id = c.conversation_id 
          ORDER BY created_at DESC 
          LIMIT 1
        ) as last_message,
        (
          SELECT COUNT(*)::int
          FROM messages m
          WHERE m.conversation_id = c.conversation_id
            AND m.sender_id != $1
            AND m.read = FALSE
        ) as unread_count
       FROM conversations c
       JOIN users u ON (
         CASE 
           WHEN c.user1_id = $1 THEN c.user2_id
           ELSE c.user1_id
         END = u.user_id
       )
       LEFT JOIN profiles p ON u.user_id = p.user_id
       WHERE c.user1_id = $1 OR c.user2_id = $1
       ORDER BY c.last_message_at DESC`,
      [userId]
    );

    return result.rows;
  }

  /**
   * Get messages for a conversation
   */
  async getConversationMessages(
    conversationId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<MessageWithSender[]> {
    const result = await pool.query<MessageWithSender>(
      `SELECT 
        m.*,
        u.name as sender_name,
        p.photo_url as sender_photo
       FROM messages m
       JOIN users u ON m.sender_id = u.user_id
       LEFT JOIN profiles p ON u.user_id = p.user_id
       WHERE m.conversation_id = $1
       ORDER BY m.created_at DESC
       LIMIT $2 OFFSET $3`,
      [conversationId, limit, offset]
    );

    return result.rows;
  }

  /**
   * Create a new message
   */
  async createMessage(
    conversationId: string,
    senderId: string,
    content: string
  ): Promise<MessageWithSender> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Insert message
      const messageResult = await client.query<Message>(
        `INSERT INTO messages (conversation_id, sender_id, content)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [conversationId, senderId, content]
      );

      // Update conversation last_message_at
      await client.query(
        `UPDATE conversations 
         SET last_message_at = NOW()
         WHERE conversation_id = $1`,
        [conversationId]
      );

      await client.query('COMMIT');

      // Fetch message with sender details
      const messageWithSender = await client.query<MessageWithSender>(
        `SELECT 
          m.*,
          u.name as sender_name,
          p.photo_url as sender_photo
         FROM messages m
         JOIN users u ON m.sender_id = u.user_id
         LEFT JOIN profiles p ON u.user_id = p.user_id
         WHERE m.message_id = $1`,
        [messageResult.rows[0].message_id]
      );

      return messageWithSender.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Mark messages as read
   */
  async markMessagesAsRead(
    conversationId: string,
    userId: string
  ): Promise<void> {
    await pool.query(
      `UPDATE messages 
       SET read = TRUE
       WHERE conversation_id = $1 
         AND sender_id != $2 
         AND read = FALSE`,
      [conversationId, userId]
    );
  }

  /**
   * Verify user is participant in conversation
   */
  async isUserInConversation(
    conversationId: string,
    userId: string
  ): Promise<boolean> {
    const result = await pool.query(
      `SELECT 1 FROM conversations 
       WHERE conversation_id = $1 
         AND (user1_id = $2 OR user2_id = $2)`,
      [conversationId, userId]
    );

    return result.rows.length > 0;
  }

  /**
   * Get conversation by ID
   */
  async getConversationById(conversationId: string): Promise<Conversation | null> {
    const result = await pool.query<Conversation>(
      `SELECT * FROM conversations WHERE conversation_id = $1`,
      [conversationId]
    );

    return result.rows.length > 0 ? result.rows[0] : null;
  }
}

export const messageService = new MessageService();
