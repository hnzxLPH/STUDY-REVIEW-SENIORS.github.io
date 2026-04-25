/**
 * 导航栏组件 —— 奶油棉花糖风格
 * 半透明毛玻璃效果，固定在顶部
 */

import { Link, useLocation } from "wouter";
import { BookOpen, LayoutDashboard, Home } from "lucide-react";
import { motion } from "framer-motion";

export default function Navbar() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "首页", icon: Home },
    { href: "/dashboard", label: "数据看板", icon: LayoutDashboard },
  ];

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="mx-auto max-w-5xl px-4 pt-4">
        <div
          className="flex items-center justify-between rounded-2xl px-5 py-3"
          style={{
            background: 'rgba(255, 252, 247, 0.85)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            boxShadow: '0 2px 16px rgba(200, 180, 160, 0.1), inset 0 1px 0 rgba(255,255,255,0.6)',
            border: '1px solid rgba(230, 220, 210, 0.4)',
          }}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 no-underline">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-peach/20">
              <BookOpen className="h-5 w-5 text-rose" strokeWidth={2.2} />
            </div>
            <span
              className="text-lg tracking-wide text-foreground"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              复盘小站
            </span>
          </Link>

          {/* Nav Links */}
          <div className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const isActive = location === href;
              return (
                <Link key={href} href={href}>
                  <motion.div
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-peach/20 text-rose"
                        : "text-muted-foreground hover:bg-cream hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{label}</span>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
