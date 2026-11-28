import { apiClient } from './axios';
import { ApiResponse, HealthResponse } from '@/types/api';
import { isMockEnabled } from '@/utils/mockState';

export async function checkBackendHealth(): Promise<HealthResponse> {
  if (isMockEnabled()) {
    return {
      uptime: 999,
      timestamp: new Date().toISOString(),
      service: 'SPK Prioritas Restock Barang (Mock Adapter Active)',
      status: 'MOCK_OK',
    };
  }
  const response = await apiClient.get<ApiResponse<HealthResponse>>('/health');
  if (!response.data.data) {
    throw new Error('Respon health check tidak valid');
  }
  return response.data.data;
}
