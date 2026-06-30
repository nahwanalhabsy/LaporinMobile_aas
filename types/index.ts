export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  profile?: string;
}

export interface Laporan {
  id: number;
  title: string;
  description: string;
  lokasi: string;
  image?: string;
  status: string;
  admin_note?: string;
  created_at: string;
  user_id: number;
  username?: string;
  nama_kategori?: string;
  jumlah_komentar?: number;
}

export interface Kategori {
  id: number;
  nama_kategori: string;
}

export interface Komentar {
  id: number;
  laporan_id: number;
  user_id: number;
  content: string;
  username?: string;
  created_at: string;
}

export interface ApiResponse<T = any> {
  ok: boolean;
  message: string;
  data?: T;
  token?: string;
}