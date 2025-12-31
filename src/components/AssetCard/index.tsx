import { useRef, useEffect, type TouchEvent } from "react";
import type { Asset } from "../../types";
import { STATUS_CONFIG } from "../../constants";
import { formatMoney, calculateAssetMetrics } from "../../utils";

interface AssetCardProps {
  asset: Asset;
  compact?: boolean;
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  isExpanded?: boolean;
  onSwipeOpen?: () => void;
  onSwipeClose?: () => void;
}

export function AssetCard({
  asset,
  compact = false,
  onClick,
  onEdit,
  onDelete,
  isExpanded = false,
  onSwipeOpen,
  onSwipeClose,
}: AssetCardProps) {
  const status = STATUS_CONFIG[asset.status];
  const metrics = calculateAssetMetrics(asset);

  // 左滑状态
  const translateXRef = useRef(0);
  const startXRef = useRef(0);
  const isSwipingRef = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const ACTION_WIDTH = 140; // 操作按钮总宽度

  // 根据 isExpanded 控制展开/收起
  useEffect(() => {
    if (cardRef.current) {
      if (isExpanded) {
        translateXRef.current = -ACTION_WIDTH;
        cardRef.current.style.transform = `translateX(-${ACTION_WIDTH}px)`;
      } else {
        translateXRef.current = 0;
        cardRef.current.style.transform = "translateX(0)";
      }
    }
  }, [isExpanded]);

  const handleTouchStart = (e: TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
    isSwipingRef.current = false;
    if (cardRef.current) {
      cardRef.current.style.transition = "none";
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    const diff = e.touches[0].clientX - startXRef.current;
    const currentX = isExpanded ? -ACTION_WIDTH : 0;
    const newX = Math.min(0, Math.max(-ACTION_WIDTH, currentX + diff));

    if (Math.abs(diff) > 10) {
      isSwipingRef.current = true;
    }

    translateXRef.current = newX;
    if (cardRef.current) {
      cardRef.current.style.transform = `translateX(${newX}px)`;
    }
  };

  const handleTouchEnd = () => {
    if (cardRef.current) {
      cardRef.current.style.transition = "transform 0.2s ease-out";
    }

    // 根据当前位置决定展开还是收起
    const threshold = ACTION_WIDTH / 3; // 滑动超过1/3才触发

    if (isExpanded) {
      // 已展开状态：向右滑动超过阈值才收起
      if (translateXRef.current > -ACTION_WIDTH + threshold) {
        onSwipeClose?.();
        if (cardRef.current) {
          cardRef.current.style.transform = "translateX(0)";
        }
      } else {
        // 没达到阈值，恢复展开状态
        if (cardRef.current) {
          cardRef.current.style.transform = `translateX(-${ACTION_WIDTH}px)`;
        }
      }
    } else {
      // 未展开状态：向左滑动超过阈值才展开
      if (translateXRef.current < -threshold) {
        onSwipeOpen?.();
        if (cardRef.current) {
          cardRef.current.style.transform = `translateX(-${ACTION_WIDTH}px)`;
        }
      } else {
        // 没达到阈值，恢复原位
        onSwipeClose?.();
        if (cardRef.current) {
          cardRef.current.style.transform = "translateX(0)";
        }
      }
    }
  };

  const handleClick = () => {
    if (isSwipingRef.current) {
      return; // 滑动时不触发点击
    }
    if (isExpanded) {
      onSwipeClose?.(); // 点击收起
      return;
    }
    onClick?.();
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSwipeClose?.();
    onEdit?.();
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSwipeClose?.();
    onDelete?.();
  };

  if (compact) {
    return (
      <div
        onClick={onClick}
        className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer"
      >
        <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center text-lg text-white">
          📦
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-800 truncate">{asset.name}</p>
          <p className="text-xs text-gray-500">
            日均 ¥{metrics.dailyCost.toFixed(2)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-gray-800">
            ¥{formatMoney(asset.purchasePrice)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {/* 操作按钮背景 - 使用绝对定位并添加右侧圆角 */}
      <div className="absolute right-0 top-0 bottom-0 w-[140px] flex rounded-r-2xl overflow-hidden">
        <button
          onClick={handleEdit}
          className="w-[70px] bg-blue-500 text-white flex items-center justify-center font-medium"
        >
          编辑
        </button>
        <button
          onClick={handleDelete}
          className="w-[70px] bg-red-500 text-white flex items-center justify-center font-medium"
        >
          删除
        </button>
      </div>

      {/* 卡片内容 - 添加阴影遮盖操作按钮边缘 */}
      <div
        ref={cardRef}
        onClick={handleClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="bg-white rounded-2xl p-4 cursor-pointer relative z-10 shadow-[0_0_0_1px_white]"
        style={{
          transition: "transform 0.2s ease-out",
        }}
      >
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center text-xl text-white shadow-md">
            📦
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <p className="font-semibold text-gray-800 truncate">
                  {asset.name}
                </p>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs ${status.color}`}
                >
                  {status.name}
                </span>
              </div>
              <p className="font-bold text-gray-800 whitespace-nowrap ml-2">
                ¥{formatMoney(asset.purchasePrice)}
              </p>
            </div>
            {asset.tags && asset.tags.length > 0 && (
              <div className="flex gap-1 mt-1.5 flex-wrap">
                {asset.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
                {asset.tags.length > 3 && (
                  <span className="text-xs text-gray-400">
                    +{asset.tags.length - 3}
                  </span>
                )}
              </div>
            )}
            <p className="text-sm text-gray-500 mt-1.5">
              持有 {metrics.days} 天 · 日均 ¥{metrics.dailyCost.toFixed(2)}
            </p>
            {asset.expectedDays && asset.status === "active" && (
              <div className="mt-2.5 flex items-center gap-3">
                <div className="flex-1">
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all"
                      style={{ width: `${Math.min(100, metrics.progress)}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {metrics.progress.toFixed(0)}%
                  {asset.expectedDays - metrics.days > 0 && (
                    <span className="ml-5">
                      还剩
                      <span className="text-primary ml-1 mr-1 font-medium">
                        {asset.expectedDays - metrics.days}
                      </span>
                      天
                    </span>
                  )}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
