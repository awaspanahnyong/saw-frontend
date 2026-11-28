import { apiClient } from './axios';
import {
  ApiResponse,
  NaiveBayesTrainRequest,
  NaiveBayesTrainResponse,
  NaiveBayesPredictRequest,
  NaiveBayesPredictResponse,
  NaiveBayesHistoryResponse,
} from '@/types/api';
import { isMockEnabled } from '@/utils/mockState';
import {
  mockNaiveBayesTrainResult,
  mockNaiveBayesPredictResult,
  mockNaiveBayesHistory,
} from './mockData';

let localNbHistory = [...mockNaiveBayesHistory.runs];

export async function trainNaiveBayes(
  payload?: NaiveBayesTrainRequest
): Promise<NaiveBayesTrainResponse> {
  if (isMockEnabled()) {
    const runId = `cm3nb_${Date.now()}`;
    const result: NaiveBayesTrainResponse = {
      ...mockNaiveBayesTrainResult,
      runId,
      datasetSummary: {
        totalSamples: 320,
        trainingCount: Math.round(320 * (payload?.trainingRatio || 0.8)),
        testingCount: 320 - Math.round(320 * (payload?.trainingRatio || 0.8)),
        trainingRatio: payload?.trainingRatio || 0.8,
        randomSeed: payload?.randomSeed || 42,
      },
      featureColumns: payload?.featureColumns || ["sold", "openingStock", "category"],
      createdAt: new Date().toISOString(),
    };
    localNbHistory.unshift({
      id: runId,
      modelType: result.modelType,
      datasetSummary: result.datasetSummary,
      metrics: result.metrics,
      createdAt: result.createdAt,
    });
    return Promise.resolve(result);
  }

  const response = await apiClient.post<ApiResponse<NaiveBayesTrainResponse>>(
    '/naive-bayes/train',
    payload || {}
  );
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal melatih model Naive Bayes');
  }
  return response.data.data;
}

export async function predictNaiveBayes(
  payload: NaiveBayesPredictRequest
): Promise<NaiveBayesPredictResponse> {
  if (isMockEnabled()) {
    const isRestock = payload.sold >= payload.openingStock * 0.6;
    const amanProb = isRestock ? 0.08 : 0.92;
    const restockProb = isRestock ? 0.92 : 0.08;

    return Promise.resolve({
      modelRunId: payload.modelRunId || 'cm3nb505',
      input: {
        sold: payload.sold,
        openingStock: payload.openingStock,
        closingStock: payload.closingStock ?? (payload.openingStock - payload.sold),
        category: payload.category,
      },
      prediction: {
        status: isRestock ? 'RESTOCK' : 'AMAN',
        probabilities: {
          AMAN: amanProb,
          RESTOCK: restockProb,
        },
        recommendation: isRestock
          ? 'Stok berada dalam kondisi rawan atau menipis. Segera jadwalkan restock!'
          : 'Stok barang mencukupi untuk kebutuhan penjualan saat ini.',
      },
    });
  }

  const response = await apiClient.post<ApiResponse<NaiveBayesPredictResponse>>(
    '/naive-bayes/predict',
    payload
  );
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal melakukan prediksi Naive Bayes');
  }
  return response.data.data;
}

export async function getNaiveBayesHistory(params?: {
  page?: number;
  limit?: number;
}): Promise<NaiveBayesHistoryResponse> {
  if (isMockEnabled()) {
    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const startIndex = (page - 1) * limit;
    const paged = localNbHistory.slice(startIndex, startIndex + limit);

    return Promise.resolve({
      runs: paged,
      pagination: {
        total: localNbHistory.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(localNbHistory.length / limit)),
      },
    });
  }

  const response = await apiClient.get<ApiResponse<NaiveBayesHistoryResponse>>(
    '/naive-bayes/history',
    { params }
  );
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memuat riwayat Naive Bayes');
  }
  return response.data.data;
}

export async function getNaiveBayesResultById(id: string): Promise<NaiveBayesTrainResponse> {
  if (isMockEnabled()) {
    return Promise.resolve({
      ...mockNaiveBayesTrainResult,
      runId: id,
    });
  }

  const response = await apiClient.get<ApiResponse<NaiveBayesTrainResponse>>(
    `/naive-bayes/results/${id}`
  );
  if (!response.data.data) {
    throw new Error(response.data.message || 'Gagal memuat detail hasil Naive Bayes');
  }
  return response.data.data;
}
