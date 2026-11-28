import { apiClient } from './axios';
import { ApiResponse, ImportBatch, ImportExcelResponse, ImportHistoryResponse } from '@/types/api';
import { isMockEnabled } from '@/utils/mockState';
import { mockImportHistory } from './mockData';

let localImportBatches = [...mockImportHistory.batches];

export async function uploadExcel(
  file: File,
  onProgress?: (percent: number) => void
): Promise<ImportExcelResponse> {
  if (isMockEnabled()) {
    // Simulate upload delay
    if (onProgress) {
      onProgress(30);
      await new Promise((r) => setTimeout(r, 200));
      onProgress(70);
      await new Promise((r) => setTimeout(r, 200));
      onProgress(100);
    }
    const newBatch: ImportBatch = {
      id: `cm3batch_${Date.now()}`,
      filename: file.name,
      totalRows: 320,
      successRows: 320,
      failedRows: 0,
      importedAt: new Date().toISOString(),
      _count: { dailyRecords: 320 },
    };
    localImportBatches.unshift(newBatch);

    return Promise.resolve({
      batchId: newBatch.id,
      filename: file.name,
      totalRows: 320,
      successRows: 320,
      failedRows: 0,
      errors: [],
    });
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post<ApiResponse<ImportExcelResponse>>('/import/excel', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onProgress) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });

  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memproses file Excel');
  }
  return response.data.data;
}

export async function getImportHistory(params?: {
  page?: number;
  limit?: number;
}): Promise<ImportHistoryResponse> {
  if (isMockEnabled()) {
    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const startIndex = (page - 1) * limit;
    const paged = localImportBatches.slice(startIndex, startIndex + limit);

    return Promise.resolve({
      batches: paged,
      pagination: {
        total: localImportBatches.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(localImportBatches.length / limit)),
      },
    });
  }

  const response = await apiClient.get<ApiResponse<ImportHistoryResponse>>('/import/history', {
    params,
  });
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memuat riwayat import');
  }
  return response.data.data;
}

export async function getImportHistoryById(id: string): Promise<ImportBatch> {
  if (isMockEnabled()) {
    const batch = localImportBatches.find((b) => b.id === id);
    if (!batch) throw new Error('Data riwayat import tidak ditemukan');
    return Promise.resolve(batch);
  }

  const response = await apiClient.get<ApiResponse<ImportBatch>>(`/import/history/${id}`);
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memuat detail riwayat import');
  }
  return response.data.data;
}
