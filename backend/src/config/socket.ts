import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import jwt from 'jsonwebtoken';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

let io: SocketIOServer | null = null;

export async function initializeSocket(httpServer: HTTPServer): Promise<SocketIOServer> {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  // Set up Redis adapter for scaling
  if (process.env.REDIS_URL) {
    try {
      const pubClient = createClient({ url: process.env.REDIS_URL });
      const subClient = pubClient.duplicate();

      await Promise.all([pubClient.connect(), subClient.connect()]);

      io.adapter(createAdapter(pubClient, subClient));
      console.log('Socket.io Redis adapter initialized');
    } catch (error) {
      console.error('Failed to initialize Redis adapter:', error);
      console.log('Continuing without Redis adapter (single server mode)');
    }
  }

  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
      socket.userId = decoded.userId;

      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  // Connection handler
  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User ${socket.userId} connected`);

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Import services dynamically to avoid circular dependencies
    Promise.all([
      import('../services/message.service'),
      import('../services/notification.service')
    ]).then(([{ messageService }, { notificationService }]) => {
      // Handle sending messages
      socket.on('send_message', async (data: { conversationId: string; content: string }) => {
        try {
          const { conversationId, content } = data;

          if (!conversationId || !content) {
            socket.emit('error', { message: 'conversationId and content are required' });
            return;
          }

          // Verify user is part of conversation
          const isParticipant = await messageService.isUserInConversation(
            conversationId,
            socket.userId!
          );

          if (!isParticipant) {
            socket.emit('error', { message: 'Unauthorized' });
            return;
          }

          // Save message to database
          const message = await messageService.createMessage(
            conversationId,
            socket.userId!,
            content.trim()
          );

          // Get conversation to find recipient
          const conversation = await messageService.getConversationById(conversationId);
          if (!conversation) {
            socket.emit('error', { message: 'Conversation not found' });
            return;
          }

          // Determine recipient
          const recipientId =
            conversation.user1_id === socket.userId
              ? conversation.user2_id
              : conversation.user1_id;

          // Emit to both sender and recipient
          io.to(`user:${socket.userId}`).emit('new_message', message);
          io.to(`user:${recipientId}`).emit('new_message', message);

          // Send push notification to recipient if offline
          notificationService.sendMessageNotification(
            recipientId,
            message.sender_name,
            content,
            conversationId
          ).catch(err => console.error('Failed to send push notification:', err));

          // Acknowledge message sent
          socket.emit('message_sent', { messageId: message.message_id });
        } catch (error) {
          console.error('Error sending message:', error);
          socket.emit('error', { message: 'Failed to send message' });
        }
      });

      // Handle typing indicators
      socket.on('typing', async (data: { conversationId: string }) => {
        try {
          const { conversationId } = data;

          if (!conversationId) {
            return;
          }

          // Verify user is part of conversation
          const isParticipant = await messageService.isUserInConversation(
            conversationId,
            socket.userId!
          );

          if (!isParticipant) {
            return;
          }

          // Get conversation to find recipient
          const conversation = await messageService.getConversationById(conversationId);
          if (!conversation) {
            return;
          }

          // Determine recipient
          const recipientId =
            conversation.user1_id === socket.userId
              ? conversation.user2_id
              : conversation.user1_id;

          // Emit typing indicator to recipient only
          io.to(`user:${recipientId}`).emit('user_typing', {
            conversationId,
            userId: socket.userId,
          });
        } catch (error) {
          console.error('Error handling typing indicator:', error);
        }
      });

      // Handle stop typing
      socket.on('stop_typing', async (data: { conversationId: string }) => {
        try {
          const { conversationId } = data;

          if (!conversationId) {
            return;
          }

          // Verify user is part of conversation
          const isParticipant = await messageService.isUserInConversation(
            conversationId,
            socket.userId!
          );

          if (!isParticipant) {
            return;
          }

          // Get conversation to find recipient
          const conversation = await messageService.getConversationById(conversationId);
          if (!conversation) {
            return;
          }

          // Determine recipient
          const recipientId =
            conversation.user1_id === socket.userId
              ? conversation.user2_id
              : conversation.user1_id;

          // Emit stop typing to recipient only
          io.to(`user:${recipientId}`).emit('user_stop_typing', {
            conversationId,
            userId: socket.userId,
          });
        } catch (error) {
          console.error('Error handling stop typing:', error);
        }
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected`);
    });
  });

  return io;
}

export function getIO(): SocketIOServer {
  if (!io) {
    throw new Error('Socket.io not initialized. Call initializeSocket first.');
  }
  return io;
}

export { AuthenticatedSocket };
