/**
 * 数据看板页面 —— 奶油棉花糖风格
 * 图表：折线图(学习时长趋势)、柱状图(各科遗漏知识点)、饼状图(各科学习时间占比)
 */

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp, PieChart as PieChartIcon, BarChart3, AlertCircle,
  BookOpen, Star, Clock, ArrowLeft
} from "lucide-react";
import { Link } from "wouter";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from "recharts";
import Navbar from "@/components/Navbar";
import FloatingDecor from "@/components/FloatingDecor";
import { getAllRecords } from "@/lib/storage";
import {
  getSubjectTotalMinutes, getDailyStudyTrend,
  getKnowledgeGapsBySubject, getWeakPoints, getKeyMemoryPoints,
} from "@/lib/excelParser";
import type { ParsedData } from "@/lib/excelParser";

const CHART_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663594642251/LpyQ545yk2snbvRAbMKNUn/chart-illustration-FZbScEsK8REXwaAjzQj6MP.webp";

// 马卡龙配色方案
const COLORS = [
  '#FFB5A7', // 蜜桃粉
  '#C9B1FF', // 薰衣草紫
  '#B8E0D2', // 薄荷绿
  '#FFEAA7', // 奶油黄
  '#F8C4B4', // 珊瑚粉
  '#A8D8EA', // 天空蓝
];

const SUBJECT_COLORS: Record<string, string> = {
  '语文': '#FFB5A7',
  '数学': '#C9B1FF',
  '英语': '#B8E0D2',
  '物理': '#FFEAA7',
  '化学': '#F8C4B4',
  '地理': '#A8D8EA',
};

