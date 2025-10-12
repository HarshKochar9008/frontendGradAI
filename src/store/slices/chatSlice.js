import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Async thunks
export const loadConversations = createAsyncThunk(
  'chat/loadConversations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/chat/conversations');
      return response.data.conversations;
    } catch (error) {
      console.error('Failed to load conversations:', error);
      toast.error('Failed to load conversations');
      return rejectWithValue(error.response?.data?.message || 'Failed to load conversations');
    }
  }
);

export const createConversation = createAsyncThunk(
  'chat/createConversation',
  async ({ title, organizationId }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/chat/conversations', {
        title: title || 'New Conversation',
        organizationId: organizationId || null
      });
      return response.data.conversation;
    } catch (error) {
      console.error('Failed to create conversation:', error);
      toast.error('Failed to create conversation');
      return rejectWithValue(error.response?.data?.message || 'Failed to create conversation');
    }
  }
);

export const selectConversation = createAsyncThunk(
  'chat/selectConversation',
  async (conversationId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/chat/conversations/${conversationId}/messages`);
      return {
        conversationId,
        messages: response.data.messages
      };
    } catch (error) {
      console.error('Failed to load conversation:', error);
      toast.error('Failed to load conversation');
      return rejectWithValue(error.response?.data?.message || 'Failed to load conversation');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ content, conversationId }, { rejectWithValue, getState }) => {
    try {
      // Add user message to UI immediately
      const tempMessage = {
        id: `temp-${Date.now()}`,
        conversation_id: conversationId,
        content,
        message_type: 'user',
        created_at: new Date().toISOString(),
        user_id: null
      };

      // Send message to backend
      const response = await axios.post(`/api/chat/conversations/${conversationId}/messages`, {
        content,
        messageType: 'user'
      });

      const sentMessage = response.data.message;

      // Request AI response
      try {
        const aiResponse = await axios.post(`/api/chat/conversations/${conversationId}/ai-response`);
        return {
          userMessage: sentMessage,
          aiMessage: aiResponse.data.message
        };
      } catch (aiError) {
        // Return user message even if AI response fails
        return {
          userMessage: sentMessage,
          aiMessage: null
        };
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      const message = error.response?.data?.message || 'Failed to send message';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    conversations: [],
    selectedConversation: null,
    messages: [],
    loading: false,
    sendingMessage: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearConversation: (state) => {
      state.selectedConversation = null;
      state.messages = [];
    },
    addTempMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    removeTempMessage: (state, action) => {
      state.messages = state.messages.filter(msg => msg.id !== action.payload);
    },
    updateConversationTitle: (state, action) => {
      const { conversationId, title } = action.payload;
      const conversation = state.conversations.find(c => c.id === conversationId);
      if (conversation) {
        conversation.title = title;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Load conversations
      .addCase(loadConversations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadConversations.fulfilled, (state, action) => {
        state.loading = false;
        state.conversations = action.payload;
        state.error = null;
      })
      .addCase(loadConversations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create conversation
      .addCase(createConversation.fulfilled, (state, action) => {
        state.conversations.unshift(action.payload);
        state.selectedConversation = action.payload;
        state.messages = [];
      })
      // Select conversation
      .addCase(selectConversation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(selectConversation.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedConversation = state.conversations.find(c => c.id === action.payload.conversationId);
        state.messages = action.payload.messages;
        state.error = null;
      })
      .addCase(selectConversation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Send message
      .addCase(sendMessage.pending, (state) => {
        state.sendingMessage = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sendingMessage = false;
        // Replace temp message with real user message
        state.messages = state.messages.filter(msg => !msg.id.startsWith('temp-'));
        state.messages.push(action.payload.userMessage);
        
        // Add AI message if available
        if (action.payload.aiMessage) {
          state.messages.push(action.payload.aiMessage);
        }
        state.error = null;
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sendingMessage = false;
        state.error = action.payload;
      });
  },
});

export const { 
  clearError, 
  clearConversation, 
  addTempMessage, 
  removeTempMessage, 
  updateConversationTitle 
} = chatSlice.actions;
export default chatSlice.reducer;

