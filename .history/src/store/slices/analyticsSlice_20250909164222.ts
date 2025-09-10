import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { analyticsAPI } from '../../services/api';

export interface DashboardData {
  organizational_analytics?: any;
  participation_metrics?: any;
  recent_surveys?: any[];
  system_health?: any;
  individual_analytics?: any;
  pending_surveys?: any[];
  recent_activity?: any[];
  participation_rate?: number;
}

export interface SurveyAnalytics {
  survey_id: number;
  survey_title: string;
  total_participants: number;
  completion_rate: number;
  average_response_time: number;
  responses_by_relationship: Record<string, number>;
  competency_scores: Record<string, any>;
  trend_data: any[];
}

export interface IndividualAnalytics {
  user_id: number;
  user_name: string;
  total_surveys: number;
  average_scores: Record<string, number>;
  competency_trends: Record<string, any>;
  strengths: string[];
  development_areas: string[];
  peer_comparison: Record<string, any>;
}

export interface OrganizationalAnalytics {
  total_employees: number;
  total_surveys: number;
  overall_completion_rate: number;
  department_performance: Record<string, any>;
  competency_gaps: Record<string, any>;
  engagement_metrics: Record<string, any>;
  trend_analysis: Record<string, any>;
}

export interface Report {
  id: number;
  title: string;
  report_type: string;
  survey: number;
  reviewee?: number;
  department: string;
  status: string;
  created_at: string;
  completed_at?: string;
  pdf_file?: string;
  excel_file?: string;
}

export interface AnalyticsState {
  dashboardData: DashboardData | null;
  surveyAnalytics: SurveyAnalytics | null;
  individualAnalytics: IndividualAnalytics | null;
  organizationalAnalytics: OrganizationalAnalytics | null;
  reports: Report[];
  currentReport: Report | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AnalyticsState = {
  dashboardData: null,
  surveyAnalytics: null,
  individualAnalytics: null,
  organizationalAnalytics: null,
  reports: [],
  currentReport: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const getDashboardData = createAsyncThunk(
  'analytics/getDashboardData',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getDashboardData();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch dashboard data');
    }
  }
);

export const getSurveyAnalytics = createAsyncThunk(
  'analytics/getSurveyAnalytics',
  async (surveyId: number, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getSurveyAnalytics(surveyId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch survey analytics');
    }
  }
);

export const getIndividualAnalytics = createAsyncThunk(
  'analytics/getIndividualAnalytics',
  async (userId: number, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getIndividualAnalytics(userId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch individual analytics');
    }
  }
);

export const getOrganizationalAnalytics = createAsyncThunk(
  'analytics/getOrganizationalAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getOrganizationalAnalytics();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch organizational analytics');
    }
  }
);

export const getCompetencyRadarData = createAsyncThunk(
  'analytics/getCompetencyRadarData',
  async ({ userId, surveyId }: { userId: number; surveyId: number }, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getCompetencyRadarData(userId, surveyId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch radar data');
    }
  }
);

export const getTrendAnalysis = createAsyncThunk(
  'analytics/getTrendAnalysis',
  async (userId: number, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getTrendAnalysis(userId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch trend analysis');
    }
  }
);

export const getHeatmapData = createAsyncThunk(
  'analytics/getHeatmapData',
  async (surveyId: number, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getHeatmapData(surveyId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch heatmap data');
    }
  }
);

export const getParticipationMetrics = createAsyncThunk(
  'analytics/getParticipationMetrics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getParticipationMetrics();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch participation metrics');
    }
  }
);

export const generateReport = createAsyncThunk(
  'analytics/generateReport',
  async (reportData: any, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.generateReport(reportData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to generate report');
    }
  }
);

export const getReports = createAsyncThunk(
  'analytics/getReports',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getReports();
      return response.results || response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch reports');
    }
  }
);

export const getReport = createAsyncThunk(
  'analytics/getReport',
  async (reportId: number, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getReport(reportId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch report');
    }
  }
);

export const exportData = createAsyncThunk(
  'analytics/exportData',
  async (exportData: any, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.exportData(exportData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to export data');
    }
  }
);

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentReport: (state, action: PayloadAction<Report | null>) => {
      state.currentReport = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Dashboard Data
      .addCase(getDashboardData.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getDashboardData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dashboardData = action.payload;
      })
      .addCase(getDashboardData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Get Survey Analytics
      .addCase(getSurveyAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getSurveyAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.surveyAnalytics = action.payload;
      })
      .addCase(getSurveyAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Get Individual Analytics
      .addCase(getIndividualAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getIndividualAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.individualAnalytics = action.payload;
      })
      .addCase(getIndividualAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Get Organizational Analytics
      .addCase(getOrganizationalAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getOrganizationalAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.organizationalAnalytics = action.payload;
      })
      .addCase(getOrganizationalAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Get Reports
      .addCase(getReports.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getReports.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reports = action.payload;
      })
      .addCase(getReports.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Get Report
      .addCase(getReport.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getReport.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentReport = action.payload;
      })
      .addCase(getReport.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Generate Report
      .addCase(generateReport.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(generateReport.fulfilled, (state, action) => {
        state.isLoading = false;
        // Report generation is async, so we might want to poll for status
      })
      .addCase(generateReport.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setCurrentReport } = analyticsSlice.actions;

// Export async thunks
export { getDashboardData, getSurveyAnalytics, getIndividualAnalytics, getOrganizationalAnalytics, getCompetencyRadarData, getTrendAnalysis, getHeatmapData, getParticipationMetrics, generateReport, getReports, getReport, exportData };

export default analyticsSlice.reducer;
