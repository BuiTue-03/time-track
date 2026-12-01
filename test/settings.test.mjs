// settings.test.mjs — Đọc tab "Cài đặt": chỉ 2 khóa mục tiêu. Các khóa ngày nghỉ (bỏ 01/12/2026) bị bỏ qua, không cảnh báo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, parseSettings } from '../src/settings.js';

const rows = [
  ['Khóa (key)', 'Tên cài đặt', 'Giá trị', 'Ghi chú'],
  ['goal_min_per_day', 'x', 240, ''], ['goal_days_per_week', 'x', 6, ''], ['rest_quota_per_month', 'x', 4, ''],
  ['rest_accrual_start', 'x', null, ''], ['money_per_rest_day', 'x', 100000, ''],
];

test('Cài đặt: đọc 2 khóa mục tiêu, mục tiêu tuần = phút/ngày × số ngày; khóa ngày nghỉ bị bỏ qua', () => {
  const r = parseSettings(rows, 'values');
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.settings, { goalMinPerDay: 240, goalDaysPerWeek: 6, goalWeekMin: 1440 });
  assert.equal(r.fromSheet, true);
});
test('Cài đặt: đổi mục tiêu trong Sheet thì app dùng giá trị mới', () => {
  const x = rows.map(r => [...r]); x[1][2] = 180; x[2][2] = 5;
  assert.equal(parseSettings(x, 'values').settings.goalWeekMin, 900);
});
test('Cài đặt: thiếu khóa hoặc giá trị sai -> dự phòng + cảnh báo', () => {
  const x = [rows[0], ['goal_min_per_day', 'x', 'bốn giờ', '']];
  const r = parseSettings(x, 'values');
  assert.deepEqual(r.settings, DEFAULT_SETTINGS);
  assert.equal(r.warnings.length, 2);
  assert.match(r.warnings[0], /goal_min_per_day.*không hợp lệ/);
  assert.match(r.warnings[1], /goal_days_per_week.*không đọc được/);
});
test('Cài đặt: không đọc được gì -> toàn bộ dự phòng, fromSheet = false', () => {
  const r = parseSettings(null, 'values');
  assert.deepEqual(r.settings, DEFAULT_SETTINGS);
  assert.equal(r.fromSheet, false);
});
