/**
 * 装饰性浮动球 —— 页面角落缓慢浮动的彩色半透明圆球
 * 增加页面趣味性和奶油棉花糖质感
 */

export default function FloatingDecor() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* 左上角 - 蜜桃粉 */}
      <div
        className="animate-float-slow absolute -left-16 -top-16 h-48 w-48 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, oklch(0.82 0.08 30), transparent 70%)' }}
      />
      {/* 右上角 - 薰衣草紫 */}
      <div
        className="animate-float-medium absolute -right-12 top-24 h-36 w-36 rounded-full opacity-15"
        style={{ background: 'radial-gradient(circle, oklch(0.80 0.08 300), transparent 70%)' }}
      />
      {/* 左下角 - 薄荷绿 */}
      <div
        className="animate-float-fast absolute -left-8 bottom-32 h-28 w-28 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, oklch(0.85 0.06 165), transparent 70%)' }}
      />
      {/* 右下角 - 奶油黄 */}
      <div
        className="animate-float-slow absolute -right-20 bottom-16 h-44 w-44 rounded-full opacity-15"
        style={{ background: 'radial-gradient(circle, oklch(0.90 0.07 90), transparent 70%)' }}
      />
      {/* 中间偏右 - 小粉球 */}
      <div
        className="animate-float-medium absolute right-1/4 top-1/3 h-20 w-20 rounded-full opacity-10"
        style={{ background: 'radial-gradient(circle, oklch(0.82 0.08 30), transparent 70%)' }}
      />
    </div>
  );
}
