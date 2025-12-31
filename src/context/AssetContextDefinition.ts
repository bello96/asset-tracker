import { createContext } from "react";
import type {
  Asset,
  AssetStats,
  AssetStatus,
  CreateAssetRequest,
  UpdateAssetRequest,
} from "../types";

export interface AssetContextType {
  // 状态
  assets: Asset[];
  stats: AssetStats;
  loading: boolean;
  error: string | null;
  filter: AssetStatus | "all";
  selectedAsset: Asset | null;

  // 方法
  setFilter: (filter: AssetStatus | "all") => void;
  setSelectedAsset: (asset: Asset | null) => void;
  refreshAssets: () => Promise<void>;
  createAsset: (data: CreateAssetRequest) => Promise<Asset>;
  updateAsset: (data: UpdateAssetRequest) => Promise<Asset>;
  deleteAsset: (id: number) => Promise<void>;
  sellAsset: (
    id: number,
    soldPrice: number,
    soldDate: string
  ) => Promise<Asset>;
  retireAsset: (id: number) => Promise<Asset>;
}

export const defaultStats: AssetStats = {
  totalValue: 0,
  totalCost: 0,
  totalProfit: 0,
  activeCount: 0,
  soldCount: 0,
  retiredCount: 0,
};

export const AssetContext = createContext<AssetContextType | undefined>(
  undefined
);
