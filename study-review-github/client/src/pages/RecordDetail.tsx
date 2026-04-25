/**
 * 记录详情页 —— 查看/编辑/删除/导出 单条复盘记录
 * 展示每日复盘、周汇总、知识卡片的详细内容
 * 支持内联编辑：点击编辑按钮进入编辑模式，修改后保存到 localStorage
 */

import { useState, useEffect, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Calendar, Clock, Moon, Smile, BookOpen, AlertTriangle,
  Target, MessageCircle, Download, Trash2, Edit3, Check, X,
  ChevronDown, ChevronUp, Star, FileText, Save,
} from "lucide-react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import FloatingDecor from "@/components/FloatingDecor";
import { getAllRecords, deleteRecord, exportRecord, updateRecord } from "@/lib/storage";
import { toast } from "sonner";
import type { ParsedData, DailyReview, WeeklyReview, KnowledgeCard } from "@/lib/excelParser";

type TabType = 'daily' | 'weekly' | 'cards';

/** 内联可编辑文本组件 */
function EditableText({
  value,
  onChange,
  isEditing,
  placeholder = '点击编辑...',
  className = '',
  multiline = false,
}: {
  value: string;
  onChange: (val: string) => void;
  isEditing: boolean;
  placeholder?: string;
  className?: string;
  multiline?: boolean;
}) {
  if (!isEditing) {
    return <span className={className}>{value || placeholder}</span>;
  }
  if (multiline) {
    return (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-peach/30 bg-card px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-peach/40 resize-none ${className}`}
        rows={2}
      />
    );
  }
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full rounded-lg border border-peach/30 bg-card px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-peach/40 ${className}`}
    />
  );
}

/** 内联可编辑数字组件 */
function EditableNumber({
  value,
  onChange,
  isEditing,
  className = '',
}: {
  value: number;
  onChange: (val: number) => void;
  isEditing: boolean;
  className?: string;
}) {
  if (!isEditing) {
    return <span className={className}>{value}</span>;
  }
  return (
    <input
      type="number"
      value={value || ''}
      onChange={(e) => onChange(Number(e.target.value) || 0)}
      className={`w-20 rounded-lg border border-peach/30 bg-card px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-peach/40 ${className}`}
    />
  );
}

