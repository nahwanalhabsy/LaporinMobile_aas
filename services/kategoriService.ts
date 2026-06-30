import api from './api';
import { ApiResponse, Kategori } from '../types';

const kategoriService = {
  getAll: () => api.get<ApiResponse<Kategori[]>>('/kategori'),
};

export default kategoriService;