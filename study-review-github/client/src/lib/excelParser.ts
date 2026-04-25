/**
 * Excel 解析工具 —— 解析 2026高考复盘本 固定格式
 * 
 * Sheet 结构：
 * - W{n}-日{d}: 每日复盘 (31行 x 6列)
 * - W{n}-周汇总: 周复盘知识点汇总 (33行 x 7列)
 * - W{n}-卡片{k}: 知识点深度整理卡片 (29行 x 8列)
 */

import * as XLSX from 'xlsx';

// ===== 数据类型定义 =====

/** 科目每日学习记录 */
export interface SubjectDaily {
  subject: string;        // 科目名称
  content: string;        // 今日重点内容
  duration: number;       // 实际时长(min)
  highlight: string;      // 亮点
  problem: string;        // 问题/遗留知识点
  note: string;           // 备注
}

/** 遗留知识点记录 */
export interface KnowledgeGap {
  id: number;
  subject: string;        // 科目
  name: string;           // 知识点名称
  coreProblem: string;    // 核心问题/错因
  mastery: number;        // 掌握度 1-5
  needReview: string;     // 是否周末重点整理
}

/** 每日复盘数据 */
export interface DailyReview {
  week: number;           // 第几周
  day: number;            // 第几天
  date: string;           // 日期文本
  totalStudyHours: string; // 总学习时长
  sleepHours: string;     // 睡眠时长
  mood: string;           // 心情/能量
  subjects: SubjectDaily[];
  totalMinutes: number;   // 合计学习时长(min)
  knowledgeGaps: KnowledgeGap[];
  priorities: string[];   // 明天前3个优先行动
  summary: string;        // 今日一句话总结
}

/** 周汇总遗留知识点 */
export interface WeeklyKnowledgeItem {
  id: number;
  subject: string;
  name: string;
  frequency: number;      // 出现次数(天)
  priority: string;       // 最高优先级
  coreProblem: string;    // 核心问题总结
  status: string;         // 处理状态
}

/** 周汇总数据 */
export interface WeeklyReview {
  week: number;
  dateRange: string;
  totalHours: string;
  avgHoursPerDay: string;
  knowledgeItems: WeeklyKnowledgeItem[];
  insight: string;        // 本周最大收获
  nextWeekFocus: string[]; // 下周重点攻克
}

/** 知识点深度整理卡片 */
export interface KnowledgeCard {
  week: number;
  cardIndex: number;
  knowledgeName: string;
  subject: string;
  date: string;
  coreDefinition: string;
  errorProne: { mistake: string; correct: string }[];
  relatedTopics: string[];
  questionSources: string;
}

/** 完整解析结果 */
export interface ParsedData {
  dailyReviews: DailyReview[];
  weeklyReviews: WeeklyReview[];
  knowledgeCards: KnowledgeCard[];
  fileName: string;
  uploadTime: string;
  id: string;
}

// ===== 六科固定列表 =====
const SUBJECTS = ['语文', '数学', '英语', '物理', '化学', '地理'];

