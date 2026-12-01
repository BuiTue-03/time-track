// settings.js — Đọc tab "Cài đặt" của Sheet: chỉ 2 khóa mục tiêu (goal_min_per_day, goal_days_per_week).
// Hàm thuần: không gọi mạng, không đụng giao diện.
// 01/12/2026: Oriana bỏ mọi phần ngày nghỉ (hạn mức, số dư, quy đổi, Tích lũy, chuỗi). Các khóa rest_quota_per_month,
// rest_accrual_start, money_per_rest_day vẫn nằm trong Sheet nhưng app KHÔNG đọc nữa (không sửa, không xóa dữ liệu Sheet).
import { rawCell } from './core.js';

export const DEFAULT_SETTINGS = { goalMinPerDay: 240, goalDaysPerWeek: 6, goalWeekMin: 1440 };
const KEYS = { goal_min_per_day: 'goalMinPerDay', goal_days_per_week: 'goalDaysPerWeek' };
const valid = {
  goalMinPerDay: v => Number.isInteger(v) && v > 0 && v <= 1440,
  goalDaysPerWeek: v => Number.isInteger(v) && v >= 1 && v <= 7,
};

// rows: mảng 2 chiều (dòng 0 = tiêu đề); khóa ở cột A, giá trị ở cột C. Thiếu/sai -> giá trị dự phòng + cảnh báo.
// source: 'values' | 'gviz' | 'grid' (như core.parseTopics).
export function parseSettings(rows, source) {
  const settings = { ...DEFAULT_SETTINGS }, warnings = [];
  if (!Array.isArray(rows) || rows.length < 2) return { settings, warnings, fromSheet: false };
  const seen = {};
  for (const r of rows.slice(1)) {
    const key = rawCell(r?.[0], source);
    const name = typeof key === 'string' ? KEYS[key.trim()] : null;
    if (name) seen[name] = rawCell(r?.[2], source);
  }
  for (const [key, name] of Object.entries(KEYS)) {
    const v = seen[name];
    if (valid[name](v)) settings[name] = v;
    else warnings.push(`Cài đặt "${key}" ${name in seen ? `không hợp lệ (${JSON.stringify(v)})` : 'không đọc được'}: đang dùng giá trị mặc định.`);
  }
  settings.goalWeekMin = settings.goalMinPerDay * settings.goalDaysPerWeek;
  return { settings, warnings, fromSheet: true };
}
