import { useState, useEffect, startTransition } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import type { Asset, CreateAssetRequest } from "../../types";
import { getTodayString } from "../../utils";
import { BottomSheet } from "../BottomSheet";
import { DatePicker } from "../DatePicker";

interface AssetModalProps {
  isOpen: boolean;
  asset?: Asset | null;
  onClose: () => void;
  onSave: (data: CreateAssetRequest & { id?: number }) => void;
}

const getInitialForm = (asset?: Asset | null) => ({
  name: asset?.name || "",
  tags: asset?.tags || [],
  purchasePrice: asset?.purchasePrice?.toString() || "",
  purchaseDate: asset?.purchaseDate || getTodayString(),
  expectedDays: asset?.expectedDays?.toString() || "",
  notes: asset?.notes || "",
});

export function AssetModal({
  isOpen,
  asset,
  onClose,
  onSave,
}: AssetModalProps) {
  const [form, setForm] = useState(() => getInitialForm(asset));
  const [tagInput, setTagInput] = useState("");

  // 当弹框打开时，使用 startTransition 重置表单（避免级联渲染警告）
  useEffect(() => {
    if (isOpen) {
      startTransition(() => {
        setForm(getInitialForm(asset));
        setTagInput("");
      });
    }
  }, [isOpen, asset]);

  // 添加标签
  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !form.tags.includes(tag)) {
      setForm({ ...form, tags: [...form.tags, tag] });
      setTagInput("");
    }
  };

  // 按回车添加标签
  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  // 删除标签
  const handleRemoveTag = (tag: string) => {
    setForm({ ...form, tags: form.tags.filter((t) => t !== tag) });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.purchasePrice) {
      alert("请填写必要信息");
      return;
    }
    onSave({
      ...(asset?.id ? { id: asset.id } : {}),
      name: form.name,
      tags: form.tags.length > 0 ? form.tags : undefined,
      purchasePrice: parseFloat(form.purchasePrice),
      purchaseDate: form.purchaseDate,
      expectedDays: form.expectedDays ? parseInt(form.expectedDays) : undefined,
      notes: form.notes || undefined,
    });
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={asset ? "编辑资产" : "添加资产"}
    >
      <form onSubmit={handleSubmit} className="p-4 space-y-5">
        {/* 名称 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            资产名称 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white"
            placeholder="如：iPhone"
          />
        </div>

        {/* 购入价格 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            购入价格 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              ¥
            </span>
            <input
              type="number"
              step="0.01"
              value={form.purchasePrice}
              onChange={(e) =>
                setForm({ ...form, purchasePrice: e.target.value })
              }
              className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white"
              placeholder="0.00"
            />
          </div>
        </div>

        {/* 购入日期 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            购入日期
          </label>
          <DatePicker
            value={form.purchaseDate}
            onChange={(date) => setForm({ ...form, purchaseDate: date })}
            placeholder="选择购入日期"
          />
        </div>

        {/* 预期使用天数 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            预期使用天数{" "}
            <span className="text-gray-400 text-xs font-normal">（可选）</span>
          </label>
          <input
            type="number"
            value={form.expectedDays}
            onChange={(e) => setForm({ ...form, expectedDays: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white"
            placeholder="如：1000"
          />
        </div>

        {/* 标签 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            标签{" "}
            <span className="text-gray-400 text-xs font-normal">（可选）</span>
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {form.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="w-4 h-4 flex items-center justify-center hover:bg-primary/20 rounded-full"
                >
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white"
              placeholder="输入新标签"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-4 py-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors"
            >
              添加
            </button>
          </div>
          {/* 预设标签 */}
          <div className="flex flex-wrap gap-2 mt-3">
            {["数码", "家电", "衣服", "裤子", "鞋子", "玩具"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  if (!form.tags.includes(preset)) {
                    setForm({ ...form, tags: [...form.tags, preset] });
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  form.tags.includes(preset)
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* 备注 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            备注{" "}
            <span className="text-gray-400 text-xs font-normal">（可选）</span>
          </label>
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none bg-white"
            rows={3}
            placeholder="添加一些备注..."
          />
        </div>

        {/* 提交按钮 */}
        <button
          type="submit"
          className="w-full py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-semibold shadow-lg shadow-primary/30"
        >
          保存
        </button>
      </form>
    </BottomSheet>
  );
}
