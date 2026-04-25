/**
 * 首页 / 落地页 —— 奶油棉花糖 Soft Dreamscape
 * 功能：励志标语、文件上传、历史记录列表
 */

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { BookOpen, Sparkles, History, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import FloatingDecor from "@/components/FloatingDecor";
import FileUploader from "@/components/FileUploader";
import RecordCard from "@/components/RecordCard";
import { getRandomSlogan } from "@/lib/slogans";
import { getAllRecords } from "@/lib/storage";
import type { ParsedData } from "@/lib/excelParser";

const HERO_BG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663594642251/LpyQ545yk2snbvRAbMKNUn/hero-bg-XRPeGwqLdJh5Z2gwpoe6Hb.webp";
const UPLOAD_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663594642251/LpyQ545yk2snbvRAbMKNUn/upload-illustration-Xs9QuAKtgjfGZrEtNcFru9.webp";
const STUDY_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663594642251/LpyQ545yk2snbvRAbMKNUn/study-decoration-DeBXzEfnsxsexZGLSynEre.webp";

export default function Home() {
  const [records, setRecords] = useState<ParsedData[]>([]);
  const slogan = useMemo(() => getRandomSlogan(), []);

  const loadRecords = () => {
    setRecords(getAllRecords());
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleUploadSuccess = (_data: ParsedData) => {
    loadRecords();
  };

  return (
    <div className="relative min-h-screen">
      <FloatingDecor />
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-12">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={HERO_BG}
            alt=""
            className="h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
        </div>

        <div className="container relative z-10">
          <div className="mx-auto max-w-3xl pt-8 pb-4">
            {/* 标语区域 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2, type: "spring", stiffness: 200 }}
                className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-peach/25 to-lavender/25"
              >
                <BookOpen className="h-8 w-8 text-rose" strokeWidth={1.8} />
              </motion.div>

              <h1
                className="text-3xl sm:text-4xl text-foreground leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                学习复盘小站
              </h1>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="mt-4 flex items-center justify-center gap-2"
              >
                <Sparkles className="h-4 w-4 text-butter" />
                <p className="text-base text-muted-foreground italic" style={{ fontFamily: 'var(--font-sans)' }}>
                  "{slogan.text}"
                </p>
                <Sparkles className="h-4 w-4 text-butter" />
              </motion.div>

              <p className="mt-3 text-sm text-muted-foreground">
                上传你的高考复盘本，自动生成学习数据分析
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Upload Section */}
      <section className="relative z-10 -mt-2 pb-8">
        <div className="container">
          <div className="mx-auto max-w-2xl">
            <div className="flex items-center gap-4 mb-5">
              <img
                src={UPLOAD_IMG}
                alt="上传"
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div>
                <h2
                  className="text-xl text-foreground"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  上传复盘文件
                </h2>
                <p className="text-sm text-muted-foreground">
                  支持 2026高考复盘本 固定格式 Excel 文件
                </p>
              </div>
            </div>
            <FileUploader onUploadSuccess={handleUploadSuccess} />
          </div>
        </div>
      </section>

      {/* Records Section */}
      <section className="relative z-10 pb-20">
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <History className="h-5 w-5 text-lavender" />
                <h2
                  className="text-xl text-foreground"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  复盘记录
                </h2>
                {records.length > 0 && (
                  <span className="tag-capsule bg-lavender/15 text-lavender">
                    {records.length} 条
                  </span>
                )}
              </div>

              {records.length > 0 && (
                <Link href="/dashboard">
                  <motion.div
                    whileHover={{ x: 3 }}
                    className="flex items-center gap-1 text-sm text-rose hover:text-rose/80 transition-colors"
                  >
                    数据看板
                    <ArrowRight className="h-4 w-4" />
                  </motion.div>
                </Link>
              )}
            </div>

            {records.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="cream-card flex flex-col items-center py-12 px-6"
              >
                <img
                  src={STUDY_IMG}
                  alt="开始学习"
                  className="h-36 w-auto mb-4 opacity-80"
                />
                <p className="text-muted-foreground text-center">
                  还没有复盘记录哦，上传你的第一个文件开始吧
                </p>
              </motion.div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {records.map((record, i) => (
                  <RecordCard
                    key={record.id}
                    record={record}
                    index={i}
                    onDelete={loadRecords}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 py-6">
        <div className="container text-center">
          <p className="text-xs text-muted-foreground">
            所有数据仅保存在本地浏览器，不会上传到任何服务器
          </p>
        </div>
      </footer>
    </div>
  );
}
