import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';

import { useAppDispatch, useAppSelector } from './store/hooks';
import { checkAuthStatus } from './store/slices/authSlice';
import Layout from './components/Layout/Layout';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import Surveys from './pages/Surveys/Surveys';
import SurveyBuilder from './pages/Surveys/SurveyBuilder';
import SurveyDetail from './pages/Surveys/SurveyDetail';
import MySurveys from './pages/Surveys/MySurveys';
import SurveyResponse from './pages/Surveys/SurveyResponse';
import Analytics from './pages/Analytics/Analytics';
import Reports from './pages/Analytics/Reports';
import Users from './pages/Users/Users';
import UserDetail from './pages/Users/UserDetail';
import PendingUsers from './pages/Admin/PendingUsers';
import Profile from './pages/Profile/Profile';
import Settings from './pages/Settings/Settings';
import NotFound from './pages/NotFound/NotFound';
import LoadingSpinner from './components/Common/LoadingSpinner';
import TeamManagement from './pages/Team/TeamManagement';
import MyReviews from './pages/Reviews/MyReviews';
import MyDevelopment from './pages/Development/MyDevelopment';

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(checkAuthStatus());
  }, [dispatch]);

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <LoadingSpinner />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Survey Routes */}
        <Route path="/surveys" element={<Surveys />} />
        <Route path="/create-survey" element={<SurveyBuilder />} />
        <Route path="/surveys/:id" element={<SurveyDetail />} />
        <Route path="/surveys/:id/edit" element={<SurveyBuilder />} />
        <Route path="/my-surveys" element={<MySurveys />} />
        <Route path="/survey/:assignmentId" element={<SurveyResponse />} />
        
        {/* Review and Development Routes */}
        <Route path="/my-reviews" element={<MyReviews />} />
        <Route path="/my-development" element={<MyDevelopment />} />
        
        {/* Team Management Routes */}
        {(user?.role === 'manager' || user?.role === 'hr_manager' || user?.role === 'admin') && (
          <Route path="/team" element={<TeamManagement />} />
        )}
        
        {/* Analytics Routes */}
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/reports/:id" element={<Reports />} />
        
        {/* User Management Routes */}
        {user?.role === 'admin' || user?.role === 'hr_manager' ? (
          <>
            <Route path="/users" element={<Users />} />
            <Route path="/users/:id" element={<UserDetail />} />
            <Route path="/admin/pending-users" element={<PendingUsers />} />
          </>
        ) : null}
        
        {/* Profile and Settings */}
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        
        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
};

export default App;
