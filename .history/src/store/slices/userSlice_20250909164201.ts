import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { usersAPI } from '../../services/api';

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: 'admin' | 'hr_manager' | 'employee' | 'reviewer';
  department: string;
  job_title: string;
  manager?: number;
  manager_name?: string;
  phone_number?: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_activity: string;
  direct_reports_count?: number;
  profile?: {
    bio: string;
    avatar: string;
    employee_id: string;
    hire_date: string;
    location: string;
    timezone: string;
    language: string;
    email_notifications: boolean;
    sms_notifications: boolean;
  };
}

export interface Department {
  id: number;
  name: string;
  description: string;
  head?: number;
  head_name?: string;
  parent_department?: number;
  parent_department_name?: string;
  employees_count: number;
  created_at: string;
}

export interface UserInvitation {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  department: string;
  invited_by: number;
  invited_by_name: string;
  is_accepted: boolean;
  is_expired: boolean;
  created_at: string;
  expires_at: string;
  accepted_at?: string;
}

export interface UserState {
  users: User[];
  departments: Department[];
  invitations: UserInvitation[];
  currentUser: User | null;
  userStats: any;
  isLoading: boolean;
  error: string | null;
}

const initialState: UserState = {
  users: [],
  departments: [],
  invitations: [],
  currentUser: null,
  userStats: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const getUsers = createAsyncThunk(
  'users/getUsers',
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getUsers(params);
      return response.results || response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch users');
    }
  }
);

export const getUser = createAsyncThunk(
  'users/getUser',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getUser(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch user');
    }
  }
);

export const updateUser = createAsyncThunk(
  'users/updateUser',
  async ({ id, data }: { id: number; data: any }, { rejectWithValue }) => {
    try {
      const response = await usersAPI.updateUser(id, data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update user');
    }
  }
);

export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (id: number, { rejectWithValue }) => {
    try {
      await usersAPI.deleteUser(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete user');
    }
  }
);

export const getDepartments = createAsyncThunk(
  'users/getDepartments',
  async (_, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getDepartments();
      return response.results || response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch departments');
    }
  }
);

export const createDepartment = createAsyncThunk(
  'users/createDepartment',
  async (departmentData: any, { rejectWithValue }) => {
    try {
      const response = await usersAPI.createDepartment(departmentData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create department');
    }
  }
);

export const inviteUser = createAsyncThunk(
  'users/inviteUser',
  async (invitationData: any, { rejectWithValue }) => {
    try {
      const response = await usersAPI.inviteUser(invitationData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to invite user');
    }
  }
);

export const getUserStats = createAsyncThunk(
  'users/getUserStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await usersAPI.getUserStats();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch user stats');
    }
  }
);

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentUser: (state, action: PayloadAction<User | null>) => {
      state.currentUser = action.payload;
    },
    updateUserInList: (state, action: PayloadAction<User>) => {
      const index = state.users.findIndex(u => u.id === action.payload.id);
      if (index !== -1) {
        state.users[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Users
      .addCase(getUsers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users = action.payload;
      })
      .addCase(getUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Get User
      .addCase(getUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentUser = action.payload;
      })
      .addCase(getUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Update User
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.users.findIndex(u => u.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
        if (state.currentUser?.id === action.payload.id) {
          state.currentUser = action.payload;
        }
      })
      
      // Delete User
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter(u => u.id !== action.payload);
        if (state.currentUser?.id === action.payload) {
          state.currentUser = null;
        }
      })
      
      // Get Departments
      .addCase(getDepartments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getDepartments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.departments = action.payload;
      })
      .addCase(getDepartments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Create Department
      .addCase(createDepartment.fulfilled, (state, action) => {
        state.departments.unshift(action.payload);
      })
      
      // Invite User
      .addCase(inviteUser.fulfilled, (state, action) => {
        state.invitations.unshift(action.payload);
      })
      
      // Get User Stats
      .addCase(getUserStats.fulfilled, (state, action) => {
        state.userStats = action.payload;
      });
  },
});

export const { clearError, setCurrentUser, updateUserInList } = userSlice.actions;

// Export async thunks
export { getUsers, getUser, updateUser, deleteUser, getDepartments, createDepartment, inviteUser, getUserStats };

export default userSlice.reducer;
