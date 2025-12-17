import { useState, useEffect } from 'react';
import api from '../services/api';
import './MessagesPage.css';

export default function MessagesPage() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data.conversations || []);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const res = await api.get(`/messages/conversations/${conversationId}`);
      setMessages(res.data.messages || []);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      await api.post(`/messages/conversations/${selectedConversation.conversationId}/messages`, {
        content: newMessage,
      });
      setNewMessage('');
      loadMessages(selectedConversation.conversationId);
    } catch (error) {
      alert('Failed to send message');
    }
  };

  return (
    <div className="messages-page">
      <div className="conversations-list">
        <h2>Conversations</h2>
        {conversations.length === 0 ? (
          <p>No conversations yet</p>
        ) : (
          conversations.map((conv: any) => (
            <div
              key={conv.conversationId}
              className={`conversation-item ${selectedConversation?.conversationId === conv.conversationId ? 'active' : ''}`}
              onClick={() => {
                setSelectedConversation(conv);
                loadMessages(conv.conversationId);
              }}
            >
              <h4>{conv.otherUser?.name}</h4>
              <p>{conv.lastMessage?.substring(0, 50)}...</p>
            </div>
          ))
        )}
      </div>

      <div className="messages-panel">
        {selectedConversation ? (
          <>
            <div className="messages-header">
              <h3>{selectedConversation.otherUser?.name}</h3>
            </div>

            <div className="messages-list">
              {messages.map((msg: any) => (
                <div key={msg.messageId} className={`message ${msg.isOwn ? 'own' : 'other'}`}>
                  <p>{msg.content}</p>
                  <span className="timestamp">{new Date(msg.createdAt).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>

            <div className="message-input">
              <input
                id="message-input"
                name="message"
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                aria-label="Type a message"
              />
              <button onClick={sendMessage} className="btn-send">Send</button>
            </div>
          </>
        ) : (
          <div className="no-conversation">
            <p>Select a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}
