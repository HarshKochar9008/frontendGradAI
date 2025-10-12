import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useSelector, useDispatch } from 'react-redux';
import { updateUser } from '../store/slices/authSlice';
import axios from '../utils/axiosConfig';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/chat/conversations');
      setConversations(response.data.conversations);
    } catch (error) {
      console.error('Failed to load conversations:', error);
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const createConversation = async (initialMessage = null) => {
    try {
      const response = await axios.post('/api/chat/conversations', {
        title: initialMessage ? 'New Conversation' : 'New Chat',
        organizationId: null // Will use default organization
      });

      const newConversation = response.data.conversation;
      setConversations(prev => [newConversation, ...prev]);
      setSelectedConversation(newConversation);
      setMessages([]);

      // Send initial message if provided
      if (initialMessage) {
        await sendMessage(initialMessage, newConversation.id);
      }

      return newConversation;
    } catch (error) {
      console.error('Failed to create conversation:', error);
      toast.error('Failed to create conversation');
      throw error;
    }
  };

  const selectConversation = async (conversationId) => {
    try {
      setLoading(true);
      
      // Find conversation in list
      const conversation = conversations.find(c => c.id === conversationId);
      setSelectedConversation(conversation);

      // Load messages for this conversation
      const response = await axios.get(`/api/chat/conversations/${conversationId}/messages`);
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Failed to load conversation:', error);
      toast.error('Failed to load conversation');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (content, conversationId = null) => {
    const targetConversationId = conversationId || selectedConversation?.id;
    
    if (!targetConversationId) {
      toast.error('No conversation selected');
      return;
    }

    const tempMessageId = `temp-${Date.now()}`;

    try {
      setSendingMessage(true);

      // Add user message to UI immediately
      const userMessage = {
        id: tempMessageId,
        conversation_id: targetConversationId,
        content,
        message_type: 'user',
        createdAt: new Date().toISOString(),
        user_id: null // Will be set by backend
      };

      setMessages(prev => [...prev, userMessage]);

      // Send message to backend
      const response = await axios.post(`/api/chat/conversations/${targetConversationId}/messages`, {
        content,
        messageType: 'user'
      });

      const sentMessage = response.data.message;
      
      // Replace temp message with real message
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id ? sentMessage : msg
      ));

      // Request AI response
      await requestAIResponse(targetConversationId);

      // Refresh user data to update credits
      await refreshUserData();

    } catch (error) {
      console.error('Failed to send message:', error);
      
      // Remove temp message on error
      setMessages(prev => prev.filter(msg => msg.id !== tempMessageId));
      
      const message = error.response?.data?.message || 'Failed to send message';
      toast.error(message);
    } finally {
      setSendingMessage(false);
    }
  };

  const requestAIResponse = async (conversationId) => {
    try {
      const response = await axios.post(`/api/chat/conversations/${conversationId}/ai-response`);
      const aiMessage = response.data.message;
      
      setMessages(prev => [...prev, aiMessage]);
      
      // Refresh user data to update credits after AI response
      await refreshUserData();
    } catch (error) {
      console.error('Failed to get AI response:', error);
      const message = error.response?.data?.message || 'Failed to get AI response';
      toast.error(message);
    }
  };

  const clearConversation = () => {
    setSelectedConversation(null);
    setMessages([]);
  };

  const refreshUserData = async () => {
    try {
      const response = await axios.get('/api/auth/verify');
      dispatch(updateUser(response.data.user));
    } catch (error) {
      console.error('Failed to refresh user data:', error);
    }
  };

  const value = {
    conversations,
    selectedConversation,
    messages,
    loading,
    sendingMessage,
    createConversation,
    selectConversation,
    sendMessage,
    clearConversation,
    loadConversations
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

