import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import surveySlice from './slices/surveySlice';
import userSlice from './slices/userSlice';
import analyticsSlice from './slices/analyticsSlice';
import notificationSlice from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    surveys: surveySlice,
    users: userSlice,
    analytics: analyticsSlice,
    notifications: notificationSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
