import { useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import type {
  Asset,
  AssetStats,
  AssetStatus,
  CreateAssetRequest,
  UpdateAssetRequest,
} from "../types";
import { assetApi } from "../api";
import {
  AssetContext,
  defaultStats,
  type AssetContextType,
} from "./AssetContextDefinition";

export function AssetProvider({ children }: { children: ReactNode }) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [stats, setStats] = useState<AssetStats>(defaultStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<AssetStatus | "all">("all");
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  // 刷新资产列表和统计
  const refreshAssets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [assetList, assetStats] = await Promise.all([
        assetApi.getList(),
        assetApi.getStats(),
      ]);
      setAssets(assetList);
      setStats(assetStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, []);

  // 初始化加载
  useEffect(() => {
    refreshAssets();
  }, [refreshAssets]);

  // 创建资产
  const createAsset = useCallback(
    async (data: CreateAssetRequest) => {
      const newAsset = await assetApi.create(data);
      await refreshAssets();
      return newAsset;
    },
    [refreshAssets]
  );

  // 更新资产
  const updateAsset = useCallback(
    async (data: UpdateAssetRequest) => {
      const updated = await assetApi.update(data);
      await refreshAssets();
      // 如果更新的是当前选中的资产，同步更新
      if (selectedAsset?.id === data.id) {
        setSelectedAsset(updated);
      }
      return updated;
    },
    [refreshAssets, selectedAsset]
  );

  // 删除资产
  const deleteAsset = useCallback(
    async (id: number) => {
      await assetApi.delete(id);
      await refreshAssets();
      if (selectedAsset?.id === id) {
        setSelectedAsset(null);
      }
    },
    [refreshAssets, selectedAsset]
  );

  // 卖出资产
  const sellAsset = useCallback(
    async (id: number, soldPrice: number, soldDate: string) => {
      const updated = await assetApi.sell(id, soldPrice, soldDate);
      await refreshAssets();
      if (selectedAsset?.id === id) {
        setSelectedAsset(updated);
      }
      return updated;
    },
    [refreshAssets, selectedAsset]
  );

  // 退役资产
  const retireAsset = useCallback(
    async (id: number) => {
      const updated = await assetApi.retire(id);
      await refreshAssets();
      if (selectedAsset?.id === id) {
        setSelectedAsset(updated);
      }
      return updated;
    },
    [refreshAssets, selectedAsset]
  );

  const value: AssetContextType = {
    assets,
    stats,
    loading,
    error,
    filter,
    selectedAsset,
    setFilter,
    setSelectedAsset,
    refreshAssets,
    createAsset,
    updateAsset,
    deleteAsset,
    sellAsset,
    retireAsset,
  };

  return (
    <AssetContext.Provider value={value}>{children}</AssetContext.Provider>
  );
}
