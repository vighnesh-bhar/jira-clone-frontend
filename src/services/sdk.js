import { MultiTenantSDK } from '@myorg/sdk';
import { setCookie } from '../utils/authCookies';

export const sdk = new MultiTenantSDK({
  baseUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
  authToken: '',
});

// When the SDK silently refreshes via its 401 interceptor, persist the new
// tokens to cookies so a subsequent page reload doesn't get a stale refresh token.
sdk.auth.on((event) => {
  if (event.type === 'token_refreshed') {
    const accessToken = sdk.auth.getAccessToken();
    const refreshToken = sdk.auth.getRefreshToken();
    if (accessToken && refreshToken) {
      let expiresAt = Date.now() + 15 * 60 * 1000;
      try {
        const seg = accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const { exp } = JSON.parse(atob(seg));
        if (exp) expiresAt = exp * 1000;
      } catch {}
      setCookie('access_token', accessToken);
      setCookie('refresh_token', refreshToken);
      setCookie('expires_at', String(expiresAt));
    }
  }
});

/** Sync an access token into the SDK's HTTP client after login or token refresh. */
export const syncSdkToken = (token) => {
  if (token) sdk.httpClient.setAuthToken(token);
};

/**
 * Seed the SDK's TokenManager with the full token store.
 * Must be called on page load and after every refresh so the SDK can
 * use its own refresh-token flow (both the App.jsx timer path and the
 * automatic 401-retry interceptor in HttpClient depend on this).
 */
export const syncSdkTokens = (accessToken, refreshToken, expiresAt) => {
  if (accessToken) {
    sdk.httpClient.tokenManager.setTokens({
      accessToken,
      refreshToken: refreshToken ?? '',
      expiresAt: expiresAt ?? Infinity,
    });
  }
};
