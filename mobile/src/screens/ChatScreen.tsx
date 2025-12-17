import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { MainStackParamList } from '../navigation/types';
import { messageService } from '../services/message.service';
import { messagingService, Message } from '../services/messaging.service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMessageQueue } from '../hooks/useMessageQueue';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { useAnalytics, useScreenTracking } from '../hooks/useAnalytics';
import { AnalyticsEvent, AnalyticsScreen } from '../services/analytics.service';

type ChatScreenRouteProp = RouteProp<MainStackParamList, 'Chat'>;

export default function ChatScreen() {
  const route = useRoute<ChatScreenRouteProp>();
  const { conversationId, otherUserId, otherUserName, otherUserPhoto } = route.params;

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [isTyping, setIsTyping] = useState(false);
  const [icebreakers, setIcebreakers] = useState<string[]>([]);
  const [showIcebreakers, setShowIcebreakers] = useState(true);

  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { trackEvent } = useAnalytics();

  // Track screen view
  useScreenTracking(AnalyticsScreen.CHAT, { conversationId, otherUserId });

  // Use message queue hook
  const { queuedMessages, pendingCount } = useMessageQueue(conversationId);
  const { isOnline } = useNetworkStatus();

  useEffect(() => {
    loadMessages();
    loadIcebreakers();
    getCurrentUserId();

    // Connect to messaging service
    messagingService.connect().catch((error) => {
      console.error('Failed to connect to messaging service:', error);
    });

    // Listen for new messages
    const unsubscribeMessage = messagingService.onMessage((message) => {
      if (message.conversation_id === conversationId) {
        setMessages((prev) => [message, ...prev]);
        
        // Mark as read if message is from other user
        if (message.sender_id !== currentUserId) {
          messageService.markAsRead(conversationId).catch(console.error);
        }
      }
    });

    // Listen for typing indicators
    const unsubscribeTyping = messagingService.onTyping((data) => {
      if (data.conversationId === conversationId && data.userId === otherUserId) {
        setIsTyping(true);
      }
    });

    const unsubscribeStopTyping = messagingService.onStopTyping((data) => {
      if (data.conversationId === conversationId && data.userId === otherUserId) {
        setIsTyping(false);
      }
    });

    return () => {
      unsubscribeMessage();
      unsubscribeTyping();
      unsubscribeStopTyping();
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [conversationId, otherUserId, currentUserId]);

  const getCurrentUserId = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (userId) {
        setCurrentUserId(userId);
      }
    } catch (error) {
      console.error('Failed to get user ID:', error);
    }
  };

  const loadMessages = async () => {
    try {
      const data = await messageService.getConversationMessages(conversationId);
      setMessages(data);
      
      // Mark messages as read
      await messageService.markAsRead(conversationId);
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadIcebreakers = async () => {
    try {
      const prompts = await messageService.getIcebreakers(conversationId);
      setIcebreakers(prompts);
    } catch (error) {
      console.error('Failed to load icebreakers:', error);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || sending) return;

    const messageText = inputText.trim();
    setInputText('');
    setSending(true);
    setShowIcebreakers(false);

    try {
      if (messagingService.connected && isOnline) {
        // Send via WebSocket
        await messagingService.sendMessage(conversationId, messageText);
      } else {
        // Fallback to HTTP or queue if offline
        const message = await messageService.sendMessage(conversationId, messageText);
        setMessages((prev) => [message, ...prev]);
      }
      
      // Track message sent
      trackEvent(AnalyticsEvent.MESSAGE_SENT, {
        conversationId,
        message_length: messageText.length,
        is_online: isOnline,
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      // Message will be queued automatically by messagingService
    } finally {
      setSending(false);
    }
  };

  const handleInputChange = (text: string) => {
    setInputText(text);

    // Send typing indicator
    if (text.length > 0 && messagingService.connected) {
      messagingService.sendTyping(conversationId);

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set timeout to send stop typing
      typingTimeoutRef.current = setTimeout(() => {
        messagingService.sendStopTyping(conversationId);
      }, 2000);
    } else if (text.length === 0 && messagingService.connected) {
      messagingService.sendStopTyping(conversationId);
    }
  };

  const handleIcebreakerPress = (prompt: string) => {
    setInputText(prompt);
    setShowIcebreakers(false);
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwnMessage = item.sender_id === currentUserId;

    return (
      <View
        style={[
          styles.messageContainer,
          isOwnMessage ? styles.ownMessageContainer : styles.otherMessageContainer,
        ]}
      >
        {!isOwnMessage && (
          <View style={styles.messageAvatar}>
            {otherUserPhoto ? (
              <Image source={{ uri: otherUserPhoto }} style={styles.avatarSmall} />
            ) : (
              <View style={[styles.avatarSmall, styles.avatarPlaceholder]}>
                <Text style={styles.avatarTextSmall}>
                  {otherUserName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>
        )}

        <View
          style={[
            styles.messageBubble,
            isOwnMessage ? styles.ownMessageBubble : styles.otherMessageBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isOwnMessage ? styles.ownMessageText : styles.otherMessageText,
            ]}
          >
            {item.content}
          </Text>
          <Text
            style={[
              styles.messageTime,
              isOwnMessage ? styles.ownMessageTime : styles.otherMessageTime,
            ]}
          >
            {formatTimestamp(item.created_at)}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.message_id}
        inverted
        contentContainerStyle={styles.messagesList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Start the conversation!</Text>
          </View>
        }
      />

      {isTyping && (
        <View style={styles.typingIndicator}>
          <Text style={styles.typingText}>{otherUserName} is typing...</Text>
        </View>
      )}

      {pendingCount > 0 && (
        <View style={styles.pendingIndicator}>
          <Text style={styles.pendingText}>
            ⏳ {pendingCount} message{pendingCount > 1 ? 's' : ''} pending...
          </Text>
        </View>
      )}

      {showIcebreakers && icebreakers.length > 0 && messages.length === 0 && (
        <View style={styles.icebreakersContainer}>
          <Text style={styles.icebreakersTitle}>Conversation starters:</Text>
          {icebreakers.slice(0, 3).map((prompt, index) => (
            <TouchableOpacity
              key={index}
              style={styles.icebreakerButton}
              onPress={() => handleIcebreakerPress(prompt)}
            >
              <Text style={styles.icebreakerText}>{prompt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={handleInputChange}
          placeholder="Type a message..."
          placeholderTextColor="#95A5A6"
          multiline
          maxLength={5000}
        />
        <TouchableOpacity
          style={[styles.sendButton, (!inputText.trim() || sending) && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!inputText.trim() || sending}
        >
          <Text style={styles.sendButtonText}>{sending ? '...' : 'Send'}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#95A5A6',
  },
  messageContainer: {
    flexDirection: 'row',
    marginVertical: 4,
    maxWidth: '80%',
  },
  ownMessageContainer: {
    alignSelf: 'flex-end',
  },
  otherMessageContainer: {
    alignSelf: 'flex-start',
  },
  messageAvatar: {
    marginRight: 8,
  },
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarPlaceholder: {
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarTextSmall: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  messageBubble: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: '100%',
  },
  ownMessageBubble: {
    backgroundColor: '#4A90E2',
  },
  otherMessageBubble: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  ownMessageText: {
    color: '#FFFFFF',
  },
  otherMessageText: {
    color: '#2C3E50',
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
  },
  ownMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  otherMessageTime: {
    color: '#95A5A6',
  },
  typingIndicator: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  typingText: {
    fontSize: 13,
    color: '#95A5A6',
    fontStyle: 'italic',
  },
  pendingIndicator: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: '#FFF3CD',
  },
  pendingText: {
    fontSize: 12,
    color: '#856404',
    fontStyle: 'italic',
  },
  icebreakersContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  icebreakersTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  icebreakerButton: {
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#4A90E2',
  },
  icebreakerText: {
    fontSize: 14,
    color: '#4A90E2',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 15,
    color: '#2C3E50',
  },
  sendButton: {
    backgroundColor: '#4A90E2',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#BDC3C7',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
