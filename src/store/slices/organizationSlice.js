import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Async thunks
export const loadOrganizations = createAsyncThunk(
  'organizations/loadOrganizations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/organizations');
      return response.data.organizations;
    } catch (error) {
      console.error('Failed to load organizations:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to load organizations');
    }
  }
);

export const loadOrganizationDetails = createAsyncThunk(
  'organizations/loadOrganizationDetails',
  async (organizationId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/organizations/${organizationId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to load organization details:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to load organization details');
    }
  }
);

export const createOrganization = createAsyncThunk(
  'organizations/createOrganization',
  async (organizationData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/organizations', organizationData);
      toast.success('Organization created successfully');
      return response.data.organization;
    } catch (error) {
      console.error('Failed to create organization:', error);
      const message = error.response?.data?.message || 'Failed to create organization';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const updateOrganization = createAsyncThunk(
  'organizations/updateOrganization',
  async ({ organizationId, ...updateData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/organizations/${organizationId}`, updateData);
      toast.success('Organization updated successfully');
      return response.data.organization;
    } catch (error) {
      console.error('Failed to update organization:', error);
      const message = error.response?.data?.message || 'Failed to update organization';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const inviteUser = createAsyncThunk(
  'organizations/inviteUser',
  async ({ organizationId, email, role = 'member' }, { rejectWithValue }) => {
    try {
      await axios.post(`/api/organizations/${organizationId}/invite`, { email, role });
      toast.success('User invited successfully');
      return { organizationId, email, role };
    } catch (error) {
      console.error('Failed to invite user:', error);
      const message = error.response?.data?.message || 'Failed to invite user';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const removeMember = createAsyncThunk(
  'organizations/removeMember',
  async ({ organizationId, userId }, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/organizations/${organizationId}/members/${userId}`);
      toast.success('Member removed successfully');
      return { organizationId, userId };
    } catch (error) {
      console.error('Failed to remove member:', error);
      const message = error.response?.data?.message || 'Failed to remove member';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const updateMemberRole = createAsyncThunk(
  'organizations/updateMemberRole',
  async ({ organizationId, userId, role }, { rejectWithValue }) => {
    try {
      await axios.put(`/api/organizations/${organizationId}/members/${userId}/role`, { role });
      toast.success('Member role updated successfully');
      return { organizationId, userId, role };
    } catch (error) {
      console.error('Failed to update member role:', error);
      const message = error.response?.data?.message || 'Failed to update member role';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const organizationSlice = createSlice({
  name: 'organizations',
  initialState: {
    organizations: [],
    currentOrganization: null,
    members: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentOrganization: (state, action) => {
      state.currentOrganization = action.payload;
    },
    clearCurrentOrganization: (state) => {
      state.currentOrganization = null;
      state.members = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Load organizations
      .addCase(loadOrganizations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadOrganizations.fulfilled, (state, action) => {
        state.loading = false;
        state.organizations = action.payload;
        state.error = null;
      })
      .addCase(loadOrganizations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Load organization details
      .addCase(loadOrganizationDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadOrganizationDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrganization = action.payload.organization;
        state.members = action.payload.members;
        state.error = null;
      })
      .addCase(loadOrganizationDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create organization
      .addCase(createOrganization.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrganization.fulfilled, (state, action) => {
        state.loading = false;
        state.organizations.unshift(action.payload);
        state.error = null;
      })
      .addCase(createOrganization.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update organization
      .addCase(updateOrganization.fulfilled, (state, action) => {
        const updatedOrg = action.payload;
        const index = state.organizations.findIndex(org => org.id === updatedOrg.id);
        if (index !== -1) {
          state.organizations[index] = updatedOrg;
        }
        if (state.currentOrganization?.id === updatedOrg.id) {
          state.currentOrganization = updatedOrg;
        }
      })
      // Invite user
      .addCase(inviteUser.fulfilled, (state, action) => {
        // Reload organization details to get updated members list
        // This could be optimized by updating the local state directly
      })
      // Remove member
      .addCase(removeMember.fulfilled, (state, action) => {
        const { userId } = action.payload;
        state.members = state.members.filter(member => member.id !== userId);
      })
      // Update member role
      .addCase(updateMemberRole.fulfilled, (state, action) => {
        const { userId, role } = action.payload;
        const member = state.members.find(m => m.id === userId);
        if (member) {
          member.role = role;
        }
      });
  },
});

export const { clearError, setCurrentOrganization, clearCurrentOrganization } = organizationSlice.actions;
export default organizationSlice.reducer;

