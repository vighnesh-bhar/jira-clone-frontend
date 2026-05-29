import { sdk, syncSdkToken } from '../services/sdk';
import { withMockFallback, normalizeUser } from '../services/sdkHelpers';
import { mockAuthResponse } from './mockData';


const mockTokens = () => {
  const expiresAt = Date.now() + 15 * 60 * 1000;
  return {
    accessToken: `mock_access_token_${Date.now()}`,
    refreshToken: 'mock_refresh_token_12345',
    expiresAt,
  };
};

export const login = async (email, password, tenantSlug) => {
  return withMockFallback(
    async () => {
      const res = await sdk.auth.login(email, password, tenantSlug);
      syncSdkToken(res.tokens.accessToken);
      return {
        accessToken: res.tokens.accessToken,
        refreshToken: res.tokens.refreshToken,
        expiresAt: res.tokens.expiresAt,
        user: normalizeUser(res.user),
      };
    },
    () => {
      const tokens = mockTokens();
      return { ...tokens, user: mockAuthResponse.data.user };
    }
  );
};

const parseTokenExpiry = (token) => {
  try {
    const seg = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(seg));
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
};

export const refreshToken = async (_refreshTokenValue) => {
  // Throws on failure → authSlice rejected case → logout
  const newAccessToken = await sdk.auth.refreshToken();
  syncSdkToken(newAccessToken);

  // SDK rotates the refresh token internally; read back the new one it stored
  const newRefreshToken = sdk.auth.getRefreshToken();

  // Decode the real expiry from the JWT instead of hardcoding 1 hour
  const expiresAt = parseTokenExpiry(newAccessToken) ?? Date.now() + 15 * 60 * 1000;

  return {
    success: true,
    data: { accessToken: newAccessToken, refreshToken: newRefreshToken, expiresAt },
  };
};

export const register = async (email, password, organization, name) => {
  return withMockFallback(
    async () => {
      const res = await sdk.auth.register(organization, name, email, password);
      return { tenantSlug: res.tenant.slug };
    },
    () => ({ tenantSlug: 'mock-org' })
  );
};
