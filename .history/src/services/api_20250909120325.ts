import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
            refresh: refreshToken,
          });

          const { access } = response.data;
          localStorage.setItem('access_token', access);
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${access}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login/', credentials).then((res: AxiosResponse) => res.data),
  
  register: (userData: any) =>
    api.post('/auth/register/', userData).then((res: AxiosResponse) => res.data),
  
  getCurrentUser: () =>
    api.get('/auth/profile/').then((res: AxiosResponse) => res.data),
  
  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh/', { refresh: refreshToken }).then((res: AxiosResponse) => res.data),
  
  logout: () =>
    api.post('/auth/logout/').then((res: AxiosResponse) => res.data),
  
  changePassword: (passwordData: any) =>
    api.post('/auth/password/change/', passwordData).then((res: AxiosResponse) => res.data),
  
  resetPassword: (email: string) =>
    api.post('/auth/password/reset/', { email }).then((res: AxiosResponse) => res.data),
};

// Users API
export const usersAPI = {
  getUsers: (params?: any) =>
    api.get('/users/list/', { params }).then((res: AxiosResponse) => res.data),
  
  getUser: (id: number) =>
    api.get(`/users/${id}/`).then((res: AxiosResponse) => res.data),
  
  updateUser: (id: number, userData: any) =>
    api.patch(`/users/${id}/`, userData).then((res: AxiosResponse) => res.data),
  
  deleteUser: (id: number) =>
    api.delete(`/users/${id}/`).then((res: AxiosResponse) => res.data),
  
  getDepartments: () =>
    api.get('/users/departments/').then((res: AxiosResponse) => res.data),
  
  createDepartment: (departmentData: any) =>
    api.post('/users/departments/', departmentData).then((res: AxiosResponse) => res.data),
  
  inviteUser: (invitationData: any) =>
    api.post('/users/invitations/create/', invitationData).then((res: AxiosResponse) => res.data),
  
  getUserStats: () =>
    api.get('/users/stats/').then((res: AxiosResponse) => res.data),
};

// Surveys API
export const surveysAPI = {
  getSurveys: (params?: any) =>
    api.get('/surveys/', { params }).then((res: AxiosResponse) => res.data),
  
  getSurvey: (id: number) =>
    api.get(`/surveys/${id}/`).then((res: AxiosResponse) => res.data),
  
  createSurvey: (surveyData: any) =>
    api.post('/surveys/', surveyData).then((res: AxiosResponse) => res.data),
  
  updateSurvey: (id: number, surveyData: any) =>
    api.patch(`/surveys/${id}/`, surveyData).then((res: AxiosResponse) => res.data),
  
  deleteSurvey: (id: number) =>
    api.delete(`/surveys/${id}/`).then((res: AxiosResponse) => res.data),
  
  getSurveyQuestions: (surveyId: number) =>
    api.get(`/surveys/${surveyId}/questions/`).then((res: AxiosResponse) => res.data),
  
  createQuestion: (surveyId: number, questionData: any) =>
    api.post(`/surveys/${surveyId}/questions/`, questionData).then((res: AxiosResponse) => res.data),
  
  updateQuestion: (surveyId: number, questionId: number, questionData: any) =>
    api.patch(`/surveys/${surveyId}/questions/${questionId}/`, questionData).then((res: AxiosResponse) => res.data),
  
  deleteQuestion: (surveyId: number, questionId: number) =>
    api.delete(`/surveys/${surveyId}/questions/${questionId}/`).then((res: AxiosResponse) => res.data),
  
  getSurveyAssignments: (surveyId: number) =>
    api.get(`/surveys/${surveyId}/assignments/`).then((res: AxiosResponse) => res.data),
  
  createBulkAssignments: (surveyId: number, assignmentData: any) =>
    api.post(`/surveys/${surveyId}/assignments/bulk/`, assignmentData).then((res: AxiosResponse) => res.data),
  
  getMySurveys: () =>
    api.get('/surveys/my-surveys/').then((res: AxiosResponse) => res.data),
  
  getSurveyStats: (surveyId: number) =>
    api.get(`/surveys/${surveyId}/stats/`).then((res: AxiosResponse) => res.data),
  
  getSurveyTemplates: () =>
    api.get('/surveys/templates/').then((res: AxiosResponse) => res.data),
  
  createSurveyFromTemplate: (templateId: number, surveyData: any) =>
    api.post(`/surveys/templates/${templateId}/create-survey/`, surveyData).then((res: AxiosResponse) => res.data),
  
  getQuestionLibrary: () =>
    api.get('/surveys/question-library/').then((res: AxiosResponse) => res.data),
};

