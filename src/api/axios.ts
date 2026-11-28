import axios, { AxiosError } from 'axios';
import { ApiResponse } from '@/types/api';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

export class ApiError extends Error {
  statusCode?: number;
  errors?: Array<{ field?: string; message: string; row?: number; column?: string }>;

  constructor(message: string, statusCode?: number, errors?: Array<{ field?: string; message: string; row?: number; column?: string }>) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

apiClient.interceptors.response.use(
  (response) => {
    // If backend returns standard ApiResponse, unpack if needed or return response
    return response;
  },
  (error: AxiosError<ApiResponse>) => {
    let message = 'Terjadi kesalahan pada server. Pastikan backend aktif.';
    let errors = undefined;

    if (error.response?.data) {
      const data = error.response.data;
      message = data.message || message;
      errors = data.errors;
    } else if (error.code === 'ECONNABORTED') {
      message = 'Waktu permintaan habis (timeout). Silakan coba lagi.';
    } else if (error.message === 'Network Error') {
      message = `Gagal terhubung ke backend server (${BASE_URL}). Pastikan server Express aktif di port 3000.`;
    }

    return Promise.reject(new ApiError(message, error.response?.status, errors));
  }
);
