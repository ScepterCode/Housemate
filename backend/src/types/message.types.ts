export interface Message {
  message_id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  read: boolean;
  created_at: Date;
}

export interface Conversation {
  conversation_id: string;
  user1_id: string;
  user2_id: string;
  created_at: Date;
  last_message_at: Date;
}

export interface ConversationWithDetails extends Conversation {
  other_user_id: string;
  other_user_name: string;
  other_user_photo?: string;
  last_message?: string;
  unread_count: number;
}

export interface MessageWithSender extends Message {
  sender_name: string;
  sender_photo?: string;
}

export interface CreateMessageRequest {
  content: string;
}

export interface CreateConversationRequest {
  otherUserId: string;
}
