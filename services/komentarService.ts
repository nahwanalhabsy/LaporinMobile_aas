import api from './api';
import { ApiResponse, Komentar } from '../types';

const komentarService = {
  getByLaporan: (laporanId: number) => 
    api.get<ApiResponse<Komentar[]>>(`/komentar/laporan/${laporanId}`),
  create: (laporanId: number, content: string) => 
    api.post(`/komentar/laporan/${laporanId}`, { content }),
  delete: (id: number) => api.delete(`/komentar/${id}`),
};

export default komentarService;