// Responses API
export const responsesAPI = {
  getResponses: (assignmentId: number) =>
    api.get(`/surveys/assignments/${assignmentId}/responses/`).then((res: AxiosResponse) => res.data),
  
  createResponse: (assignmentId: number, responseData: any) =>
    api.post(`/surveys/assignments/${assignmentId}/responses/`, responseData).then((res: AxiosResponse) => res.data),
  
  updateResponse: (assignmentId: number, responseId: number, responseData: any) =>
    api.patch(`/surveys/assignments/${assignmentId}/responses/${responseId}/`, responseData).then((res: AxiosResponse) => res.data),
  
  completeAssignment: (assignmentId: number) =>
    api.post(`/surveys/assignments/${assignmentId}/complete/`).then((res: AxiosResponse) => res.data),
  
  sendReminder: (assignmentId: number) =>
    api.post(`/surveys/assignments/${assignmentId}/remind/`).then((res: AxiosResponse) => res.data),
};

// Analytics API
export const analyticsAPI = {
  getSurveyAnalytics: (surveyId: number) =>
    api.get(`/analytics/surveys/${surveyId}/`).then((res: AxiosResponse) => res.data),
  
  getIndividualAnalytics: (userId: number) =>
    api.get(`/analytics/users/${userId}/`).then((res: AxiosResponse) => res.data),
  
  getOrganizationalAnalytics: () =>
    api.get('/analytics/organizational/').then((res: AxiosResponse) => res.data),
  
  getDashboardData: () =>
    api.get('/analytics/dashboard/').then((res: AxiosResponse) => res.data),
  
  getCompetencyRadarData: (userId: number, surveyId: number) =>
    api.get(`/analytics/users/${userId}/radar/${surveyId}/`).then((res: AxiosResponse) => res.data),
  
  getTrendAnalysis: (userId: number) =>
    api.get(`/analytics/users/${userId}/trends/`).then((res: AxiosResponse) => res.data),
  
  getHeatmapData: (surveyId: number) =>
    api.get(`/analytics/surveys/${surveyId}/heatmap/`).then((res: AxiosResponse) => res.data),
  
  getParticipationMetrics: () =>
    api.get('/analytics/participation/').then((res: AxiosResponse) => res.data),
  
  generateReport: (reportData: any) =>
    api.post('/analytics/reports/generate/', reportData).then((res: AxiosResponse) => res.data),
  
  getReports: () =>
    api.get('/analytics/reports/').then((res: AxiosResponse) => res.data),
  
  getReport: (reportId: number) =>
    api.get(`/analytics/reports/${reportId}/`).then((res: AxiosResponse) => res.data),
  
  exportData: (exportData: any) =>
    api.post('/analytics/export/', exportData, { responseType: 'blob' }).then((res: AxiosResponse) => res.data),
};

// Notifications API
export const notificationsAPI = {
  getNotifications: (params?: any) =>
    api.get('/notifications/', { params }).then((res: AxiosResponse) => res.data),
  
  getNotification: (id: number) =>
    api.get(`/notifications/${id}/`).then((res: AxiosResponse) => res.data),
  
  markAsRead: (id: number) =>
    api.patch(`/notifications/${id}/`, { is_read: true }).then((res: AxiosResponse) => res.data),
  
  markAllAsRead: () =>
    api.post('/notifications/mark-all-read/').then((res: AxiosResponse) => res.data),
  
  getNotificationPreferences: () =>
    api.get('/notifications/preferences/').then((res: AxiosResponse) => res.data),
  
  updateNotificationPreferences: (preferences: any) =>
    api.patch('/notifications/preferences/', preferences).then((res: AxiosResponse) => res.data),
};

export default api;
