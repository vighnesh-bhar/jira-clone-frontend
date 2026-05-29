import axios from 'axios';

// Relative baseURL requires the frontend to be served from the same origin as
// the backend, or a reverse proxy that routes /api/v1 to the backend.
const client = axios.create({
  baseURL: '/api/v1',
});

client.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('token');
      // Could dispatch logout, but for now just remove token
    }
    return Promise.reject(error);
  }
);

export default client;