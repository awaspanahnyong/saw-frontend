// --- Standard API Response ---
export interface ApiErrorDetail {
  field?: string;
  column?: string;
  row?: number;
  message: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: ApiErrorDetail[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// --- Dashboard ---
export interface DashboardOverview {
  totalProducts: number;
  totalSalesRecords: number;
  totalAman: number;
  totalRestock: number;
  restockRatePercent: number;
}

export interface DashboardSalesSummary {
  totalSold: number;
  estimatedTotalRevenue: number;
  averageSoldPerRecord: number;
}

export interface DashboardCategoryStat {
  category: string;
  productCount: number;
  totalSold: number;
  estimatedRevenue: number;
  amanCount: number;
  restockCount: number;
}

export interface DashboardData {
  overview: DashboardOverview;
  salesSummary: DashboardSalesSummary;
  categoryStats: DashboardCategoryStat[];
}

// --- Product ---
export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  price: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    dailyRecords: number;
  };
}

export interface ProductsResponse {
  products: Product[];
  pagination: Pagination;
}

export interface CreateProductDto {
  code: string;
  name: string;
  category: string;
  price: number;
}

export interface UpdateProductDto {
  name: string;
  category: string;
  price: number;
}

// --- Inventory ---
export type StockStatus = 'AMAN' | 'RESTOCK';

export interface DailyRecord {
  id: string;
  date: string;
  sold: number;
  openingStock: number;
  closingStock: number;
  status: StockStatus;
  productId: string;
  importBatchId?: string;
  createdAt: string;
  product?: {
    id?: string;
    code: string;
    name: string;
    category: string;
    price: number;
  };
  importBatch?: {
    id: string;
    filename: string;
    importedAt: string;
  };
}

export interface InventoryResponse {
  records: DailyRecord[];
  pagination: Pagination;
}

export interface InventoryQueryParams {
  date?: string;
  startDate?: string;
  endDate?: string;
  productCode?: string;
  status?: StockStatus;
  page?: number;
  limit?: number;
}

// --- Import ---
export interface ImportExcelResponse {
  batchId: string;
  filename: string;
  totalRows: number;
  successRows: number;
  failedRows: number;
  errors: ApiErrorDetail[];
}

export interface ImportBatch {
  id: string;
  filename: string;
  totalRows: number;
  successRows: number;
  failedRows: number;
  importedAt: string;
  _count?: {
    dailyRecords: number;
  };
  errors?: ApiErrorDetail[];
}

export interface ImportHistoryResponse {
  batches: ImportBatch[];
  pagination: Pagination;
}

// --- SAW Ranking ---
export interface SawCriteria {
  code: 'C1' | 'C2' | 'C3';
  name: string;
  type: 'Benefit' | 'Cost';
  weight: number;
}

export interface SawWeights {
  C1: number;
  C2: number;
  C3: number;
}

export interface SawMinMax {
  C1: { max: number };
  C2: { min: number };
  C3: { max: number };
}

export interface SawRankItem {
  rank: number;
  productId: string;
  code: string;
  name: string;
  category: string;
  rawCriteria: {
    C1: number; // Total sold
    C2: number; // Avg closing stock
    C3: number; // Restock frequency
  };
  normalizedCriteria: {
    C1: number;
    C2: number;
    C3: number;
  };
  score: number;
  priorityRecommendation: 'Sangat Tinggi' | 'Tinggi' | 'Sedang' | 'Rendah' | string;
}

export interface SawCalculateRequest {
  startDate?: string;
  endDate?: string;
  weights?: SawWeights;
}

export interface SawCalculateResponse {
  runId: string;
  period: {
    startDate: string;
    endDate: string;
  };
  criteria: SawCriteria[];
  weights: SawWeights;
  minMax?: SawMinMax;
  ranking: SawRankItem[];
  createdAt: string;
}

export interface SawRunSummary {
  id: string;
  startDate: string;
  endDate: string;
  weights: SawWeights;
  topRank?: {
    rank: number;
    code: string;
    name: string;
    score: number;
    priorityRecommendation: string;
  };
  totalAlternatives: number;
  createdAt: string;
}

export interface SawHistoryResponse {
  runs: SawRunSummary[];
  pagination: Pagination;
}

// --- Naive Bayes ---
export interface ConfusionMatrix {
  truePositive: number;
  trueNegative: number;
  falsePositive: number;
  falseNegative: number;
}

export interface NaiveBayesMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  confusionMatrix: ConfusionMatrix;
}

export interface NaiveBayesTrainRequest {
  trainingRatio?: number;
  randomSeed?: number;
  featureColumns?: string[];
}

export interface NaiveBayesTrainResponse {
  runId: string;
  modelType: string;
  datasetSummary: {
    totalSamples: number;
    trainingCount: number;
    testingCount: number;
    trainingRatio: number;
    randomSeed: number;
  };
  featureColumns: string[];
  metrics: NaiveBayesMetrics;
  createdAt: string;
}

export interface NaiveBayesPredictRequest {
  sold: number;
  openingStock: number;
  category: string;
  closingStock?: number;
  modelRunId?: string;
}

export interface NaiveBayesPredictResponse {
  modelRunId: string;
  input: {
    sold: number;
    openingStock: number;
    closingStock?: number;
    category: string;
  };
  prediction: {
    status: StockStatus;
    probabilities: {
      AMAN: number;
      RESTOCK: number;
    };
    logProbabilities?: {
      AMAN: number;
      RESTOCK: number;
    };
    recommendation: string;
  };
}

export interface NaiveBayesHistoryItem {
  id: string;
  modelType: string;
  datasetSummary?: {
    totalSamples: number;
    trainingCount: number;
    testingCount: number;
    trainingRatio: number;
    randomSeed: number;
  };
  metrics: NaiveBayesMetrics;
  createdAt: string;
}

export interface NaiveBayesHistoryResponse {
  runs: NaiveBayesHistoryItem[];
  pagination: Pagination;
}

// --- System Health ---
export interface HealthResponse {
  uptime: number;
  timestamp: string;
  service: string;
  status: string;
}
