// 资产状态
export type AssetStatus = "active" | "retired" | "sold";

// 资产数据
export interface Asset {
  id: number;
  name: string;
  tags?: string[];
  purchasePrice: number;
  purchaseDate: string;
  expectedDays?: number;
  status: AssetStatus;
  soldPrice?: number;
  soldDate?: string;
  retiredDate?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

// 创建资产请求
export interface CreateAssetRequest {
  name: string;
  tags?: string[];
  purchasePrice: number;
  purchaseDate: string;
  expectedDays?: number;
  notes?: string;
}

// 更新资产请求
export interface UpdateAssetRequest extends Partial<CreateAssetRequest> {
  id: number;
  status?: AssetStatus;
  soldPrice?: number;
  soldDate?: string;
  retiredDate?: string;
}

// 资产指标计算结果
export interface AssetMetrics {
  days: number;
  totalCost: number;
  dailyCost: number;
  progress: number;
  currentValue: number;
}

// 统计数据
export interface AssetStats {
  totalValue: number;
  totalCost: number;
  totalProfit: number;
  activeCount: number;
  soldCount: number;
  retiredCount: number;
}

// API 响应类型
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 分页请求
export interface PageRequest {
  page: number;
  pageSize: number;
  status?: AssetStatus;
  tags?: string[];
}

// 分页响应
export interface PageResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
