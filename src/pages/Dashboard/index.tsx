import { useAssets } from "../../context";
import { AssetCard } from "../../components";
import { formatMoney } from "../../utils";

interface DashboardProps {
  onViewAll: () => void;
  onAssetClick: (assetId: number) => void;
}

export function Dashboard({ onViewAll, onAssetClick }: DashboardProps) {
  const { assets, stats, loading } = useAssets();
  const recentAssets = assets.slice(-5).reverse();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* 总资产卡片 */}
      <div className="bg-gradient-to-br from-primary to-secondary rounded-2xl p-6 text-white">
        <p className="text-white/80 text-sm">总资产净值</p>
        <p className="text-3xl font-bold mt-1">
          ¥{formatMoney(stats.totalValue)}
        </p>
        <div className="flex justify-between mt-4 pt-4 border-t border-white/20">
          <div>
            <p className="text-white/60 text-xs">总投入</p>
            <p className="font-semibold">¥{formatMoney(stats.totalCost)}</p>
          </div>
          <div>
            <p className="text-white/60 text-xs">已变现</p>
            <p className="font-semibold text-red-300">
              ¥{formatMoney(Math.abs(stats.totalProfit))}
            </p>
          </div>
        </div>
        <div className="flex justify-between mt-3 pt-3 border-t border-white/20">
          <div>
            <p className="text-white/60 text-xs">日均成本</p>
            <p className="font-semibold">
              ¥
              {stats.activeCount > 0
                ? (
                    assets
                      .filter((a) => a.status === "active")
                      .reduce((sum, a) => sum + a.purchasePrice, 0) /
                    Math.max(
                      1,
                      assets
                        .filter((a) => a.status === "active")
                        .reduce(
                          (sum, a) =>
                            sum +
                            Math.max(
                              1,
                              Math.ceil(
                                (new Date().getTime() -
                                  new Date(a.purchaseDate).getTime()) /
                                  (1000 * 60 * 60 * 24)
                              )
                            ),
                          0
                        ) / stats.activeCount
                    )
                  ).toFixed(2)
                : "0.00"}
            </p>
          </div>
          <div>
            <p className="text-white/60 text-xs">资产数量</p>
            <p className="font-semibold">{assets.length} 件</p>
          </div>
        </div>
      </div>

      {/* 状态统计 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <span className="text-gray-500 text-sm">服役中</span>
          </div>
          <p className="text-2xl font-bold text-gray-800 mt-2">
            {stats.activeCount}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gray-400"></span>
            <span className="text-gray-500 text-sm">已退役</span>
          </div>
          <p className="text-2xl font-bold text-gray-800 mt-2">
            {stats.retiredCount}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span className="text-gray-500 text-sm">已卖出</span>
          </div>
          <p className="text-2xl font-bold text-gray-800 mt-2">
            {stats.soldCount}
          </p>
        </div>
      </div>

      {/* 最近资产 */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-gray-800">最近添加</h3>
          <button onClick={onViewAll} className="text-primary text-sm">
            查看全部
          </button>
        </div>
        {recentAssets.length === 0 ? (
          <p className="text-gray-400 text-center py-8">
            暂无资产，点击 + 添加
          </p>
        ) : (
          <div className="space-y-3">
            {recentAssets.map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                compact
                onClick={() => onAssetClick(asset.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
