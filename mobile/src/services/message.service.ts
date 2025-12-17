import api from '../config/api';
import { Conversation, Message } from './messaging.service';
import { offlineService } from './offline.service';
import { networkService } from './network.service';

export interface CreateConversationRequest {
  otherUserId: string;
}

export interface SendMessageRequest {
  content: string;
}

export interface IcebreakerResponse {
  prompts: string[];
}

class MessageService {
  /**
   * Get all conversations for the current user
   */
  async getConversations(): Promise<Conversation[]> {
    // Check if offline and return cached data
    const isOnline = await networkService.isOnline();
    if (!isOnline) {
      const cachedConversations = await offlineService.getCachedConversations();
      if (cachedConversations) {
        return cachedConversations;
      }
      throw new Error('No internet connection and no cached conversations available');
    }

    try {
      const response = await api.get<{ success: boolean; data: { conversations: Conversation[] } }>(
        '/messages/conversations'
      );
      
      const conversations = response.data.data.conversations;
      
      // Cache the conversations data
      await offlineService.cacheConversations(conversations);
      
      return conversations;
    } catch (error) {
      // If online request fails, try to return cached data
      const cachedConversations = await offlineService.getCachedConversations();
      if (cachedConversations) {
        return cachedConversations;
      }
      throw error;
    }
  }

  /**
   * Get messages for a conversation
   */
  async getConversationMessages(
    conversationId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<Message[]> {
    // Check if offline and return cached data
    const isOnline = await networkService.isOnline();
    if (!isOnline) {
      const cachedMessages = await offlineService.getCachedMessages(conversationId);
      if (cachedMessages) {
        return cachedMessages;
      }
      throw new Error('No internet connection and no cached messages available');
    }

    try {
      const response = await api.get<{ success: boolean; data: { messages: Message[] } }>(
        `/messages/conversations/${conversationId}`,
        { params: { limit, offset } }
      );
      
      const messages = response.data.data.messages;
      
      // Cache the messages data
      await offlineService.cacheMessages(conversationId, messages);
      
      return messages;
    } catch (error) {
      // If online request fails, try to return cached data
      const cachedMessages = await offlineService.getCachedMessages(conversationId);
      if (cachedMessages) {
        return cachedMessages;
      }
      throw error;
    }
  }

  /**
   * Send a message (via HTTP - for fallback)
   */
  async sendMessage(conversationId: string, content: string): Promise<Message> {
    const response = await api.post<{ success: boolean; data: { message: Message } }>(
      `/messages/conversations/${conversationId}/messages`,
      { content }
    );
    return response.data.data.message;
  }

  /**
   * Mark messages as read
   */
  async markAsRead(conversationId: string): Promise<void> {
    await api.patch(`/messages/conversations/${conversationId}/read`);
  }

  /**
   * Create or get a conversation with another user
   */
  async createConversation(otherUserId: string): Promise<Conversation> {
    const response = await api.post<{ success: boolean; data: { conversation: Conversation } }>(
      '/messages/conversations',
      { otherUserId }
    );
    return response.data.data.conversation;
  }

  /**
   * Get icebreaker prompts
   */
  async getIcebreakers(conversationId?: string): Promise<string[]> {
    const params = conversationId ? { conversationId } : {};
    const response = await api.get<{ success: boolean; data: IcebreakerResponse }>(
      '/messages/icebreakers',
      { params }
    );
    return response.data.data.prompts;
  }

  /**
   * Register push notification token
   */
  async registerPushToken(pushToken: string, platform: 'ios' | 'android'): Promise<void> {
    await api.post('/messages/push-token', { pushToken, platform });
  }

  /**
   * Unregister push notification token
   */
  async unregisterPushToken(pushToken: string): Promise<void> {
    await api.delete('/messages/push-token', { data: { pushToken } });
  }
}

export const messageService = new MessageService();
