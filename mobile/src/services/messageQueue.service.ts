import AsyncStorage from '@react-native-async-storage/async-storage';
import { networkService } from './network.service';
import { messageService } from './message.service';

const QUEUE_KEY = '@housemate_message_queue';

export interface QueuedMessage {
  id: string;
  conversationId: string;
  content: string;
  timestamp: number;
  status: 'pending' | 'sending' | 'sent' | 'failed';
  retryCount: number;
  error?: string;
}

class MessageQueueService {
  private queue: QueuedMessage[] = [];
  private isProcessing: boolean = false;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadQueue();
    this.setupNetworkListener();
  }

  /**
   * Load queued messages from storage
   */
  private async loadQueue(): Promise<void> {
    try {
      const queueJson = await AsyncStorage.getItem(QUEUE_KEY);
      if (queueJson) {
        this.queue = JSON.parse(queueJson);
      }
    } catch (error) {
      console.error('Error loading message queue:', error);
    }
  }

  /**
   * Save queue to storage
   */
  private async saveQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(this.queue));
      this.notifyListeners();
    } catch (error) {
      console.error('Error saving message queue:', error);
    }
  }

  /**
   * Setup network listener to process queue when online
   */
  private setupNetworkListener(): void {
    networkService.subscribe(async (status) => {
      if (status === 'online' && this.queue.length > 0) {
        await this.processQueue();
      }
    });
  }

  /**
   * Add a message to the queue
   */
  async queueMessage(conversationId: string, content: string): Promise<QueuedMessage> {
    const queuedMessage: QueuedMessage = {
      id: `queued_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      conversationId,
      content,
      timestamp: Date.now(),
      status: 'pending',
      retryCount: 0,
    };

    this.queue.push(queuedMessage);
    await this.saveQueue();

    // Try to process immediately if online
    const isOnline = await networkService.isOnline();
    if (isOnline) {
      this.processQueue();
    }

    return queuedMessage;
  }

  /**
   * Process all queued messages
   */
  async processQueue(): Promise<void> {
    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;

    try {
      const isOnline = await networkService.isOnline();
      if (!isOnline) {
        this.isProcessing = false;
        return;
      }

      // Process pending messages
      const pendingMessages = this.queue.filter(
        (msg) => msg.status === 'pending' || msg.status === 'failed'
      );

      for (const queuedMessage of pendingMessages) {
        await this.sendQueuedMessage(queuedMessage);
      }

      // Remove sent messages from queue
      this.queue = this.queue.filter((msg) => msg.status !== 'sent');
      await this.saveQueue();
    } catch (error) {
      console.error('Error processing message queue:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Send a single queued message
   */
  private async sendQueuedMessage(queuedMessage: QueuedMessage): Promise<void> {
    try {
      // Update status to sending
      queuedMessage.status = 'sending';
      await this.saveQueue();

      // Send the message
      await messageService.sendMessage(queuedMessage.conversationId, queuedMessage.content);

      // Mark as sent
      queuedMessage.status = 'sent';
      await this.saveQueue();
    } catch (error) {
      console.error('Error sending queued message:', error);
      
      // Mark as failed and increment retry count
      queuedMessage.status = 'failed';
      queuedMessage.retryCount += 1;
      queuedMessage.error = error instanceof Error ? error.message : 'Unknown error';

      // Remove from queue if max retries exceeded
      if (queuedMessage.retryCount >= 3) {
        this.queue = this.queue.filter((msg) => msg.id !== queuedMessage.id);
      }

      await this.saveQueue();
    }
  }

  /**
   * Get all queued messages
   */
  getQueue(): QueuedMessage[] {
    return [...this.queue];
  }

  /**
   * Get queued messages for a specific conversation
   */
  getQueuedMessagesForConversation(conversationId: string): QueuedMessage[] {
    return this.queue.filter((msg) => msg.conversationId === conversationId);
  }

  /**
   * Get pending message count
   */
  getPendingCount(): number {
    return this.queue.filter((msg) => msg.status === 'pending' || msg.status === 'sending').length;
  }

  /**
   * Remove a message from the queue
   */
  async removeMessage(messageId: string): Promise<void> {
    this.queue = this.queue.filter((msg) => msg.id !== messageId);
    await this.saveQueue();
  }

  /**
   * Clear all queued messages
   */
  async clearQueue(): Promise<void> {
    this.queue = [];
    await this.saveQueue();
  }

  /**
   * Subscribe to queue changes
   */
  subscribe(callback: () => void): () => void {
    this.listeners.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Notify all listeners of queue changes
   */
  private notifyListeners(): void {
    this.listeners.forEach((callback) => {
      try {
        callback();
      } catch (error) {
        console.error('Error in queue listener:', error);
      }
    });
  }

  /**
   * Retry failed messages
   */
  async retryFailedMessages(): Promise<void> {
    const failedMessages = this.queue.filter((msg) => msg.status === 'failed');
    
    for (const message of failedMessages) {
      message.status = 'pending';
      message.retryCount = 0;
      message.error = undefined;
    }

    await this.saveQueue();
    await this.processQueue();
  }
}

export const messageQueueService = new MessageQueueService();