// ===== 辅助函数 =====
function safeStr(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

function safeNum(val: unknown): number {
  if (val === null || val === undefined) return 0;
  const n = Number(val);
  return isNaN(n) ? 0 : n;
}

function extractWeekDay(sheetName: string): { week: number; day: number } | null {
  const match = sheetName.match(/W(\d+)-日(\d+)/);
  if (match) return { week: parseInt(match[1]), day: parseInt(match[2]) };
  return null;
}

function extractWeek(sheetName: string): number | null {
  const match = sheetName.match(/W(\d+)-周汇总/);
  if (match) return parseInt(match[1]);
  return null;
}

function extractCardInfo(sheetName: string): { week: number; cardIndex: number } | null {
  const match = sheetName.match(/W(\d+)-卡片(\d+)/);
  if (match) return { week: parseInt(match[1]), cardIndex: parseInt(match[2]) };
  return null;
}

// ===== 解析日复盘 =====
function parseDailySheet(ws: XLSX.WorkSheet, week: number, day: number): DailyReview {
  const data = XLSX.utils.sheet_to_json<(string | number | null)[]>(ws, { header: 1, defval: null });

  // Row 3 (index 2): 基本信息
  const row3 = data[2] || [];
  const date = safeStr(row3[0]);
  const totalStudyHours = safeStr(row3[2]);
  const sleepHours = safeStr(row3[3]);
  const mood = safeStr(row3[4]);

  // Row 7-12 (index 6-11): 6科每日总结
  const subjects: SubjectDaily[] = [];
  let totalMinutes = 0;
  for (let i = 6; i <= 11; i++) {
    const row = data[i] || [];
    const duration = safeNum(row[2]);
    totalMinutes += duration;
    subjects.push({
      subject: safeStr(row[0]) || SUBJECTS[i - 6],
      content: safeStr(row[1]),
      duration,
      highlight: safeStr(row[3]),
      problem: safeStr(row[4]),
      note: safeStr(row[5]),
    });
  }

  // Row 17-22 (index 16-21): 遗留知识点
  const knowledgeGaps: KnowledgeGap[] = [];
  for (let i = 16; i <= 21; i++) {
    const row = data[i] || [];
    if (safeStr(row[1]) || safeStr(row[2])) {
      knowledgeGaps.push({
        id: safeNum(row[0]),
        subject: safeStr(row[1]),
        name: safeStr(row[2]),
        coreProblem: safeStr(row[3]),
        mastery: safeNum(row[4]),
        needReview: safeStr(row[5]),
      });
    }
  }

  // Row 25-27 (index 24-26): 优先行动
  const priorities: string[] = [];
  for (let i = 24; i <= 26; i++) {
    const row = data[i] || [];
    const text = safeStr(row[0]).replace(/^[①②③]\s*[最次第]?[重三]?[要位]?[：:]\s*/, '');
    if (text) priorities.push(text);
  }

  // Row 30 (index 29): 一句话总结
  const summaryRow = data[29] || [];
  const summary = safeStr(summaryRow[0]).replace(/^💬\s*今天最大的收获或感悟[：:]\s*/, '');

  return {
    week, day, date, totalStudyHours, sleepHours, mood,
    subjects, totalMinutes, knowledgeGaps, priorities, summary,
  };
}

// ===== 解析周汇总 =====
function parseWeeklySheet(ws: XLSX.WorkSheet, week: number): WeeklyReview {
  const data = XLSX.utils.sheet_to_json<(string | number | null)[]>(ws, { header: 1, defval: null });

  const row2 = data[1] || [];
  const dateRange = safeStr(row2[0]);
  const totalHours = safeStr(row2[3]);
  const avgHoursPerDay = safeStr(row2[5]);

  // Row 6-23 (index 5-22): 遗留知识点
  const knowledgeItems: WeeklyKnowledgeItem[] = [];
  for (let i = 5; i <= 22; i++) {
    const row = data[i] || [];
    if (safeStr(row[1]) || safeStr(row[2])) {
      knowledgeItems.push({
        id: safeNum(row[0]),
        subject: safeStr(row[1]),
        name: safeStr(row[2]),
        frequency: safeNum(row[3]),
        priority: safeStr(row[4]),
        coreProblem: safeStr(row[5]),
        status: safeStr(row[6]),
      });
    }
  }

  // Row 27 (index 26): 收获
  const insightRow = data[26] || [];
  const insight = safeStr(insightRow[0]).replace(/^💡\s*写下本周最重要的一个突破或领悟[：:]\s*/, '');

  // Row 30-32 (index 29-31): 下周重点
  const nextWeekFocus: string[] = [];
  for (let i = 29; i <= 31; i++) {
    const row = data[i] || [];
    const text = safeStr(row[0]).replace(/^[①②③]\s*[最次第]?[优三]?[先位]?[：:]\s*/, '');
    if (text) nextWeekFocus.push(text);
  }

  return { week, dateRange, totalHours, avgHoursPerDay, knowledgeItems, insight, nextWeekFocus };
}

// ===== 解析知识卡片 =====
function parseCardSheet(ws: XLSX.WorkSheet, week: number, cardIndex: number): KnowledgeCard {
  const data = XLSX.utils.sheet_to_json<(string | number | null)[]>(ws, { header: 1, defval: null });

  const row5 = data[4] || [];
  const knowledgeName = safeStr(row5[1]).replace(/^📌\s*知识点名称[：:]\s*_*\s*/, '');
  const subject = safeStr(row5[5]).replace(/^科目[：:]\s*/, '');
  const date = safeStr(row5[6]).replace(/^日期[：:]\s*/, '');

  // Row 7 (index 6): 核心定义
  const row7 = data[6] || [];
  const coreDefinition = safeStr(row7[1]);

  // Row 10-12 (index 9-11): 易错点
  const errorProne: { mistake: string; correct: string }[] = [];
  for (let i = 9; i <= 11; i++) {
    const row = data[i] || [];
    if (safeStr(row[1]) || safeStr(row[4])) {
      errorProne.push({
        mistake: safeStr(row[1]),
        correct: safeStr(row[4]),
      });
    }
  }

  // Row 14-18 (index 13-17): 关联知识点
  const relatedTopics: string[] = [];
  for (let i = 13; i <= 17; i++) {
    const row = data[i] || [];
    const text = safeStr(row[1]).replace(/^→\s*/, '');
    if (text) relatedTopics.push(text);
  }

  // Row 20 (index 19): 错题来源
  const row20 = data[19] || [];
  const questionSources = safeStr(row20[1]).replace(/^题目编号\s*\/\s*来源[：:]\s*/, '');

  return { week, cardIndex, knowledgeName, subject, date, coreDefinition, errorProne, relatedTopics, questionSources };
}

// ===== 主解析函数 =====
export function parseExcelFile(file: File): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        const dailyReviews: DailyReview[] = [];
        const weeklyReviews: WeeklyReview[] = [];
        const knowledgeCards: KnowledgeCard[] = [];

        for (const sheetName of workbook.SheetNames) {
          const ws = workbook.Sheets[sheetName];

          const wd = extractWeekDay(sheetName);
          if (wd) {
            dailyReviews.push(parseDailySheet(ws, wd.week, wd.day));
            continue;
          }

          const wk = extractWeek(sheetName);
          if (wk !== null) {
            weeklyReviews.push(parseWeeklySheet(ws, wk));
            continue;
          }

          const card = extractCardInfo(sheetName);
          if (card) {
            knowledgeCards.push(parseCardSheet(ws, card.week, card.cardIndex));
            continue;
          }
        }

        // 排序
        dailyReviews.sort((a, b) => a.week * 10 + a.day - (b.week * 10 + b.day));
        weeklyReviews.sort((a, b) => a.week - b.week);
        knowledgeCards.sort((a, b) => a.week * 10 + a.cardIndex - (b.week * 10 + b.cardIndex));

        resolve({
          dailyReviews,
          weeklyReviews,
          knowledgeCards,
          fileName: file.name,
          uploadTime: new Date().toISOString(),
          id: `review_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        });
      } catch (err) {
        reject(new Error('Excel 文件解析失败，请确认文件格式是否正确'));
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsArrayBuffer(file);
  });
}

// ===== 统计计算 =====

/** 各科目总学习时长(分钟) */
export function getSubjectTotalMinutes(data: ParsedData): Record<string, number> {
  const result: Record<string, number> = {};
  for (const daily of data.dailyReviews) {
    for (const s of daily.subjects) {
      const key = s.subject || '未知';
      result[key] = (result[key] || 0) + s.duration;
    }
  }
  return result;
}

/** 每日总学习时长趋势 */
export function getDailyStudyTrend(data: ParsedData): { label: string; minutes: number }[] {
  return data.dailyReviews.map(d => ({
    label: `W${d.week}D${d.day}`,
    minutes: d.totalMinutes,
  }));
}

/** 所有遗漏知识点(按科目分组) */
export function getKnowledgeGapsBySubject(data: ParsedData): Record<string, KnowledgeGap[]> {
  const result: Record<string, KnowledgeGap[]> = {};
  for (const daily of data.dailyReviews) {
    for (const gap of daily.knowledgeGaps) {
      const key = gap.subject || '未知';
      if (!result[key]) result[key] = [];
      result[key].push(gap);
    }
  }
  return result;
}

/** 薄弱知识点(掌握度 <= 2) */
export function getWeakPoints(data: ParsedData): KnowledgeGap[] {
  const all: KnowledgeGap[] = [];
  for (const daily of data.dailyReviews) {
    for (const gap of daily.knowledgeGaps) {
      if (gap.mastery > 0 && gap.mastery <= 2) {
        all.push(gap);
      }
    }
  }
  return all;
}

/** 重点记忆知识点(需要周末重点整理的) */
export function getKeyMemoryPoints(data: ParsedData): KnowledgeGap[] {
  const all: KnowledgeGap[] = [];
  for (const daily of data.dailyReviews) {
    for (const gap of daily.knowledgeGaps) {
      const nr = gap.needReview.toLowerCase();
      if (nr === '是' || nr === 'yes' || nr === '✓' || nr === '√' || nr === 'y') {
        all.push(gap);
      }
    }
  }
  return all;
}

/** 每周遗留知识点数量 */
export function getWeeklyGapCount(data: ParsedData): { week: string; count: number }[] {
  return data.weeklyReviews.map(w => ({
    week: `第${w.week}周`,
    count: w.knowledgeItems.length,
  }));
}
