import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunks
export const loadNotifications = createAsyncThunk(
  'notifications/loadNotifications',
  async ({ page = 1, limit = 20, unreadOnly = false } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        unreadOnly: unreadOnly.toString()
      });
      
      const response = await axios.get(`/api/notifications?${params}`);
      return response.data.notifications;
    } catch (error) {
      console.error('Failed to load notifications:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to load notifications');
    }
  }
);

export const loadUnreadCount = createAsyncThunk(
  'notifications/loadUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/notifications/unread-count');
      return response.data.count;
    } catch (error) {
      console.error('Failed to load unread count:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to load unread count');
    }
  }
);

export const markAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (notificationId, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/notifications/${notificationId}/read`);
      return response.data.notification;
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to mark notification as read');
    }
  }
);

export const markAllAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async (_, { rejectWithValue }) => {
    try {
      await axios.put('/api/notifications/mark-all-read');
      return true;
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to mark all notifications as read');
    }
  }
);

export const deleteNotification = createAsyncThunk(
  'notifications/deleteNotification',
  async (notificationId, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/notifications/${notificationId}`);
      return notificationId;
    } catch (error) {
      console.error('Failed to delete notification:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to delete notification');
    }
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    notifications: [],
    unreadCount: 0,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.is_read) {
        state.unreadCount += 1;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Load notifications
      .addCase(loadNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload;
        state.error = null;
      })
      .addCase(loadNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Load unread count
      .addCase(loadUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      })
      // Mark as read
      .addCase(markAsRead.fulfilled, (state, action) => {
        const notification = action.payload;
        const index = state.notifications.findIndex(n => n.id === notification.id);
        if (index !== -1) {
          state.notifications[index] = notification;
        }
        
        // Update unread count if notification was previously unread
        if (!state.notifications[index]?.is_read && notification.is_read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      // Mark all as read
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.notifications = state.notifications.map(notif => ({
          ...notif,
          is_read: true
        }));
        state.unreadCount = 0;
      })
      // Delete notification
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const notificationId = action.payload;
        const notification = state.notifications.find(n => n.id === notificationId);
        
        state.notifications = state.notifications.filter(n => n.id !== notificationId);
        
        // Update unread count if notification was unread
        if (notification && !notification.is_read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      });
  },
});

export const { clearError, addNotification } = notificationSlice.actions;
export default notificationSlice.reducer;

