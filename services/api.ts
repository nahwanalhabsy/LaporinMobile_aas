import axios from 'axios';
import { storage } from '../utils/storage';

// Ganti dengan IP komputer Anda yang benar
// Cek IP: ketik 'ipconfig' di terminal/CMD
// const API_BASE_URL = 'http://172.26.147.143:5000/api'; // Sesuaikan dengan IP Anda
const API_BASE_URL = 'http://172.26.147.143:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    const token = await storage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`); // Debug opsional
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await storage.clear();
    }
    console.error('[API Error]', error.message); // Debug opsional
    return Promise.reject(error);
  }
);

export default api;