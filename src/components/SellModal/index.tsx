import { useState } from "react";
import type { FormEvent } from "react";
import type { Asset } from "../../types";
import {
  formatMoney,
  calculateAssetMetrics,
  getTodayString,
} from "../../utils";
import { BottomSheet } from "../BottomSheet";
import { DatePicker } from "../DatePicker";

interface SellModalProps {
  asset: Asset;
  onClose: () => void;
  onSell: (id: number, soldPrice: number, soldDate: string) => void;
}

export function SellModal({ asset, onClose, onSell }: SellModalProps) {
  const [soldPrice, setSoldPrice] = useState("");
  const [soldDate, setSoldDate] = useState(getTodayString());

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!soldPrice) {
      alert("请输入卖出价格");
      return;
    }
    onSell(asset.id, parseFloat(soldPrice), soldDate);
  };

  const previewMetrics = soldPrice
    ? calculateAssetMetrics({
        ...asset,
        status: "sold",
        soldPrice: parseFloat(soldPrice),
        soldDate,
      })
    : null;

  return (
    <BottomSheet isOpen={true} onClose={onClose} title="记录卖出">
      <form onSubmit={handleSubmit} className="p-4 space-y-5">
        <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-xl p-4">
          <p className="text-gray-500 text-sm">正在卖出</p>
          <p className="text-lg font-bold text-gray-800 mt-1">{asset.name}</p>
          <p className="text-gray-500 text-sm mt-2">
            购入价格：¥{formatMoney(asset.purchasePrice)}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            卖出价格 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              ¥
            </span>
            <input
              type="number"
              step="0.01"
              value={soldPrice}
              onChange={(e) => setSoldPrice(e.target.value)}
              className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white"
              placeholder="0.00"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            卖出日期
          </label>
          <DatePicker
            value={soldDate}
            onChange={(date) => setSoldDate(date)}
            placeholder="选择卖出日期"
          />
        </div>

        {previewMetrics && (
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-gray-600 text-sm font-medium">卖出后复盘</p>
            <div className="flex justify-between items-center mt-3">
              <div className="text-center">
                <p className="text-gray-500 text-xs">持有天数</p>
                <p className="font-bold text-gray-800 mt-1">
                  {previewMetrics.days} 天
                </p>
              </div>
              <div className="text-center">
                <p className="text-gray-500 text-xs">日均成本</p>
                <p
                  className={`font-bold mt-1 ${
                    previewMetrics.dailyCost > 0
                      ? "text-red-500"
                      : "text-green-500"
                  }`}
                >
                  ¥{Math.abs(previewMetrics.dailyCost).toFixed(2)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-gray-500 text-xs">总盈亏</p>
                <p
                  className={`font-bold mt-1 ${
                    previewMetrics.totalCost > 0
                      ? "text-red-500"
                      : "text-green-500"
                  }`}
                >
                  {previewMetrics.totalCost > 0 ? "-" : "+"}¥
                  {formatMoney(Math.abs(previewMetrics.totalCost))}
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="w-full py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-semibold shadow-lg shadow-primary/30"
        >
          确认卖出
        </button>
      </form>
    </BottomSheet>
  );
}
