import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { surveysAPI, responsesAPI } from '../../services/api';

export interface Question {
  id: number;
  question_text: string;
  question_type: string;
  is_required: boolean;
  order_index: number;
  options: any[];
  help_text: string;
  is_competency_based: boolean;
  competency_category: string;
}

export interface Survey {
  id: number;
  title: string;
  description: string;
  survey_type: string;
  status: string;
  creator: number;
  creator_name: string;
  is_anonymous: boolean;
  start_date: string;
  end_date: string;
  completion_rate: number;
  is_active: boolean;
  questions: Question[];
  allow_peer_review: boolean;
  allow_manager_review: boolean;
  allow_self_review: boolean;
}

export interface SurveyAssignment {
  id: number;
  survey: Survey;
  reviewee: {
    id: number;
    full_name: string;
  };
  reviewer: {
    id: number;
    full_name: string;
  };
  relationship_type: string;
  status: string;
  assigned_at: string;
  started_at?: string;
  completed_at?: string;
  progress_percentage: number;
  is_expired: boolean;
}

export interface Response {
  id: number;
  question: Question;
  answer_value: any;
  answer_text: string;
  submitted_at: string;
}

export interface SurveyState {
  surveys: Survey[];
  mySurveys: SurveyAssignment[];
  assignments: SurveyAssignment[];
  currentSurvey: Survey | null;
  currentAssignment: SurveyAssignment | null;
  responses: Response[];
  isLoading: boolean;
  error: string | null;
}

const initialState: SurveyState = {
  surveys: [],
  mySurveys: [],
  assignments: [],
  currentSurvey: null,
  currentAssignment: null,
  responses: [],
  isLoading: false,
  error: null,
};

// Async thunks
export const getSurveys = createAsyncThunk(
  'surveys/getSurveys',
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await surveysAPI.getSurveys(params);
      return response.results || response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch surveys');
    }
  }
);

export const getSurvey = createAsyncThunk(
  'surveys/getSurvey',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await surveysAPI.getSurvey(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch survey');
    }
  }
);

export const createSurvey = createAsyncThunk(
  'surveys/createSurvey',
  async (surveyData: any, { rejectWithValue }) => {
    try {
      const response = await surveysAPI.createSurvey(surveyData);
      return response;
    } catch (error: any) {
      console.error('Create survey API error:', error);
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.message ||
                          error.response?.data?.error ||
                          Object.values(error.response?.data || {}).flat().join(', ') ||
                          'Failed to create survey';
      return rejectWithValue(errorMessage);
    }
  }
);

