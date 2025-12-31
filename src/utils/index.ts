import type { Asset, AssetMetrics } from "../types";

/**
 * 格式化金额
 */
export const formatMoney = (num: number): string => {
  return Math.round(num).toLocaleString("zh-CN");
};

/**
 * 格式化日期
 */
export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
};

/**
 * 计算两个日期之间的天数
 */
export const daysBetween = (
  start: string,
  end: Date | string = new Date()
): number => {
  const startDate = new Date(start);
  const endDate = typeof end === "string" ? new Date(end) : end;
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
};

/**
 * 计算资产指标
 * - 服役中：日均成本 = 购入价 / 使用天数（实时变化）
 * - 已卖出：使用天数 = 购入日期到卖出日期（固定）
 * - 已退役：使用天数 = 购入日期到退役日期（固定）
 */
export const calculateAssetMetrics = (asset: Asset): AssetMetrics => {
  // 计算使用天数
  let days: number;
  if (asset.status === "sold" && asset.soldDate) {
    // 已卖出：购入日期到卖出日期
    days = daysBetween(asset.purchaseDate, asset.soldDate);
  } else if (asset.status === "retired" && asset.retiredDate) {
    // 已退役：购入日期到退役日期
    days = daysBetween(asset.purchaseDate, asset.retiredDate);
  } else {
    // 服役中：购入日期到今天（实时计算）
    days = daysBetween(asset.purchaseDate);
  }

  // 日均成本 = 购入价 / 使用天数
  const dailyCost = asset.purchasePrice / days;

  // 计算进度百分比
  const progress = asset.expectedDays ? (days / asset.expectedDays) * 100 : 0;

  return {
    days,
    totalCost: 0, // 不再使用
    dailyCost,
    progress,
    currentValue: asset.purchasePrice, // 显示购入价
  };
};

/**
 * 获取今天的日期字符串
 */
export const getTodayString = (): string => {
  return new Date().toISOString().split("T")[0];
};

/**
 * 生成唯一ID
 */
export const generateId = (): number => {
  return Date.now();
};