export default function RecordDetail() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [record, setRecord] = useState<ParsedData | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('daily');
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const records = getAllRecords();
    const found = records.find(r => r.id === params.id);
    if (found) {
      setRecord(found);
    } else {
      setLocation('/');
    }
  }, [params.id, setLocation]);

  // 深拷贝更新辅助
  const updateDaily = useCallback((weekDay: string, updater: (d: DailyReview) => DailyReview) => {
    setRecord(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        dailyReviews: prev.dailyReviews.map(d => {
          if (`w${d.week}d${d.day}` === weekDay) return updater({ ...d });
          return d;
        }),
      };
    });
  }, []);

  const updateWeekly = useCallback((week: number, updater: (w: WeeklyReview) => WeeklyReview) => {
    setRecord(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        weeklyReviews: prev.weeklyReviews.map(w => {
          if (w.week === week) return updater({ ...w });
          return w;
        }),
      };
    });
  }, []);

  const updateCard = useCallback((week: number, cardIndex: number, updater: (c: KnowledgeCard) => KnowledgeCard) => {
    setRecord(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        knowledgeCards: prev.knowledgeCards.map(c => {
          if (c.week === week && c.cardIndex === cardIndex) return updater({ ...c });
          return c;
        }),
      };
    });
  }, []);

  const handleSave = () => {
    if (!record) return;
    // 重新计算每日总分钟数
    const updated = {
      ...record,
      dailyReviews: record.dailyReviews.map(d => ({
        ...d,
        totalMinutes: d.subjects.reduce((sum, s) => sum + s.duration, 0),
      })),
    };
    updateRecord(updated.id, () => updated);
    setRecord(updated);
    setIsEditing(false);
    toast.success('保存成功！');
  };

  const handleCancelEdit = () => {
    // 重新加载原始数据
    const records = getAllRecords();
    const found = records.find(r => r.id === params.id);
    if (found) setRecord(found);
    setIsEditing(false);
  };

  if (!record) return null;

  const handleDelete = () => {
    if (window.confirm('确定要删除这条复盘记录吗？')) {
      deleteRecord(record.id);
      toast.success('记录已删除');
      setLocation('/');
    }
  };

  const handleExport = () => {
    exportRecord(record);
    toast.success('导出成功');
  };

  const tabs: { key: TabType; label: string; icon: typeof Calendar; count: number }[] = [
    { key: 'daily', label: '每日复盘', icon: Calendar, count: record.dailyReviews.length },
    { key: 'weekly', label: '周汇总', icon: Target, count: record.weeklyReviews.length },
    { key: 'cards', label: '知识卡片', icon: FileText, count: record.knowledgeCards.length },
  ];

  const toggleDay = (key: string) => {
    setExpandedDay(prev => prev === key ? null : key);
  };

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
          <Link href="/">
            <motion.div
              whileHover={{ x: -3 }}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
            >
              <ArrowLeft className="h-4 w-4" />
              返回记录列表
            </motion.div>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl text-foreground" style={{ fontFamily: 'var(--font-display)' }}>
                {record.fileName}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                上传于 {new Date(record.uploadTime).toLocaleDateString('zh-CN', {
                  year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
                })}
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {isEditing ? (
                <>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-mint/20 px-4 py-2 text-sm font-medium text-mint hover:bg-mint/30 transition-colors"
                  >
                    <Save className="h-4 w-4" />
                    保存
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleCancelEdit}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/80 transition-colors"
                  >
                    <X className="h-4 w-4" />
                    取消
                  </motion.button>
                </>
              ) : (
                <>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-lavender/15 px-4 py-2 text-sm font-medium text-lavender hover:bg-lavender/25 transition-colors"
                  >
                    <Edit3 className="h-4 w-4" />
                    编辑
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleExport}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-mint/15 px-4 py-2 text-sm font-medium text-mint hover:bg-mint/25 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    导出
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDelete}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/20 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    删除
                  </motion.button>
                </>
              )}
            </div>
          </div>

          {isEditing && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 rounded-xl bg-peach/10 border border-peach/20 px-4 py-2.5 text-sm text-rose"
            >
              <Edit3 className="inline h-4 w-4 mr-1.5" />
              编辑模式已开启 — 修改内容后点击"保存"按钮保存到本地
            </motion.div>
          )}
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {tabs.map(tab => (
            <motion.button
              key={tab.key}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.key
                  ? 'bg-peach/20 text-rose shadow-sm'
                  : 'bg-card text-muted-foreground hover:bg-muted'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
              <span className={`tag-capsule text-xs ${
                activeTab === tab.key ? 'bg-rose/15 text-rose' : 'bg-muted text-muted-foreground'
              }`}>
                {tab.count}
              </span>
            </motion.button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {/* ===== 每日复盘 Tab ===== */}
          {activeTab === 'daily' && (
            <motion.div
              key="daily"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {record.dailyReviews.length === 0 ? (
                <div className="cream-card py-12 text-center text-muted-foreground">暂无每日复盘数据</div>
              ) : (
                record.dailyReviews.map((daily) => {
                  const dayKey = `w${daily.week}d${daily.day}`;
                  const isExpanded = expandedDay === dayKey;

                  return (
                    <div key={dayKey} className="cream-card overflow-hidden">
                      {/* Day Header */}
                      <button
                        onClick={() => toggleDay(dayKey)}
                        className="flex w-full items-center justify-between p-4 text-left hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-peach/15">
                            <Calendar className="h-5 w-5 text-rose" />
                          </div>
                          <div>
                            <h3 className="text-sm font-semibold text-foreground">
                              第{daily.week}周 · 第{daily.day}天
                            </h3>
                            <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                              {daily.totalMinutes > 0 && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {(daily.totalMinutes / 60).toFixed(1)}h
                                </span>
                              )}
                              {daily.knowledgeGaps.length > 0 && (
                                <span className="flex items-center gap-1">
                                  <AlertTriangle className="h-3 w-3" />
                                  {daily.knowledgeGaps.length}个遗漏
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-muted-foreground" />
                        )}
                      </button>

                      {/* Expanded Content */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-border/50 px-4 pb-4 pt-3">
                              {/* 基本信息 */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                                <div className="rounded-xl bg-peach/8 p-3">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">日期</span>
                                  </div>
                                  <EditableText
                                    value={daily.date}
                                    isEditing={isEditing}
                                    onChange={(val) => updateDaily(dayKey, d => ({ ...d, date: val }))}
                                    placeholder="未填写"
                                    className="text-sm font-medium text-foreground block truncate"
                                  />
                                </div>
                                <div className="rounded-xl bg-lavender/8 p-3">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">学习时长</span>
                                  </div>
                                  <EditableText
                                    value={daily.totalStudyHours || `${(daily.totalMinutes/60).toFixed(1)}h`}
                                    isEditing={isEditing}
                                    onChange={(val) => updateDaily(dayKey, d => ({ ...d, totalStudyHours: val }))}
                                    placeholder="未填写"
                                    className="text-sm font-medium text-foreground block truncate"
                                  />
                                </div>
                                <div className="rounded-xl bg-mint/8 p-3">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <Moon className="h-3.5 w-3.5 text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">睡眠</span>
                                  </div>
                                  <EditableText
                                    value={daily.sleepHours}
                                    isEditing={isEditing}
                                    onChange={(val) => updateDaily(dayKey, d => ({ ...d, sleepHours: val }))}
                                    placeholder="未填写"
                                    className="text-sm font-medium text-foreground block truncate"
                                  />
                                </div>
                                <div className="rounded-xl bg-butter/8 p-3">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <Smile className="h-3.5 w-3.5 text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">心情</span>
                                  </div>
                                  <EditableText
                                    value={daily.mood}
                                    isEditing={isEditing}
                                    onChange={(val) => updateDaily(dayKey, d => ({ ...d, mood: val }))}
                                    placeholder="未填写"
                                    className="text-sm font-medium text-foreground block truncate"
                                  />
                                </div>
                              </div>

                              {/* 6科总结 */}
                              <div className="mb-4">
                                <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
                                  <BookOpen className="h-4 w-4 text-lavender" />
                                  各科学习情况
                                </h4>
                                <div className="space-y-1.5">
                                  {daily.subjects.map((s, si) => (
                                    <div key={si} className="rounded-xl bg-muted/20 p-3">
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="tag-capsule bg-peach/15 text-rose text-xs">{s.subject}</span>
                                        {isEditing ? (
                                          <div className="flex items-center gap-1">
                                            <EditableNumber
                                              value={s.duration}
                                              isEditing={isEditing}
                                              onChange={(val) => updateDaily(dayKey, d => ({
                                                ...d,
                                                subjects: d.subjects.map((sub, idx) =>
                                                  idx === si ? { ...sub, duration: val } : sub
                                                ),
                                              }))}
                                              className="text-xs"
                                            />
                                            <span className="text-xs text-muted-foreground">min</span>
                                          </div>
                                        ) : (
                                          s.duration > 0 && (
                                            <span className="text-xs font-medium text-muted-foreground" style={{ fontFamily: 'var(--font-data)' }}>
                                              {s.duration} min
                                            </span>
                                          )
                                        )}
                                      </div>
                                      {isEditing ? (
                                        <div className="space-y-1.5 mt-2">
                                          <EditableText
                                            value={s.content}
                                            isEditing={isEditing}
                                            onChange={(val) => updateDaily(dayKey, d => ({
                                              ...d,
                                              subjects: d.subjects.map((sub, idx) =>
                                                idx === si ? { ...sub, content: val } : sub
                                              ),
                                            }))}
                                            placeholder="今日重点内容..."
                                            className="text-xs"
                                          />
                                          <EditableText
                                            value={s.highlight}
                                            isEditing={isEditing}
                                            onChange={(val) => updateDaily(dayKey, d => ({
                                              ...d,
                                              subjects: d.subjects.map((sub, idx) =>
                                                idx === si ? { ...sub, highlight: val } : sub
                                              ),
                                            }))}
                                            placeholder="亮点..."
                                            className="text-xs"
                                          />
                                          <EditableText
                                            value={s.problem}
                                            isEditing={isEditing}
                                            onChange={(val) => updateDaily(dayKey, d => ({
                                              ...d,
                                              subjects: d.subjects.map((sub, idx) =>
                                                idx === si ? { ...sub, problem: val } : sub
                                              ),
                                            }))}
                                            placeholder="问题/遗留知识点..."
                                            className="text-xs"
                                          />
                                        </div>
                                      ) : (
                                        <>
                                          {s.content && <p className="text-xs text-foreground mt-1">{s.content}</p>}
                                          {s.highlight && <p className="text-xs text-mint mt-1">亮点：{s.highlight}</p>}
                                          {s.problem && <p className="text-xs text-rose mt-1">问题：{s.problem}</p>}
                                        </>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* 遗留知识点 */}
                              {(daily.knowledgeGaps.length > 0 || isEditing) && (
                                <div className="mb-4">
                                  <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
                                    <AlertTriangle className="h-4 w-4 text-butter" />
                                    遗留知识点
                                  </h4>
                                  <div className="space-y-1.5">
                                    {daily.knowledgeGaps.map((gap, gi) => (
                                      <div key={gi} className="flex items-center gap-2 rounded-xl bg-butter/5 px-3 py-2">
                                        <span className="tag-capsule bg-lavender/15 text-lavender text-xs">{gap.subject}</span>
                                        {isEditing ? (
                                          <EditableText
                                            value={gap.name}
                                            isEditing={isEditing}
                                            onChange={(val) => updateDaily(dayKey, d => ({
                                              ...d,
                                              knowledgeGaps: d.knowledgeGaps.map((g, idx) =>
                                                idx === gi ? { ...g, name: val } : g
                                              ),
                                            }))}
                                            placeholder="知识点名称..."
                                            className="text-xs font-medium text-foreground flex-1"
                                          />
                                        ) : (
                                          <span className="text-xs font-medium text-foreground flex-1">{gap.name}</span>
                                        )}
                                        {gap.mastery > 0 && (
                                          <div className="flex gap-0.5">
                                            {[1,2,3,4,5].map(s => (
                                              <Star key={s} className={`h-3 w-3 ${s <= gap.mastery ? 'text-butter fill-butter' : 'text-border'}`} />
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* 优先行动 */}
                              {(daily.priorities.length > 0 || isEditing) && (
                                <div className="mb-4">
                                  <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
                                    <Target className="h-4 w-4 text-mint" />
                                    明日优先行动
                                  </h4>
                                  <div className="space-y-1">
                                    {daily.priorities.map((p, pi) => (
                                      <div key={pi} className="flex items-center gap-2 text-xs text-foreground">
                                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-mint/15 text-mint text-xs font-bold shrink-0">
                                          {pi + 1}
                                        </span>
                                        {isEditing ? (
                                          <EditableText
                                            value={p}
                                            isEditing={isEditing}
                                            onChange={(val) => updateDaily(dayKey, d => ({
                                              ...d,
                                              priorities: d.priorities.map((pr, idx) =>
                                                idx === pi ? val : pr
                                              ),
                                            }))}
                                            placeholder="优先行动..."
                                            className="text-xs flex-1"
                                          />
                                        ) : (
                                          <span>{p}</span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* 一句话总结 */}
                              <div className="rounded-xl bg-peach/5 p-3 border border-peach/10">
                                <div className="flex items-center gap-1.5 mb-1">
                                  <MessageCircle className="h-3.5 w-3.5 text-rose" />
                                  <span className="text-xs font-medium text-rose">今日感悟</span>
                                </div>
                                {isEditing ? (
                                  <EditableText
                                    value={daily.summary}
                                    isEditing={isEditing}
                                    onChange={(val) => updateDaily(dayKey, d => ({ ...d, summary: val }))}
                                    placeholder="写下今天的感悟..."
                                    className="text-sm text-foreground"
                                    multiline
                                  />
                                ) : (
                                  <p className="text-sm text-foreground italic">
                                    {daily.summary ? `"${daily.summary}"` : '暂无感悟'}
                                  </p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </motion.div>
          )}

          {/* ===== 周汇总 Tab ===== */}
          {activeTab === 'weekly' && (
            <motion.div
              key="weekly"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {record.weeklyReviews.length === 0 ? (
                <div className="cream-card py-12 text-center text-muted-foreground">暂无周汇总数据</div>
              ) : (
                record.weeklyReviews.map((weekly) => (
                  <div key={weekly.week} className="cream-card p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lavender/15">
                        <Target className="h-5 w-5 text-lavender" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-foreground">第{weekly.week}周 · 周复盘</h3>
                        {isEditing ? (
                          <EditableText
                            value={weekly.dateRange}
                            isEditing={isEditing}
                            onChange={(val) => updateWeekly(weekly.week, w => ({ ...w, dateRange: val }))}
                            placeholder="日期范围..."
                            className="text-xs text-muted-foreground"
                          />
                        ) : (
                          <p className="text-xs text-muted-foreground">{weekly.dateRange}</p>
                        )}
                      </div>
                    </div>

                    {/* 周统计 */}
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div className="rounded-xl bg-peach/8 p-3 text-center">
                        {isEditing ? (
                          <EditableText
                            value={weekly.totalHours}
                            isEditing={isEditing}
                            onChange={(val) => updateWeekly(weekly.week, w => ({ ...w, totalHours: val }))}
                            placeholder="总学习时长"
                            className="text-lg font-bold text-rose block"
                          />
                        ) : (
                          <p className="text-lg font-bold text-rose" style={{ fontFamily: 'var(--font-data)' }}>
                            {weekly.totalHours || '—'}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">本周总学习时长</p>
                      </div>
                      <div className="rounded-xl bg-mint/8 p-3 text-center">
                        {isEditing ? (
                          <EditableText
                            value={weekly.avgHoursPerDay}
                            isEditing={isEditing}
                            onChange={(val) => updateWeekly(weekly.week, w => ({ ...w, avgHoursPerDay: val }))}
                            placeholder="平均每天"
                            className="text-lg font-bold text-mint block"
                          />
                        ) : (
                          <p className="text-lg font-bold text-mint" style={{ fontFamily: 'var(--font-data)' }}>
                            {weekly.avgHoursPerDay || '—'}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">平均每天</p>
                      </div>
                    </div>

                    {/* 遗留知识点 */}
                    {weekly.knowledgeItems.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-foreground mb-2">
                          遗留知识点汇总（{weekly.knowledgeItems.length} 条）
                        </h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b border-border/50">
                                <th className="py-2 px-2 text-left text-muted-foreground font-medium">科目</th>
                                <th className="py-2 px-2 text-left text-muted-foreground font-medium">知识点</th>
                                <th className="py-2 px-2 text-center text-muted-foreground font-medium">出现次数</th>
                                <th className="py-2 px-2 text-center text-muted-foreground font-medium">优先级</th>
                                <th className="py-2 px-2 text-left text-muted-foreground font-medium">状态</th>
                              </tr>
                            </thead>
                            <tbody>
                              {weekly.knowledgeItems.map((item, i) => (
                                <tr key={i} className="border-b border-border/30">
                                  <td className="py-2 px-2">
                                    <span className="tag-capsule bg-peach/15 text-rose">{item.subject}</span>
                                  </td>
                                  <td className="py-2 px-2 text-foreground">{item.name}</td>
                                  <td className="py-2 px-2 text-center font-medium" style={{ fontFamily: 'var(--font-data)' }}>
                                    {item.frequency || '—'}
                                  </td>
                                  <td className="py-2 px-2 text-center">{item.priority || '—'}</td>
                                  <td className="py-2 px-2">
                                    <span className={`tag-capsule text-xs ${
                                      item.status === '✓' || item.status === '√'
                                        ? 'bg-mint/15 text-mint'
                                        : 'bg-butter/15 text-butter'
                                    }`}>
                                      {item.status || '待处理'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* 收获 */}
                    <div className="rounded-xl bg-lavender/5 p-3 border border-lavender/10 mb-3">
                      <p className="text-xs font-medium text-lavender mb-1">本周最大收获</p>
                      {isEditing ? (
                        <EditableText
                          value={weekly.insight}
                          isEditing={isEditing}
                          onChange={(val) => updateWeekly(weekly.week, w => ({ ...w, insight: val }))}
                          placeholder="写下本周收获..."
                          className="text-sm text-foreground"
                          multiline
                        />
                      ) : (
                        <p className="text-sm text-foreground">{weekly.insight || '暂无'}</p>
                      )}
                    </div>

                    {/* 下周重点 */}
                    <div>
                      <p className="text-xs font-medium text-mint mb-1.5">下周重点攻克</p>
                      <div className="space-y-1">
                        {weekly.nextWeekFocus.length > 0 ? (
                          weekly.nextWeekFocus.map((f, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs text-foreground">
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-mint/15 text-mint font-bold shrink-0">
                                {i + 1}
                              </span>
                              {isEditing ? (
                                <EditableText
                                  value={f}
                                  isEditing={isEditing}
                                  onChange={(val) => updateWeekly(weekly.week, w => ({
                                    ...w,
                                    nextWeekFocus: w.nextWeekFocus.map((nf, idx) =>
                                      idx === i ? val : nf
                                    ),
                                  }))}
                                  placeholder="下周重点..."
                                  className="text-xs flex-1"
                                />
                              ) : (
                                <span>{f}</span>
                              )}
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-muted-foreground">暂无</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {/* ===== 知识卡片 Tab ===== */}
          {activeTab === 'cards' && (
            <motion.div
              key="cards"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid gap-4 sm:grid-cols-2"
            >
              {record.knowledgeCards.length === 0 ? (
                <div className="cream-card py-12 text-center text-muted-foreground sm:col-span-2">暂无知识卡片数据</div>
              ) : (
                record.knowledgeCards.map((card, i) => (
                  <motion.div
                    key={`${card.week}-${card.cardIndex}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="cream-card p-5"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-lavender/15">
                        <FileText className="h-4 w-4 text-lavender" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">
                          W{card.week} · 卡片{card.cardIndex}
                        </h3>
                        <div className="flex gap-1.5 mt-0.5">
                          {card.subject && <span className="tag-capsule bg-peach/15 text-rose text-xs">{card.subject}</span>}
                          {card.date && <span className="text-xs text-muted-foreground">{card.date}</span>}
                        </div>
                      </div>
                    </div>

                    {isEditing ? (
                      <EditableText
                        value={card.knowledgeName}
                        isEditing={isEditing}
                        onChange={(val) => updateCard(card.week, card.cardIndex, c => ({ ...c, knowledgeName: val }))}
                        placeholder="知识点名称..."
                        className="text-sm font-medium text-foreground mb-2 block"
                      />
                    ) : (
                      card.knowledgeName && (
                        <p className="text-sm font-medium text-foreground mb-2">{card.knowledgeName}</p>
                      )
                    )}

                    <div className="rounded-lg bg-muted/30 p-2.5 mb-2">
                      <p className="text-xs text-muted-foreground mb-0.5">核心定义/公式</p>
                      {isEditing ? (
                        <EditableText
                          value={card.coreDefinition}
                          isEditing={isEditing}
                          onChange={(val) => updateCard(card.week, card.cardIndex, c => ({ ...c, coreDefinition: val }))}
                          placeholder="核心定义或公式..."
                          className="text-xs text-foreground"
                          multiline
                        />
                      ) : (
                        <p className="text-xs text-foreground">{card.coreDefinition || '暂无'}</p>
                      )}
                    </div>

                    {card.errorProne.length > 0 && (
                      <div className="mb-2">
                        <p className="text-xs text-muted-foreground mb-1">易错点</p>
                        {card.errorProne.map((ep, j) => (
                          <div key={j} className="flex gap-2 text-xs mb-1">
                            {isEditing ? (
                              <>
                                <EditableText
                                  value={ep.mistake}
                                  isEditing={isEditing}
                                  onChange={(val) => updateCard(card.week, card.cardIndex, c => ({
                                    ...c,
                                    errorProne: c.errorProne.map((e, idx) =>
                                      idx === j ? { ...e, mistake: val } : e
                                    ),
                                  }))}
                                  placeholder="误..."
                                  className="text-xs text-rose flex-1"
                                />
                                <EditableText
                                  value={ep.correct}
                                  isEditing={isEditing}
                                  onChange={(val) => updateCard(card.week, card.cardIndex, c => ({
                                    ...c,
                                    errorProne: c.errorProne.map((e, idx) =>
                                      idx === j ? { ...e, correct: val } : e
                                    ),
                                  }))}
                                  placeholder="正..."
                                  className="text-xs text-mint flex-1"
                                />
                              </>
                            ) : (
                              <>
                                <span className="text-rose">误：{ep.mistake}</span>
                                <span className="text-mint">正：{ep.correct}</span>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {card.relatedTopics.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {card.relatedTopics.map((topic, j) => (
                          <span key={j} className="tag-capsule bg-mint/10 text-mint text-xs">{topic}</span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
