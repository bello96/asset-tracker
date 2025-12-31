import type { AssetStatus } from "../types";

// 状态配置
export const STATUS_CONFIG: Record<
  AssetStatus,
  { name: string; color: string; dot: string }
> = {
  active: {
    name: "服役中",
    color: "bg-green-100 text-green-700",
    dot: "bg-green-500",
  },
  retired: {
    name: "已退役",
    color: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  },
  sold: {
    name: "已卖出",
    color: "bg-blue-100 text-blue-700",
    dot: "bg-blue-500",
  },
};

// 筛选选项
export const FILTER_OPTIONS: { key: AssetStatus | "all"; name: string }[] = [
  { key: "all", name: "全部" },
  { key: "active", name: "服役中" },
  { key: "retired", name: "已退役" },
  { key: "sold", name: "已卖出" },
];
