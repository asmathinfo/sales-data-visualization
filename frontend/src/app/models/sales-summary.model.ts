export interface MonthlyTotal {
  _id: string;
  total: number;
  quantity: number;
}

export interface GroupedTotal {
  _id: string;
  total: number;
  quantity?: number;
}

export interface SalesTotals {
  totalRevenue: number;
  totalQuantity: number;
  orders: number;
}

export interface SalesSummary {
  totals: SalesTotals;
  byMonth: MonthlyTotal[];
  byProduct: GroupedTotal[];
  byCategory: GroupedTotal[];
  byRegion: GroupedTotal[];
}

export interface UploadResult {
  message: string;
  batchId: string;
  rowsInserted: number;
  columns: string[];
}

export interface UploadBatch {
  _id: string;
  fileName: string;
  rowCount: number;
  columns: string[];
  createdAt: string;
}

export interface ProductInsight {
  product: string;
  totalQuantity: number;
  totalRevenue: number;
  monthsActive: number;
  avgMonthlyUnits: number;
  growthPct: number | null;
  firstMonth: string;
  lastMonth: string;
  fastMover: boolean;
  investmentScore: number;
  recommended?: boolean;
}
