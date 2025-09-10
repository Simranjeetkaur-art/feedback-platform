import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { notificationsAPI } from '../../services/api';

export interface Notification {
  id: number;
  notification_type: string;
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  is_read: boolean;
  read_at?: string;
  is_archived: boolean;
  survey?: number;
  report?: number;
  action_url: string;
  action_text: string;
  created_at: string;
}

export interface NotificationPreference {
  email_survey_assignments: boolean;
  email_survey_reminders: boolean;
  email_report_generated: boolean;
  email_system_announcements: boolean;
  in_app_survey_assignments: boolean;
  in_app_survey_reminders: boolean;
  in_app_report_generated: boolean;
  in_app_system_announcements: boolean;
  reminder_frequency: 'immediate' | 'daily' | 'weekly' | 'never';
}

export interface NotificationState {
  notifications: Notification[];
  preferences: NotificationPreference | null;
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  notifications: [],
  preferences: null,
  unreadCount: 0,
  isLoading: false,
  error: null,
};

// Async thunks
export const getNotifications = createAsyncThunk(
  'notifications/getNotifications',
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.getNotifications(params);
      return response.results || response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch notifications');
    }
  }
);

export const markAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.markAsRead(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to mark notification as read');
    }
  }
);

export const markAllAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.markAllAsRead();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to mark all notifications as read');
    }
  }
);

export const getNotificationPreferences = createAsyncThunk(
  'notifications/getNotificationPreferences',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.getNotificationPreferences();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch notification preferences');
    }
  }
);

export const updateNotificationPreferences = createAsyncThunk(
  'notifications/updateNotificationPreferences',
  async (preferences: Partial<NotificationPreference>, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.updateNotificationPreferences(preferences);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update notification preferences');
    }
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.is_read) {
        state.unreadCount += 1;
      }
    },
    removeNotification: (state, action: PayloadAction<number>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.is_read) {
        state.unreadCount -= 1;
      }
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    updateUnreadCount: (state) => {
      state.unreadCount = state.notifications.filter(n => !n.is_read).length;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Notifications
      .addCase(getNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload;
        state.unreadCount = action.payload.filter((n: Notification) => !n.is_read).length;
      })
      .addCase(getNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Mark as Read
      .addCase(markAsRead.fulfilled, (state, action) => {
        const index = state.notifications.findIndex(n => n.id === action.payload.id);
        if (index !== -1) {
          state.notifications[index] = action.payload;
          if (!action.payload.is_read) {
            state.unreadCount -= 1;
          }
        }
      })
      
      // Mark All as Read
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.notifications = state.notifications.map(n => ({
          ...n,
          is_read: true,
          read_at: new Date().toISOString(),
        }));
        state.unreadCount = 0;
      })
      
      // Get Notification Preferences
      .addCase(getNotificationPreferences.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getNotificationPreferences.fulfilled, (state, action) => {
        state.isLoading = false;
        state.preferences = action.payload;
      })
      .addCase(getNotificationPreferences.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Update Notification Preferences
      .addCase(updateNotificationPreferences.fulfilled, (state, action) => {
        state.preferences = action.payload;
      });
  },
});

export const { clearError, addNotification, removeNotification, updateUnreadCount } = notificationSlice.actions;

// Export async thunks
export { getNotifications, markAsRead, markAllAsRead, getNotificationPreferences, updateNotificationPreferences };

export default notificationSlice.reducer;
