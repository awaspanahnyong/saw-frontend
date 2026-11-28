import { apiClient } from './axios';
import { ApiResponse, DailyRecord, InventoryResponse, InventoryQueryParams } from '@/types/api';
import { isMockEnabled } from '@/utils/mockState';
import { mockInventoryRecords } from './mockData';

export async function getInventory(params?: InventoryQueryParams): Promise<InventoryResponse> {
  if (isMockEnabled()) {
    let records = [...mockInventoryRecords.records];
    if (params?.status) {
      records = records.filter((r) => r.status === params.status);
    }
    if (params?.productCode) {
      records = records.filter((r) => r.product?.code.toLowerCase().includes(params.productCode!.toLowerCase()));
    }
    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const startIndex = (page - 1) * limit;
    const paged = records.slice(startIndex, startIndex + limit);

    return Promise.resolve({
      records: paged,
      pagination: {
        total: records.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(records.length / limit)),
      },
    });
  }

  const response = await apiClient.get<ApiResponse<InventoryResponse>>('/inventory', {
    params,
  });
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memuat catatan persediaan');
  }
  return response.data.data;
}

export async function getInventoryById(id: string): Promise<DailyRecord> {
  if (isMockEnabled()) {
    const rec = mockInventoryRecords.records.find((r) => r.id === id);
    if (!rec) throw new Error('Data persediaan tidak ditemukan');
    return Promise.resolve(rec);
  }

  const response = await apiClient.get<ApiResponse<DailyRecord>>(`/inventory/${id}`);
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memuat detail persediaan');
  }
  return response.data.data;
}
