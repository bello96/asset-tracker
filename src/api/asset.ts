import type {
  Asset,
  CreateAssetRequest,
  UpdateAssetRequest,
  AssetStats,
  ApiResponse,
  PageRequest,
} from "../types";

// API 基础配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

// 本地存储 key
const STORAGE_KEY = "asset_tracker_data";

/**
 * 通用请求方法
 * 当后端 API 就绪后，取消注释此方法并使用
 */
async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

/**
 * 本地存储操作 - 开发阶段使用
 */
const storage = {
  get: (): Asset[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },
  set: (assets: Asset[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
  },
};

/**
 * 资产 API 服务
 *
 * 注意：当前使用 localStorage 模拟 API
 * 后续接入真实 API 时，只需修改下面方法的实现即可
 */
export const assetApi = {
  /**
   * 获取资产列表
   */
  async getList(params?: PageRequest): Promise<Asset[]> {
    // TODO: 接入真实 API
    // const res = await request<PageResponse<Asset>>('/assets', {
    //   method: 'GET',
    // });
    // return res.data.list;

    // 本地模拟
    let assets = storage.get();

    if (params?.status) {
      assets = assets.filter((a) => a.status === params.status);
    }

    if (params?.tags && params.tags.length > 0) {
      assets = assets.filter((a) =>
        params.tags!.some((tag) => a.tags?.includes(tag))
      );
    }

    return assets;
  },

  /**
   * 获取单个资产
   */
  async getById(id: number): Promise<Asset | null> {
    // TODO: 接入真实 API
    // const res = await request<Asset>(`/assets/${id}`);
    // return res.data;

    const assets = storage.get();
    return assets.find((a) => a.id === id) || null;
  },

  /**
   * 创建资产
   */
  async create(data: CreateAssetRequest): Promise<Asset> {
    // TODO: 接入真实 API
    // const res = await request<Asset>('/assets', {
    //   method: 'POST',
    //   body: JSON.stringify(data),
    // });
    // return res.data;

    const assets = storage.get();
    const newAsset: Asset = {
      ...data,
      id: Date.now(),
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    assets.push(newAsset);
    storage.set(assets);
    return newAsset;
  },

  /**
   * 更新资产
   */
  async update(data: UpdateAssetRequest): Promise<Asset> {
    // TODO: 接入真实 API
    // const res = await request<Asset>(`/assets/${data.id}`, {
    //   method: 'PUT',
    //   body: JSON.stringify(data),
    // });
    // return res.data;

    const assets = storage.get();
    const index = assets.findIndex((a) => a.id === data.id);
    if (index === -1) {
      throw new Error("Asset not found");
    }

    const updatedAsset = {
      ...assets[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    assets[index] = updatedAsset;
    storage.set(assets);
    return updatedAsset;
  },

  /**
   * 删除资产
   */
  async delete(id: number): Promise<void> {
    // TODO: 接入真实 API
    // await request(`/assets/${id}`, {
    //   method: 'DELETE',
    // });

    const assets = storage.get();
    const filtered = assets.filter((a) => a.id !== id);
    storage.set(filtered);
  },

  /**
   * 卖出资产
   */
  async sell(id: number, soldPrice: number, soldDate: string): Promise<Asset> {
    // TODO: 接入真实 API
    // const res = await request<Asset>(`/assets/${id}/sell`, {
    //   method: 'POST',
    //   body: JSON.stringify({ soldPrice, soldDate }),
    // });
    // return res.data;

    return this.update({
      id,
      status: "sold",
      soldPrice,
      soldDate,
    });
  },

  /**
   * 标记资产退役
   */
  async retire(id: number): Promise<Asset> {
    // TODO: 接入真实 API
    // const res = await request<Asset>(`/assets/${id}/retire`, {
    //   method: 'POST',
    // });
    // return res.data;

    return this.update({
      id,
      status: "retired",
      retiredDate: new Date().toISOString().split("T")[0],
    });
  },

  /**
   * 获取统计数据
   */
  async getStats(): Promise<AssetStats> {
    // TODO: 接入真实 API
    // const res = await request<AssetStats>('/assets/stats');
    // return res.data;

    const assets = storage.get();
    const activeAssets = assets.filter((a) => a.status === "active");
    const soldAssets = assets.filter((a) => a.status === "sold");

    return {
      // 总资产净值 = 使用中资产的购入价总和
      totalValue: activeAssets.reduce(
        (sum, a) => sum + (a.purchasePrice || 0),
        0
      ),
      // 总投入 = 所有资产的购入价总和
      totalCost: assets.reduce((sum, a) => sum + (a.purchasePrice || 0), 0),
      // 已变现盈亏 = 卖出价 - 购入价
      totalProfit: soldAssets.reduce(
        (sum, a) => sum + ((a.soldPrice || 0) - (a.purchasePrice || 0)),
        0
      ),
      activeCount: activeAssets.length,
      soldCount: soldAssets.length,
      retiredCount: assets.filter((a) => a.status === "retired").length,
    };
  },
};

// 导出 request 方法供其他模块使用
export { request };