export const updateSurvey = createAsyncThunk(
  'surveys/updateSurvey',
  async ({ id, data }: { id: number; data: any }, { rejectWithValue }) => {
    try {
      const response = await surveysAPI.updateSurvey(id, data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update survey');
    }
  }
);

export const deleteSurvey = createAsyncThunk(
  'surveys/deleteSurvey',
  async (id: number, { rejectWithValue }) => {
    try {
      await surveysAPI.deleteSurvey(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete survey');
    }
  }
);

export const getMySurveys = createAsyncThunk(
  'surveys/getMySurveys',
  async (_, { rejectWithValue }) => {
    try {
      const response = await surveysAPI.getMySurveys();
      return response.results || response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch my surveys');
    }
  }
);

export const getSurveyAssignments = createAsyncThunk(
  'surveys/getSurveyAssignments',
  async (surveyId: number, { rejectWithValue }) => {
    try {
      const response = await surveysAPI.getSurveyAssignments(surveyId);
      return response.results || response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch survey assignments');
    }
  }
);

export const createBulkAssignments = createAsyncThunk(
  'surveys/createBulkAssignments',
  async ({ surveyId, data }: { surveyId: number; data: any }, { rejectWithValue }) => {
    try {
      const response = await surveysAPI.createBulkAssignments(surveyId, data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create assignments');
    }
  }
);

export const getResponses = createAsyncThunk(
  'surveys/getResponses',
  async (assignmentId: number, { rejectWithValue }) => {
    try {
      const response = await responsesAPI.getResponses(assignmentId);
      return response.results || response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch responses');
    }
  }
);

export const createResponse = createAsyncThunk(
  'surveys/createResponse',
  async ({ assignmentId, data }: { assignmentId: number; data: any }, { rejectWithValue }) => {
    try {
      const response = await responsesAPI.createResponse(assignmentId, data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create response');
    }
  }
);

export const updateResponse = createAsyncThunk(
  'surveys/updateResponse',
  async ({ assignmentId, responseId, data }: { assignmentId: number; responseId: number; data: any }, { rejectWithValue }) => {
    try {
      const response = await responsesAPI.updateResponse(assignmentId, responseId, data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update response');
    }
  }
);

export const completeAssignment = createAsyncThunk(
  'surveys/completeAssignment',
  async (assignmentId: number, { rejectWithValue }) => {
    try {
      const response = await responsesAPI.completeAssignment(assignmentId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to complete assignment');
    }
  }
);

const surveySlice = createSlice({
  name: 'surveys',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentSurvey: (state, action: PayloadAction<Survey | null>) => {
      state.currentSurvey = action.payload;
    },
    setCurrentAssignment: (state, action: PayloadAction<SurveyAssignment | null>) => {
      state.currentAssignment = action.payload;
    },
    updateResponseInState: (state, action: PayloadAction<Response>) => {
      const index = state.responses.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.responses[index] = action.payload;
      } else {
        state.responses.push(action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Surveys
      .addCase(getSurveys.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getSurveys.fulfilled, (state, action) => {
        state.isLoading = false;
        state.surveys = action.payload;
      })
      .addCase(getSurveys.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Get Survey
      .addCase(getSurvey.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getSurvey.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentSurvey = action.payload;
      })
      .addCase(getSurvey.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Create Survey
      .addCase(createSurvey.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createSurvey.fulfilled, (state, action) => {
        state.isLoading = false;
        state.surveys.unshift(action.payload);
      })
      .addCase(createSurvey.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Update Survey
      .addCase(updateSurvey.fulfilled, (state, action) => {
        const index = state.surveys.findIndex(s => s.id === action.payload.id);
        if (index !== -1) {
          state.surveys[index] = action.payload;
        }
        if (state.currentSurvey?.id === action.payload.id) {
          state.currentSurvey = action.payload;
        }
      })
      
      // Delete Survey
      .addCase(deleteSurvey.fulfilled, (state, action) => {
        state.surveys = state.surveys.filter(s => s.id !== action.payload);
        if (state.currentSurvey?.id === action.payload) {
          state.currentSurvey = null;
        }
      })
      
      // Get My Surveys
      .addCase(getMySurveys.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getMySurveys.fulfilled, (state, action) => {
        state.isLoading = false;
        state.mySurveys = action.payload;
      })
      .addCase(getMySurveys.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Get Survey Assignments
      .addCase(getSurveyAssignments.fulfilled, (state, action) => {
        state.assignments = action.payload;
      })
      
      // Create Bulk Assignments
      .addCase(createBulkAssignments.fulfilled, (state, action) => {
        // Handle successful assignment creation
      })
      
      // Get Responses
      .addCase(getResponses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getResponses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.responses = action.payload;
      })
      .addCase(getResponses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Create Response
      .addCase(createResponse.fulfilled, (state, action) => {
        const index = state.responses.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.responses[index] = action.payload;
        } else {
          state.responses.push(action.payload);
        }
      })
      
      // Update Response
      .addCase(updateResponse.fulfilled, (state, action) => {
        const index = state.responses.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.responses[index] = action.payload;
        }
      })
      
      // Complete Assignment
      .addCase(completeAssignment.fulfilled, (state) => {
        if (state.currentAssignment) {
          state.currentAssignment.status = 'completed';
          state.currentAssignment.completed_at = new Date().toISOString();
        }
      });
  },
});

export const { clearError, setCurrentSurvey, setCurrentAssignment, updateResponseInState } = surveySlice.actions;
export default surveySlice.reducer;
