import { useState, useMemo, useCallback } from "react";
import { BottomSheet } from "../BottomSheet";

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  placeholder?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "选择日期",
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"calendar" | "year">("calendar");

  // 解析当前值，默认今天
  const currentDate = useMemo(() => {
    if (value) {
      const [year, month, day] = value.split("-").map(Number);
      return { year, month, day };
    }
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
    };
  }, [value]);

  const [selectedYear, setSelectedYear] = useState(currentDate.year);
  const [selectedMonth, setSelectedMonth] = useState(currentDate.month);
  const [selectedDay, setSelectedDay] = useState(currentDate.day);

  // 获取某月的天数
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  // 获取某月第一天是星期几 (0-6，周一为0)
  const getFirstDayOfMonth = (year: number, month: number) => {
    const day = new Date(year, month - 1, 1).getDay();
    return day === 0 ? 6 : day - 1; // 转换：周日(0)→6，周一(1)→0，以此类推
  };

  // 生成日历网格
  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
    const firstDay = getFirstDayOfMonth(selectedYear, selectedMonth);
    const days: (number | null)[] = [];

    // 添加空白填充
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // 添加日期
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  }, [selectedYear, selectedMonth]);

  // 年份列表（从今年往前30年）
  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const result: number[] = [];
    for (let y = currentYear; y >= currentYear - 30; y--) {
      result.push(y);
    }
    return result;
  }, []);

  // 格式化显示日期
  const displayValue = useMemo(() => {
    if (!value) return "";
    const [year, month, day] = value.split("-");
    return `${year}年${month}月${day}日`;
  }, [value]);

  // 打开时重置状态
  const handleOpen = useCallback(() => {
    setSelectedYear(currentDate.year);
    setSelectedMonth(currentDate.month);
    setSelectedDay(currentDate.day);
    setViewMode("calendar");
    setIsOpen(true);
  }, [currentDate]);

  // 确认选择
  const handleConfirm = useCallback(() => {
    const dateStr = `${selectedYear}-${String(selectedMonth).padStart(
      2,
      "0"
    )}-${String(selectedDay).padStart(2, "0")}`;
    onChange(dateStr);
    setIsOpen(false);
  }, [selectedYear, selectedMonth, selectedDay, onChange]);

  // 切换月份
  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  // 选择今天
  const handleSelectToday = () => {
    const today = new Date();
    setSelectedYear(today.getFullYear());
    setSelectedMonth(today.getMonth() + 1);
    setSelectedDay(today.getDate());
  };

  // 判断是否是今天
  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      selectedMonth === today.getMonth() + 1 &&
      selectedYear === today.getFullYear()
    );
  };

  const weekDays = ["一", "二", "三", "四", "五", "六", "日"];

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white"
      >
        {displayValue || <span className="text-gray-400">{placeholder}</span>}
      </button>

      <BottomSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="选择日期"
      >
        <div className="px-4 pb-6">
          {viewMode === "calendar" ? (
            <>
              {/* 月份导航 */}
              <div className="flex items-center justify-between py-3">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("year")}
                  className="text-lg font-semibold hover:bg-gray-100 px-4 py-1 rounded-lg transition-colors"
                >
                  {selectedYear}年 {selectedMonth}月
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>

              {/* 星期标题 */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="text-center text-sm text-gray-500 py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* 日期网格 */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, index) => (
                  <div key={index} className="aspect-square">
                    {day !== null && (
                      <button
                        type="button"
                        onClick={() => setSelectedDay(day)}
                        className={`w-full h-full flex items-center justify-center rounded-full text-sm transition-colors
                          ${
                            day === selectedDay
                              ? "bg-primary text-white"
                              : isToday(day)
                              ? "bg-primary/10 text-primary font-semibold"
                              : "hover:bg-gray-100"
                          }
                        `}
                      >
                        {day}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            /* 年份选择 */
            <div className="py-2 max-h-[300px] overflow-y-auto">
              <div className="grid grid-cols-3 gap-2">
                {years.map((year) => (
                  <button
                    key={year}
                    type="button"
                    onClick={() => {
                      setSelectedYear(year);
                      setViewMode("calendar");
                    }}
                    className={`py-3 rounded-xl text-center transition-colors
                      ${
                        year === selectedYear
                          ? "bg-primary text-white"
                          : "hover:bg-gray-100"
                      }
                    `}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 底部操作区 */}
          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={handleSelectToday}
              className="px-4 py-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
            >
              今天
            </button>
            <div className="flex-1" />
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="px-6 py-2 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              确定
            </button>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