// 自定义 Tooltip
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="cream-card px-4 py-3 !shadow-lg">
      <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-sm font-semibold" style={{ color: entry.color }}>
          {entry.name}: {entry.value}{entry.unit || ''}
        </p>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const [records, setRecords] = useState<ParsedData[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<string>('all');

  useEffect(() => {
    setRecords(getAllRecords());
  }, []);

  // 合并所有记录或选择单条
  const activeData = useMemo(() => {
    if (selectedRecord === 'all') {
      // 合并所有记录
      const merged: ParsedData = {
        dailyReviews: records.flatMap(r => r.dailyReviews),
        weeklyReviews: records.flatMap(r => r.weeklyReviews),
        knowledgeCards: records.flatMap(r => r.knowledgeCards),
        fileName: '全部记录',
        uploadTime: new Date().toISOString(),
        id: 'all',
      };
      return merged;
    }
    return records.find(r => r.id === selectedRecord) || null;
  }, [records, selectedRecord]);

  if (records.length === 0) {
    return (
      <div className="relative min-h-screen">
        <FloatingDecor />
        <Navbar />
        <div className="container pt-28 text-center">
          <img src={CHART_IMG} alt="" className="mx-auto h-40 w-40 opacity-70 mb-6" />
          <h2 className="text-xl text-foreground mb-2" style={{ fontFamily: 'var(--font-display)' }}>
            还没有数据哦
          </h2>
          <p className="text-muted-foreground mb-6">先上传复盘文件，数据看板才能展示分析结果</p>
          <Link href="/">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 rounded-xl bg-rose px-5 py-2.5 text-sm font-medium text-white shadow-md"
            >
              <ArrowLeft className="h-4 w-4" />
              返回上传
            </motion.button>
          </Link>
        </div>
      </div>
    );
  }

  if (!activeData) return null;

  const subjectMinutes = getSubjectTotalMinutes(activeData);
  const dailyTrend = getDailyStudyTrend(activeData);
  const gapsBySubject = getKnowledgeGapsBySubject(activeData);
  const weakPoints = getWeakPoints(activeData);
  const keyMemoryPoints = getKeyMemoryPoints(activeData);

  // 饼状图数据
  const pieData = Object.entries(subjectMinutes)
    .filter(([, min]) => min > 0)
    .map(([subject, minutes]) => ({
      name: subject,
      value: Math.round(minutes * 10) / 10,
      hours: (minutes / 60).toFixed(1),
    }));

  // 柱状图数据 - 各科遗漏知识点数量
  const barData = Object.entries(gapsBySubject).map(([subject, gaps]) => ({
    name: subject,
    count: gaps.length,
    fill: SUBJECT_COLORS[subject] || COLORS[0],
  }));

  // 折线图数据 - 转换为小时
  const lineData = dailyTrend.map(d => ({
    ...d,
    hours: Math.round(d.minutes / 60 * 10) / 10,
  }));

  // 总计统计
  const totalMinutes = Object.values(subjectMinutes).reduce((a, b) => a + b, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const totalGaps = Object.values(gapsBySubject).reduce((sum, gaps) => sum + gaps.length, 0);

  return (
    <div className="relative min-h-screen pb-20">
      <FloatingDecor />
      <Navbar />

      <div className="container pt-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <Link href="/">
              <motion.div
                whileHover={{ x: -3 }}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                返回
              </motion.div>
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={CHART_IMG} alt="" className="h-12 w-12 rounded-xl" />
              <div>
                <h1 className="text-2xl text-foreground" style={{ fontFamily: 'var(--font-display)' }}>
                  数据看板
                </h1>
                <p className="text-sm text-muted-foreground">可视化你的学习数据</p>
              </div>
            </div>

            {/* 记录选择器 */}
            <select
              value={selectedRecord}
              onChange={(e) => setSelectedRecord(e.target.value)}
              className="rounded-xl border border-border bg-card px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">全部记录汇总</option>
              {records.map(r => (
                <option key={r.id} value={r.id}>{r.fileName}</option>
              ))}
            </select>
          </div>
        </motion.div>

        {/* 概览卡片 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { icon: Clock, label: '总学习时长', value: `${totalHours}h`, color: 'peach', iconColor: 'text-rose' },
            { icon: AlertCircle, label: '遗漏知识点', value: `${totalGaps}个`, color: 'lavender', iconColor: 'text-lavender' },
            { icon: Star, label: '薄弱知识点', value: `${weakPoints.length}个`, color: 'butter', iconColor: 'text-butter' },
            { icon: BookOpen, label: '重点记忆', value: `${keyMemoryPoints.length}个`, color: 'mint', iconColor: 'text-mint' },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="cream-card p-4"
            >
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-${item.color}/15 mb-2`}>
                <item.icon className={`h-4.5 w-4.5 ${item.iconColor}`} />
              </div>
              <p className="text-2xl font-bold text-foreground" style={{ fontFamily: 'var(--font-data)' }}>
                {item.value}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">{item.label}</p>
            </motion.div>
          ))}
        </div>

        {/* 图表区域 */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* 饼状图 - 各科学习时间占比 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="cream-card p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <PieChartIcon className="h-5 w-5 text-peach" />
              <h3 className="text-base font-semibold text-foreground">各科学习时间占比</h3>
            </div>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={SUBJECT_COLORS[entry.name] || COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="cream-card px-4 py-3 !shadow-lg">
                          <p className="text-sm font-semibold text-foreground">{d.name}</p>
                          <p className="text-xs text-muted-foreground">{d.hours} 小时 ({d.value} 分钟)</p>
                        </div>
                      );
                    }}
                  />
                  <Legend
                    formatter={(value: string) => (
                      <span className="text-sm text-foreground">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[280px] items-center justify-center text-muted-foreground text-sm">
                暂无学习时长数据
              </div>
            )}
          </motion.div>

          {/* 柱状图 - 各科遗漏知识点 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="cream-card p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-5 w-5 text-lavender" />
              <h3 className="text-base font-semibold text-foreground">各科遗漏知识点</h3>
            </div>
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={barData} barCategoryGap="25%">
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 80)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" name="知识点数" radius={[8, 8, 0, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[280px] items-center justify-center text-muted-foreground text-sm">
                暂无遗漏知识点数据
              </div>
            )}
          </motion.div>

          {/* 折线图 - 每日学习时长趋势 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="cream-card p-5 lg:col-span-2"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-5 w-5 text-mint" />
              <h3 className="text-base font-semibold text-foreground">每日学习时长趋势</h3>
            </div>
            {lineData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 80)" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis unit="h" tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="hours"
                    name="学习时长"
                    unit="h"
                    stroke="#FFB5A7"
                    strokeWidth={3}
                    dot={{ fill: '#FFB5A7', strokeWidth: 0, r: 5 }}
                    activeDot={{ fill: '#FFB5A7', strokeWidth: 2, stroke: '#fff', r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[280px] items-center justify-center text-muted-foreground text-sm">
                暂无每日学习数据
              </div>
            )}
          </motion.div>
        </div>

        {/* 薄弱知识点列表 */}
        {weakPoints.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="cream-card mt-6 p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="h-5 w-5 text-butter" />
              <h3 className="text-base font-semibold text-foreground">薄弱知识点（掌握度 ≤ 2）</h3>
              <span className="tag-capsule bg-butter/15 text-butter">{weakPoints.length} 个</span>
            </div>
            <div className="space-y-2">
              {weakPoints.map((point, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-xl bg-butter/5 px-4 py-3"
                >
                  <span className="tag-capsule bg-peach/15 text-rose text-xs">{point.subject}</span>
                  <span className="text-sm font-medium text-foreground flex-1">{point.name}</span>
                  <span className="text-xs text-muted-foreground">{point.coreProblem}</span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${s <= point.mastery ? 'text-butter fill-butter' : 'text-border'}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* 重点记忆知识点 */}
        {keyMemoryPoints.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="cream-card mt-6 p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-5 w-5 text-mint" />
              <h3 className="text-base font-semibold text-foreground">重点记忆知识点</h3>
              <span className="tag-capsule bg-mint/15 text-mint">{keyMemoryPoints.length} 个</span>
            </div>
            <div className="space-y-2">
              {keyMemoryPoints.map((point, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-xl bg-mint/5 px-4 py-3"
                >
                  <span className="tag-capsule bg-lavender/15 text-lavender text-xs">{point.subject}</span>
                  <span className="text-sm font-medium text-foreground flex-1">{point.name}</span>
                  <span className="text-xs text-muted-foreground">{point.coreProblem}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
