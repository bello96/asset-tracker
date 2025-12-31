import { useMemo, useState, useEffect } from "react";
import { useAssets } from "../../context";
import { AssetCard, ConfirmModal } from "../../components";
import { FILTER_OPTIONS } from "../../constants";
import type { Asset } from "../../types";

interface AssetListProps {
  onAssetClick: (assetId: number) => void;
  onAddClick: () => void;
  onEditAsset: (asset: Asset) => void;
}

export function AssetList({
  onAssetClick,
  onAddClick,
  onEditAsset,
}: AssetListProps) {
  const { assets, filter, setFilter, loading, deleteAsset } = useAssets();
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    asset: Asset | null;
  }>({
    isOpen: false,
    asset: null,
  });
  // 当前展开的资产ID
  const [expandedAssetId, setExpandedAssetId] = useState<number | null>(null);

  const filteredAssets = useMemo(() => {
    if (filter === "all") return assets;
    return assets.filter((a) => a.status === filter);
  }, [assets, filter]);

  // 点击页面其他地方关闭展开的卡片
  useEffect(() => {
    const handleClickOutside = () => {
      if (expandedAssetId !== null) {
        setExpandedAssetId(null);
      }
    };

    // 延迟添加事件，避免立即触发
    const timer = setTimeout(() => {
      document.addEventListener("click", handleClickOutside);
    }, 0);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", handleClickOutside);
    };
  }, [expandedAssetId]);

  const handleDelete = (asset: Asset) => {
    setDeleteConfirm({ isOpen: true, asset });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.asset) {
      await deleteAsset(deleteConfirm.asset.id);
      setDeleteConfirm({ isOpen: false, asset: null });
    }
  };

  const handleSwipeOpen = (assetId: number) => {
    setExpandedAssetId(assetId);
  };

  const handleSwipeClose = () => {
    setExpandedAssetId(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-4">
      {/* 筛选标签 */}
      <div className="flex gap-2 mb-4 overflow-x-auto hide-scrollbar pb-2">
        {FILTER_OPTIONS.map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors ${
              filter === item.key
                ? "bg-primary text-white"
                : "bg-white text-gray-600 border border-gray-200"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      {/* 资产列表 */}
      {filteredAssets.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📦</div>
          <p className="text-gray-500">暂无资产</p>
          <button
            onClick={onAddClick}
            className="mt-4 px-6 py-2 bg-primary text-white rounded-full"
          >
            添加第一个资产
          </button>
        </div>
      ) : (
        <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
          {filteredAssets.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              onClick={() => onAssetClick(asset.id)}
              onEdit={() => onEditAsset(asset)}
              onDelete={() => handleDelete(asset)}
              isExpanded={expandedAssetId === asset.id}
              onSwipeOpen={() => handleSwipeOpen(asset.id)}
              onSwipeClose={handleSwipeClose}
            />
          ))}
        </div>
      )}

      {/* 删除确认弹框 */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        title="确认删除"
        message={`确定要删除「${deleteConfirm.asset?.name}」吗？此操作不可撤销。`}
        confirmText="删除"
        cancelText="取消"
        confirmColor="red"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, asset: null })}
      />
    </div>
  );
}
