/**
 * 文件上传组件 —— 拖拽/点击上传 Excel/CSV
 * 奶油棉花糖风格：虚线边框、膨胀hover效果
 */

import { useState, useRef, useCallback } from "react";
import { Upload, FileSpreadsheet, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { parseExcelFile } from "@/lib/excelParser";
import { saveRecord } from "@/lib/storage";
import { toast } from "sonner";
import type { ParsedData } from "@/lib/excelParser";

interface FileUploaderProps {
  onUploadSuccess: (data: ParsedData) => void;
}

export default function FileUploader({ onUploadSuccess }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['xlsx', 'xls', 'csv'].includes(ext)) {
      toast.error('请上传 Excel (.xlsx/.xls) 或 CSV 文件');
      return;
    }

    setIsProcessing(true);
    setFileName(file.name);

    try {
      const data = await parseExcelFile(file);
      saveRecord(data);
      toast.success('解析成功！已保存到本地');
      onUploadSuccess(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '文件解析失败');
    } finally {
      setIsProcessing(false);
    }
  }, [onUploadSuccess]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // Reset input so same file can be re-uploaded
    e.target.value = '';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative overflow-hidden rounded-2xl border-2 border-dashed p-8 text-center
          transition-all duration-300 cursor-pointer
          ${isDragging
            ? 'border-peach bg-peach/10 scale-[1.02]'
            : 'border-border bg-card hover:border-lavender hover:bg-lavender/5'
          }
          ${isProcessing ? 'pointer-events-none opacity-70' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleInputChange}
          className="hidden"
        />

        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center gap-3"
            >
              <Loader2 className="h-10 w-10 text-peach animate-spin" />
              <p className="text-sm font-medium text-foreground">正在解析 {fileName}...</p>
              <div className="relative h-1.5 w-48 overflow-hidden rounded-full bg-muted">
                <div className="wave-loading absolute inset-0 rounded-full bg-gradient-to-r from-peach via-lavender to-mint" />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center gap-3"
            >
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-peach/20 to-lavender/20"
              >
                {isDragging ? (
                  <FileSpreadsheet className="h-8 w-8 text-peach" />
                ) : (
                  <Upload className="h-8 w-8 text-lavender" />
                )}
              </motion.div>
              <div>
                <p className="text-base font-medium text-foreground">
                  {isDragging ? '松开即可上传' : '点击或拖拽上传复盘文件'}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  支持 .xlsx / .xls / .csv 格式
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
