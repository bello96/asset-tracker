import type { Asset } from "../../types";
import { STATUS_CONFIG } from "../../constants";
import { formatMoney, formatDate, calculateAssetMetrics } from "../../utils";
import { BottomSheet } from "../../components/BottomSheet";

interface AssetDetailProps {
  isOpen: boolean;
  asset: Asset | null;
  onClose: () => void;
  onSell: () => void;
  onRetire: () => void;
}

export function AssetDetail({
  isOpen,
  asset,
  onClose,
  onSell,
  onRetire,
}: AssetDetailProps) {
  if (!asset) return null;

  const status = STATUS_CONFIG[asset.status];
  const metrics = calculateAssetMetrics(asset);

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="资产详情">
      <div className="p-4 pb-8">
        {/* 资产信息卡片 */}
        <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl p-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-2xl text-white shadow-lg">
              📦
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-800">{asset.name}</h2>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}
                >
                  {status.name}
                </span>
                {asset.tags?.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 核心数据 */}
          <div
            className={`grid ${
              asset.status === "sold" ? "grid-cols-2" : "grid-cols-1"
            } gap-3 mt-5`}
          >
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <p className="text-gray-500 text-sm">购入价格</p>
              <p className="text-xl font-bold text-gray-800 mt-1">
                ¥{formatMoney(asset.purchasePrice)}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {formatDate(asset.purchaseDate)}
              </p>
            </div>
            {asset.status === "sold" && (
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-gray-500 text-sm">卖出价格</p>
                <p className="text-xl font-bold text-gray-800 mt-1">
                  ¥{formatMoney(asset.soldPrice || 0)}
                </p>
                {asset.soldDate && (
                  <p className="text-xs text-gray-400 mt-1">
                    {formatDate(asset.soldDate)}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 日耗计算 */}
        <div className="mt-4 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">
                {asset.status === "active" ? "已使用" : "共使用"}
              </p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {metrics.days}{" "}
                <span className="text-sm font-normal text-gray-500">天</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-500 text-sm">日均成本</p>
              <p className="text-2xl font-bold mt-1 text-primary">
                ¥{metrics.dailyCost.toFixed(2)}
                <span className="text-sm font-normal text-gray-500">/天</span>
              </p>
            </div>
          </div>
          {asset.expectedDays && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>目标 {asset.expectedDays} 天</span>
                <span
                  className={`font-medium ${
                    metrics.progress >= 100 ? "text-green-500" : "text-primary"
                  }`}
                >
                  {metrics.progress.toFixed(1)}%
                  {metrics.progress >= 100 && " ✓"}
                </span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    metrics.progress >= 100
                      ? "bg-green-500"
                      : "bg-gradient-to-r from-primary to-secondary"
                  }`}
                  style={{ width: `${Math.min(100, metrics.progress)}%` }}
                />
              </div>
              {metrics.progress >= 100 && (
                <p className="text-green-600 text-sm mt-2">
                  🎉 已超出目标 {metrics.days - asset.expectedDays}{" "}
                  天，物超所值！
                </p>
              )}
            </div>
          )}
        </div>

        {/* 卖出成本信息 */}
        {asset.status === "sold" && asset.soldPrice !== undefined && (
          <div className="mt-4 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm">实际成本</p>
            <p className="text-3xl font-bold mt-2 text-gray-800">
              ¥{formatMoney(asset.purchasePrice - asset.soldPrice)}
            </p>
            <p className="text-gray-400 text-sm mt-2">
              实际日均成本 ¥
              {((asset.purchasePrice - asset.soldPrice) / metrics.days).toFixed(
                2
              )}
              /天
            </p>
          </div>
        )}

        {/* 备注 */}
        {asset.notes && (
          <div className="mt-4 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm">备注</p>
            <p className="text-gray-700 mt-2">{asset.notes}</p>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="mt-6 space-y-3">
          {asset.status === "active" && (
            <>
              <button
                onClick={onSell}
                className="w-full py-3.5 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-semibold shadow-lg shadow-primary/30"
              >
                记录卖出
              </button>
              <button
                onClick={onRetire}
                className="w-full py-3.5 bg-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
              >
                标记退役
              </button>
            </>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
