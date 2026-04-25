/**
 * localStorage 数据存储管理
 * 所有数据仅保存在本地，不上传到任何服务器
 */

import type { ParsedData } from './excelParser';

const STORAGE_KEY = 'study_review_data';

/** 获取所有复盘记录 */
export function getAllRecords(): ParsedData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ParsedData[];
  } catch {
    return [];
  }
}

/** 保存一条复盘记录 */
export function saveRecord(record: ParsedData): void {
  const records = getAllRecords();
  // 检查是否已存在同ID记录
  const idx = records.findIndex(r => r.id === record.id);
  if (idx >= 0) {
    records[idx] = record;
  } else {
    records.unshift(record); // 新记录放最前面
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

/** 删除一条复盘记录 */
export function deleteRecord(id: string): void {
  const records = getAllRecords().filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

/** 更新一条复盘记录 */
export function updateRecord(id: string, updater: (record: ParsedData) => ParsedData): void {
  const records = getAllRecords();
  const idx = records.findIndex(r => r.id === id);
  if (idx >= 0) {
    records[idx] = updater(records[idx]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }
}

/** 导出记录为 JSON 文件 */
export function exportRecord(record: ParsedData): void {
  const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `复盘记录_${record.fileName}_${new Date().toLocaleDateString('zh-CN')}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** 导出所有记录 */
export function exportAllRecords(): void {
  const records = getAllRecords();
  const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `全部复盘记录_${new Date().toLocaleDateString('zh-CN')}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
