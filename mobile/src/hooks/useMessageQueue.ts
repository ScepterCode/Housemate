import { useState, useEffect } from 'react';
import { messageQueueService, QueuedMessage } from '../services/messageQueue.service';

/**
 * Hook to monitor message queue status
 */
export const useMessageQueue = (conversationId?: string) => {
  const [queuedMessages, setQueuedMessages] = useState<QueuedMessage[]>([]);
  const [pendingCount, setPendingCount] = useState<number>(0);

  useEffect(() => {
    // Get initial queue state
    updateQueueState();

    // Subscribe to queue changes
    const unsubscribe = messageQueueService.subscribe(() => {
      updateQueueState();
    });

    // Cleanup subscription
    return () => {
      unsubscribe();
    };
  }, [conversationId]);

  const updateQueueState = () => {
    if (conversationId) {
      const messages = messageQueueService.getQueuedMessagesForConversation(conversationId);
      setQueuedMessages(messages);
    } else {
      const messages = messageQueueService.getQueue();
      setQueuedMessages(messages);
    }
    setPendingCount(messageQueueService.getPendingCount());
  };

  const retryFailedMessages = async () => {
    await messageQueueService.retryFailedMessages();
  };

  const removeMessage = async (messageId: string) => {
    await messageQueueService.removeMessage(messageId);
  };

  return {
    queuedMessages,
    pendingCount,
    retryFailedMessages,
    removeMessage,
  };
};
