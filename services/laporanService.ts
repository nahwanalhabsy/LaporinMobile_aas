import api from './api';
import { ApiResponse, Laporan } from '../types';

const laporanService = {
  getAll: () => api.get<ApiResponse<Laporan[]>>('/laporan'),
  getMyLaporan: () => api.get<ApiResponse<Laporan[]>>('/laporan/my'),
  getById: (id: number) => api.get<ApiResponse<Laporan>>(`/laporan/${id}`),
  create: (formData: FormData) => 
    api.post('/laporan', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  updateStatus: (id: number, status: string) => 
    api.patch(`/laporan/${id}/status`, { status }),
   delete: (id: number) => api.delete(`/laporan/${id}`),
};

export default laporanService;