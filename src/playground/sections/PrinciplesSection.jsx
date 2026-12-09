import { ArrowRight, Boxes, Layers, Palette, Wand2 } from 'lucide-react';

/*
 * AI-READABLE DESIGN PRINCIPLES (hidden from visual UI showcase):
 * 1. 纸面克制、内容先行：清爽留白、1px 细边框与低透明度柔和阴影，让视线聚焦在核心数据、交互与产品内容本身。
 * 2. 语义令牌、明暗双色：所有颜色、圆角、阴影与间距统一收敛在 --ds-* 语义变量中，一套代码原生适配浅色与深色主题。
 * 3. 业务解耦、开箱复用：组件与演示数据彻底分离，所有组合模式与基础控件均可通过 props 快速接入新页面或新项目。
 * 4. 克制动效、无障碍优先：交互反馈保持干脆利落，图表、背景与微交互统一响应 prefers-reduced-motion 与键盘导航。
 * Stack: React 19 · Tailwind CSS v4 · Shadcn UI · Magic UI · React Bits · Motion · ECharts SVG · Lucide & Iconify.
 */

const QUICK_STATS = [
  {
    id: 'colors',
    count: '93+',
    label: 'Design Tokens',
    icon: Palette,
    tone: { bg: 'var(--ds-accent-coral-soft)', fg: 'var(--ds-accent-coral)' },
  },
  {
    id: 'primitives',
    count: '30+',
    label: '基础与动效组件',
    icon: Boxes,
    tone: { bg: 'var(--ds-accent-teal-soft)', fg: 'var(--ds-accent-teal)' },
  },
  {
    id: 'patterns',
    count: '12',
    label: '组合组件',
    icon: Layers,
    tone: { bg: 'var(--ds-accent-blue-soft)', fg: 'var(--ds-accent-blue)' },
  },
  {
    id: 'backgrounds',
    count: '2',
    label: 'Background Studio',
    icon: Wand2,
    tone: { bg: 'var(--ds-accent-gold-soft)', fg: 'var(--ds-accent-gold)' },
  },
];

export default function PrinciplesSection({ onNavigate }) {
  return (
    <div className="space-y-6">
      {/* Clean Hero */}
      <div
        className="rounded-[var(--ds-radius-card)] border p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h1 className="text-2xl font-bold tracking-tight sm:text-[30px]">
          TimYu&apos;ui
        </h1>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('primitives')}
            className="inline-flex items-center gap-1.5 rounded-[var(--ds-radius-control)] px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: 'var(--ds-text-primary)',
              color: 'var(--ds-text-inverse)',
            }}
          >
            <span>浏览基础组件</span>
            <ArrowRight className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('patterns')}
            className="inline-flex items-center gap-1.5 rounded-[var(--ds-radius-control)] border px-4 py-2 text-xs font-semibold transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
            style={{
              borderColor: 'var(--ds-border-default)',
              color: 'var(--ds-text-primary)',
            }}
          >
            <span>查看组合组件</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('backgrounds')}
            className="inline-flex items-center gap-1.5 rounded-[var(--ds-radius-control)] border px-4 py-2 text-xs font-semibold transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
            style={{
              borderColor: 'var(--ds-border-default)',
              color: 'var(--ds-text-primary)',
            }}
          >
            <Wand2 className="size-3.5" style={{ color: 'var(--ds-accent-teal)' }} />
            <span>Background Studio</span>
          </button>
        </div>
      </div>

      {/* Quick Jump Asset Tiles */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_STATS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="group rounded-[var(--ds-radius-card)] border p-5 text-left transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-[var(--ds-border-hover)] hover:shadow-[var(--ds-shadow-card-hover)] cursor-pointer"
              style={{
                backgroundColor: 'var(--ds-surface-card)',
                borderColor: 'var(--ds-border-default)',
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="grid size-9 place-items-center rounded-[var(--ds-radius-control)]"
                  style={{ backgroundColor: item.tone.bg, color: item.tone.fg }}
                >
                  <Icon className="size-4" strokeWidth={1.7} />
                </span>
                <ArrowRight
                  className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  style={{ color: 'var(--ds-text-muted)' }}
                />
              </div>
              <p className="mt-4 text-2xl font-bold tracking-tight">{item.count}</p>
              <p className="mt-1 text-xs font-semibold">{item.label}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
