export const setCookie = (name, value, maxAgeSeconds = 7 * 24 * 60 * 60) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${maxAgeSeconds}; path=/; samesite=lax`;
};

export const getCookie = (name) => {
  const match = document.cookie.match(new RegExp('(^|;)\\s*' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
};

export const deleteCookie = (name) => {
  document.cookie = `${name}=; max-age=0; path=/; samesite=lax`;
};

export const getJsonCookie = (name) => {
  const value = getCookie(name);
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (error) {
    return null;
  }
};

export const persistAuth = ({ accessToken, refreshToken, expiresAt, user }) => {
  setCookie('access_token', accessToken);
  setCookie('refresh_token', refreshToken);
  setCookie('expires_at', String(expiresAt));
  setCookie('auth_user', JSON.stringify(user));
};

export const clearAuthCookies = () => {
  deleteCookie('access_token');
  deleteCookie('refresh_token');
  deleteCookie('expires_at');
  deleteCookie('auth_user');
};
