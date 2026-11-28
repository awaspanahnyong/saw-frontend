import { apiClient } from './axios';
import {
  ApiResponse,
  SawCalculateRequest,
  SawCalculateResponse,
  SawHistoryResponse,
} from '@/types/api';
import { isMockEnabled } from '@/utils/mockState';
import { mockSawResult, mockSawHistory } from './mockData';

let localSawHistory = [...mockSawHistory.runs];

export async function calculateSaw(payload: SawCalculateRequest): Promise<SawCalculateResponse> {
  if (isMockEnabled()) {
    const weights = payload.weights || { C1: 0.35, C2: 0.4, C3: 0.25 };
    const runId = `cm3saw_${Date.now()}`;
    const result: SawCalculateResponse = {
      ...mockSawResult,
      runId,
      period: {
        startDate: payload.startDate || '2026-10-01',
        endDate: payload.endDate || '2026-10-31',
      },
      weights,
      createdAt: new Date().toISOString(),
    };
    localSawHistory.unshift({
      id: runId,
      startDate: result.period.startDate,
      endDate: result.period.endDate,
      weights: result.weights,
      topRank: result.ranking[0],
      totalAlternatives: result.ranking.length,
      createdAt: result.createdAt,
    });
    return Promise.resolve(result);
  }

  const response = await apiClient.post<ApiResponse<SawCalculateResponse>>('/saw/calculate', payload);
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal mengeksekusi perhitungan SAW');
  }
  return response.data.data;
}

export async function getSawHistory(params?: {
  page?: number;
  limit?: number;
}): Promise<SawHistoryResponse> {
  if (isMockEnabled()) {
    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const startIndex = (page - 1) * limit;
    const paged = localSawHistory.slice(startIndex, startIndex + limit);

    return Promise.resolve({
      runs: paged,
      pagination: {
        total: localSawHistory.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(localSawHistory.length / limit)),
      },
    });
  }

  const response = await apiClient.get<ApiResponse<SawHistoryResponse>>('/saw/history', {
    params,
  });
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memuat riwayat SAW');
  }
  return response.data.data;
}

export async function getSawResultById(id: string): Promise<SawCalculateResponse> {
  if (isMockEnabled()) {
    return Promise.resolve({
      ...mockSawResult,
      runId: id,
    });
  }

  const response = await apiClient.get<ApiResponse<SawCalculateResponse>>(`/saw/results/${id}`);
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memuat hasil perhitungan SAW');
  }
  return response.data.data;
}
