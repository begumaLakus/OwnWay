import axios from 'axios';

// Adres mobile-app/.env içindeki EXPO_PUBLIC_API_URL'den okunur (bkz. .env.example)
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

// Oturum belirteci yalnızca bellekte tutulur (uygulama kapanınca düşer).
let authToken = null;
let unauthorizedHandler = null;

export const setAuthToken = (token) => {
  authToken = token || null;
};

// 401 gelince çağrılacak callback (ör. kullanıcıyı login ekranına düşür)
export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
};

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Authorization başlığı elle verilmediyse bellekteki token'ı ekle
api.interceptors.request.use((config) => {
  if (authToken && !config.headers?.Authorization) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

// Giriş/kayıt isteklerindeki 401 (yanlış şifre vb.) oturum düşürmez
const AUTH_URLS = ['/auth/login', '/auth/register'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = String(error?.config?.url || '');
    const isAuthCall = AUTH_URLS.some((path) => url.includes(path));
    if (status === 401 && !isAuthCall && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export default api;
