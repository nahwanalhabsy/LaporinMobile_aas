import api from './api';
import { User } from '../types';

// Tipe response login dari backend
interface LoginResponse {
  ok: boolean;
  message: string;
  token: string;
  data: User;
}

const authService = {
  login: (email: string, password: string) => 
    api.post<LoginResponse>('/auth/login', { email, password }),
  getProfile: () => api.get('/me'),
};

export default authService;