import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'kova_auth_token';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = String(error.config?.url || '');
      const isAuthCall = url.includes('/auth/login') || url.includes('/auth/register');
      if (!isAuthCall) {
        window.dispatchEvent(new CustomEvent('kova:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

