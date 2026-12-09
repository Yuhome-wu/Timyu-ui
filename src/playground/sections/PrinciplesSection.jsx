import { ArrowRight, Boxes, Layers, Palette, Sparkles, Wand2 } from 'lucide-react';

const QUICK_STATS = [
  {
    id: 'colors',
    count: '93+',
    label: '语义 Design Tokens',
    desc: '浅 / 深双色自动适配',
    icon: Palette,
    tone: { bg: 'var(--ds-accent-coral-soft)', fg: 'var(--ds-accent-coral)' },
  },
  {
    id: 'primitives',
    count: '30+',
    label: '基础与动效组件',
    desc: 'Shadcn · Magic UI · Iconify',
    icon: Boxes,
    tone: { bg: 'var(--ds-accent-teal-soft)', fg: 'var(--ds-accent-teal)' },
  },
  {
    id: 'patterns',
    count: '8',
    label: '业务组合模式',
    desc: '零业务耦合、直接传参复用',
    icon: Layers,
    tone: { bg: 'var(--ds-accent-blue-soft)', fg: 'var(--ds-accent-blue)' },
  },
  {
    id: 'backgrounds',
    count: '2',
    label: 'Background Studio',
    desc: '实时调参与一键导出 JSX',
    icon: Wand2,
    tone: { bg: 'var(--ds-accent-gold-soft)', fg: 'var(--ds-accent-gold)' },
  },
];

const PRINCIPLES = [
  {
    title: '01 · 纸面克制、内容先行',
    body: '清爽留白、1px 细边框与低透明度柔和阴影，让视线聚焦在核心数据、交互与产品内容本身。',
  },
  {
    title: '02 · 语义令牌、明暗双色',
    body: '所有颜色、圆角、阴影与间距统一收敛在 --ds-* 语义变量中，一套代码原生适配浅色与深色主题。',
  },
  {
    title: '03 · 业务解耦、开箱复用',
    body: '组件与演示数据彻底分离，所有组合模式与基础控件均可通过 props 快速接入新页面或新项目。',
  },
  {
    title: '04 · 克制动效、无障碍优先',
    body: '交互反馈保持干脆利落，图表、背景与微交互统一响应 prefers-reduced-motion 与键盘导航。',
  },
];

const STACK_TAGS = [
  'React 19',
  'Tailwind CSS v4',
  'Shadcn UI',
  'Magic UI',
  'React Bits',
  'Motion',
  'ECharts SVG',
  'Lucide & Iconify',
];

export default function PrinciplesSection({ onNavigate }) {
  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div
        className="rounded-[var(--ds-radius-card)] border p-6 sm:p-7"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{
          backgroundColor: 'var(--ds-accent-teal-soft)',
          color: 'var(--ds-accent-teal)',
        }}>
          <Sparkles className="size-3" />
          <span>TimYu&apos;ui · Personal UI Component Library</span>
        </div>

        <h1 className="mt-3.5 text-2xl font-bold tracking-tight sm:text-[28px]">
          个人可复用 UI 组件库与视觉体系
        </h1>
        <p
          className="mt-2 max-w-2xl text-sm leading-[1.65]"
          style={{ color: 'var(--ds-text-muted)' }}
        >
          收录日常设计与开发沉淀下来的色彩令牌、基础控件、组合模式、SVG 图表与动态背景组件。所有模块均支持浅/深色自适应与代码一键复制，方便在新项目中随时复用参考。
        </p>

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

        <div className="mt-6 flex flex-wrap gap-1.5 border-t pt-4" style={{ borderColor: 'var(--ds-border-default)' }}>
          {STACK_TAGS.map((tag) => (
            <span
              key={tag}
              className="rounded-md px-2 py-0.5 text-[11px]"
              style={{
                backgroundColor: 'var(--ds-surface-soft)',
                color: 'var(--ds-text-muted)',
                fontFamily: 'var(--ds-font-mono)',
              }}
            >
              {tag}
            </span>
          ))}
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
              <p className="mt-0.5 text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                {item.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Core Design Principles */}
      <div className="grid gap-4 md:grid-cols-2">
        {PRINCIPLES.map((p) => (
          <div
            key={p.title}
            className="rounded-[var(--ds-radius-card)] border p-5"
            style={{
              backgroundColor: 'var(--ds-surface-card)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            <h2 className="text-sm font-semibold">{p.title}</h2>
            <p
              className="mt-1.5 text-xs leading-[1.65]"
              style={{ color: 'var(--ds-text-muted)' }}
            >
              {p.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
