/**
 * 复盘记录卡片 —— 展示单条记录摘要
 * 膨胀卡片效果，hover时微微膨胀
 */

import { motion } from "framer-motion";
import { FileSpreadsheet, Clock, AlertTriangle, Trash2, Download, Eye } from "lucide-react";
import { Link } from "wouter";
import type { ParsedData } from "@/lib/excelParser";
import { getSubjectTotalMinutes } from "@/lib/excelParser";
import { deleteRecord, exportRecord } from "@/lib/storage";
import { toast } from "sonner";

interface RecordCardProps {
  record: ParsedData;
  index: number;
  onDelete: () => void;
}

export default function RecordCard({ record, index, onDelete }: RecordCardProps) {
  const subjectMinutes = getSubjectTotalMinutes(record);
  const totalMinutes = Object.values(subjectMinutes).reduce((a, b) => a + b, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const totalGaps = record.dailyReviews.reduce((sum, d) => sum + d.knowledgeGaps.length, 0);
  const dayCount = record.dailyReviews.length;

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('确定要删除这条复盘记录吗？')) {
      deleteRecord(record.id);
      toast.success('记录已删除');
      onDelete();
    }
  };

  const handleExport = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    exportRecord(record);
    toast.success('导出成功');
  };

  const uploadDate = new Date(record.uploadTime).toLocaleDateString('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  // 颜色标签
  const tagColors = [
    'bg-peach/15 text-rose',
    'bg-lavender/15 text-lavender',
    'bg-mint/15 text-mint',
    'bg-butter/15 text-butter',
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      <Link href={`/record/${record.id}`}>
        <div className="cream-card group relative p-5">
          {/* 顶部：文件名和操作 */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-peach/20 to-lavender/20">
                <FileSpreadsheet className="h-5 w-5 text-rose" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground line-clamp-1">
                  {record.fileName}
                </h3>
                <p className="text-xs text-muted-foreground">{uploadDate}</p>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                onClick={handleExport}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-mint/15 hover:text-mint transition-colors"
                title="导出"
              >
                <Download className="h-4 w-4" />
              </button>
              <button
                onClick={handleDelete}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                title="删除"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 统计数据 */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-peach/8 p-3 text-center">
              <p className="text-lg font-bold text-rose" style={{ fontFamily: 'var(--font-data)' }}>
                {totalHours}h
              </p>
              <p className="text-xs text-muted-foreground">总学习时长</p>
            </div>
            <div className="rounded-xl bg-lavender/8 p-3 text-center">
              <p className="text-lg font-bold text-lavender" style={{ fontFamily: 'var(--font-data)' }}>
                {dayCount}天
              </p>
              <p className="text-xs text-muted-foreground">复盘天数</p>
            </div>
            <div className="rounded-xl bg-butter/8 p-3 text-center">
              <p className="text-lg font-bold text-butter" style={{ fontFamily: 'var(--font-data)' }}>
                {totalGaps}个
              </p>
              <p className="text-xs text-muted-foreground">知识漏洞</p>
            </div>
          </div>

          {/* 科目标签 */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {Object.entries(subjectMinutes)
              .filter(([, min]) => min > 0)
              .slice(0, 4)
              .map(([subject, min], i) => (
                <span key={subject} className={`tag-capsule ${tagColors[i % tagColors.length]}`}>
                  {subject} {Math.round(min / 60 * 10) / 10}h
                </span>
              ))}
          </div>

          {/* 查看详情提示 */}
          <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
            <Eye className="h-3.5 w-3.5" />
            <span>点击查看详情</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
