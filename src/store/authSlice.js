import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { refreshToken as refreshTokenApi } from '../api/auth';
import { getCookie, getJsonCookie, clearAuthCookies, persistAuth } from '../utils/authCookies';
import { syncSdkTokens } from '../services/sdk';

const token = getCookie('access_token');
const refreshToken = getCookie('refresh_token');
const expiresAt = Number(getCookie('expires_at')) || null;
// Seed the full token store so the SDK's refresh-token flow works after a page reload
syncSdkTokens(token, refreshToken, expiresAt);
const user = getJsonCookie('auth_user');
const hasValidAccess = token && expiresAt > Date.now();
const isAuthenticated = Boolean(hasValidAccess || refreshToken);

const initialState = {
  user,
  token,
  refreshToken,
  expiresAt,
  isAuthenticated,
};

export const refreshAccessToken = createAsyncThunk(
  'auth/refreshAccessToken',
  async (_, { getState, rejectWithValue }) => {
    const refreshTokenValue = getState().auth.refreshToken;
    if (!refreshTokenValue) {
      return rejectWithValue('No refresh token available');
    }

    const response = await refreshTokenApi(refreshTokenValue);
    if (!response.success) {
      return rejectWithValue(response.error?.message || 'Refresh failed');
    }

    const currentUser = getState().auth.user;
    const authData = {
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken,
      expiresAt: response.data.expiresAt,
      user: response.data.user || currentUser,
    };

    persistAuth(authData);
    return authData;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.expiresAt = action.payload.expiresAt;
      state.isAuthenticated = true;
      syncSdkTokens(action.payload.accessToken, action.payload.refreshToken, action.payload.expiresAt);
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.expiresAt = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.token = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.expiresAt = action.payload.expiresAt;
        state.user = action.payload.user || state.user;
        state.isAuthenticated = true;
        syncSdkTokens(action.payload.accessToken, action.payload.refreshToken, action.payload.expiresAt);
      })
      .addCase(refreshAccessToken.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.refreshToken = null;
        state.expiresAt = null;
        state.isAuthenticated = false;
        clearAuthCookies();
      });
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export const performLogout = createAsyncThunk('auth/performLogout', async (_, { dispatch }) => {
  clearAuthCookies();
  dispatch(logout());
});
export default authSlice.reducer;