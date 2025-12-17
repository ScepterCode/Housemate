import { Router } from 'express';
import { messageController } from '../controllers/message.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All message routes require authentication
router.use(authenticate);

// Get all conversations for user
router.get('/conversations', messageController.getConversations.bind(messageController));

// Create or get conversation
router.post('/conversations', messageController.createConversation.bind(messageController));

// Get messages for a conversation
router.get(
  '/conversations/:conversationId',
  messageController.getConversationMessages.bind(messageController)
);

// Send a message
router.post(
  '/conversations/:conversationId/messages',
  messageController.sendMessage.bind(messageController)
);

// Mark messages as read
router.patch(
  '/conversations/:conversationId/read',
  messageController.markAsRead.bind(messageController)
);

// Register push token
router.post('/push-token', messageController.registerPushToken.bind(messageController));

// Unregister push token
router.delete('/push-token', messageController.unregisterPushToken.bind(messageController));

// Get icebreaker prompts
router.get('/icebreakers', messageController.getIcebreakers.bind(messageController));

export default router;
