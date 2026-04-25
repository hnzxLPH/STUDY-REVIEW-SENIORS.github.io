import { Link } from "wouter";
import { motion } from "framer-motion";
import { Home, Search } from "lucide-react";
import FloatingDecor from "@/components/FloatingDecor";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center">
      <FloatingDecor />
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 text-center px-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-peach/25 to-lavender/25"
        >
          <Search className="h-10 w-10 text-lavender" strokeWidth={1.5} />
        </motion.div>

        <h1
          className="text-6xl font-bold text-rose mb-3"
          style={{ fontFamily: 'var(--font-data)' }}
        >
          404
        </h1>
        <p
          className="text-xl text-foreground mb-2"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          \u9875\u9762\u8d70\u4e22\u4e86
        </p>
        <p className="text-sm text-muted-foreground mb-8">
          \u4f60\u8981\u627e\u7684\u9875\u9762\u4e0d\u5b58\u5728\uff0c\u53ef\u80fd\u5df2\u7ecf\u88ab\u79fb\u9664\u6216\u5730\u5740\u6709\u8bef
        </p>

        <Link href="/">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-peach to-rose px-6 py-3 text-sm font-medium text-white shadow-md transition-shadow hover:shadow-lg"
          >
            <Home className="h-4 w-4" />
            \u56de\u5230\u9996\u9875
          </motion.button>
        </Link>
      </motion.div>
    </div>
  );
}
