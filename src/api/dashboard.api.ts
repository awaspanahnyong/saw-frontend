import { apiClient } from './axios';
import { ApiResponse, DashboardData } from '@/types/api';
import { isMockEnabled } from '@/utils/mockState';
import { mockDashboardData } from './mockData';

export async function getDashboard(): Promise<DashboardData> {
  if (isMockEnabled()) {
    return Promise.resolve(mockDashboardData);
  }
  const response = await apiClient.get<ApiResponse<DashboardData>>('/dashboard');
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memuat ringkasan dashboard');
  }
  return response.data.data;
}
