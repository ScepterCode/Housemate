import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';
import { STORAGE_KEYS } from '../constants/storage';
import { networkService } from './network.service';
import { messageQueueService } from './messageQueue.service';

export interface Message {
  message_id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  read: boolean;
  created_at: string;
  sender_name: string;
  sender_photo?: string;
}

export interface Conversation {
  conversation_id: string;
  user1_id: string;
  user2_id: string;
  created_at: string;
  last_message_at: string;
  other_user_id: string;
  other_user_name: string;
  other_user_photo?: string;
  last_message?: string;
  unread_count: number;
}

type MessageListener = (message: Message) => void;
type TypingListener = (data: { conversationId: string; userId: string }) => void;
type ErrorListener = (error: { message: string }) => void;

class MessagingService {
  private socket: Socket | null = null;
  private messageListeners: MessageListener[] = [];
  private typingListeners: TypingListener[] = [];
  private stopTypingListeners: TypingListener[] = [];
  private errorListeners: ErrorListener[] = [];
  private isConnected = false;

  /**
   * Connect to the messaging server
   */
  async connect(): Promise<void> {
    if (this.socket?.connected) {
      console.log('Already connected to messaging server');
      return;
    }

    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
      if (!token) {
        throw new Error('No auth token found');
      }

      // Extract base URL without /api/v1
      const baseUrl = API_URL.replace('/api/v1', '');

      this.socket = io(baseUrl, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
      });

      this.socket.on('connect', () => {
        console.log('Connected to messaging server');
        this.isConnected = true;
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from messaging server');
        this.isConnected = false;
      });

      this.socket.on('new_message', (message: Message) => {
        this.messageListeners.forEach((listener) => listener(message));
      });

      this.socket.on('user_typing', (data: { conversationId: string; userId: string }) => {
        this.typingListeners.forEach((listener) => listener(data));
      });

      this.socket.on('user_stop_typing', (data: { conversationId: string; userId: string }) => {
        this.stopTypingListeners.forEach((listener) => listener(data));
      });

      this.socket.on('error', (error: { message: string }) => {
        console.error('Socket error:', error);
        this.errorListeners.forEach((listener) => listener(error));
      });

      this.socket.on('connect_error', (error) => {
        console.error('Connection error:', error);
      });
    } catch (error) {
      console.error('Failed to connect to messaging server:', error);
      throw error;
    }
  }

  /**
   * Disconnect from the messaging server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  /**
   * Send a message (with offline queue support)
   */
  async sendMessage(conversationId: string, content: string): Promise<void> {
    // Check if online
    const isOnline = await networkService.isOnline();
    
    if (!isOnline || !this.socket?.connected) {
      // Queue the message for later
      await messageQueueService.queueMessage(conversationId, content);
      return;
    }

    try {
      this.socket.emit('send_message', { conversationId, content });
    } catch (error) {
      // If sending fails, queue the message
      await messageQueueService.queueMessage(conversationId, content);
      throw error;
    }
  }

  /**
   * Send typing indicator
   */
  sendTyping(conversationId: string): void {
    if (!this.socket?.connected) {
      return;
    }

    this.socket.emit('typing', { conversationId });
  }

  /**
   * Send stop typing indicator
   */
  sendStopTyping(conversationId: string): void {
    if (!this.socket?.connected) {
      return;
    }

    this.socket.emit('stop_typing', { conversationId });
  }

  /**
   * Add message listener
   */
  onMessage(listener: MessageListener): () => void {
    this.messageListeners.push(listener);
    return () => {
      this.messageListeners = this.messageListeners.filter((l) => l !== listener);
    };
  }

  /**
   * Add typing listener
   */
  onTyping(listener: TypingListener): () => void {
    this.typingListeners.push(listener);
    return () => {
      this.typingListeners = this.typingListeners.filter((l) => l !== listener);
    };
  }

  /**
   * Add stop typing listener
   */
  onStopTyping(listener: TypingListener): () => void {
    this.stopTypingListeners.push(listener);
    return () => {
      this.stopTypingListeners = this.stopTypingListeners.filter((l) => l !== listener);
    };
  }

  /**
   * Add error listener
   */
  onError(listener: ErrorListener): () => void {
    this.errorListeners.push(listener);
    return () => {
      this.errorListeners = this.errorListeners.filter((l) => l !== listener);
    };
  }

  /**
   * Check if connected
   */
  get connected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }
}

export const messagingService = new MessagingService();
