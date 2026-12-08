import { useState } from 'react';
import { LAYOUT_TOKENS, SURFACE_TOKENS } from '../../design-system/tokens/index.js';

const BREAKPOINT_PRESETS = [
  {
    id: 'desktop',
    label: '桌面 ≥ 1051px',
    width: '1280px 容器 / 1224px 内容',
    summaryCols: 'grid-cols-6',
    summaryCards: ['KPI 1 (1列)', 'KPI 2 (1列)', 'KPI 3 (1列)', 'KPI 4 (1列)', '宽卡 (跨 2 列)'],
    analyticsCols: 'grid-cols-3',
    detailCols: 'grid-cols-3',
  },
  {
    id: 'tablet',
    label: '平板 ≤ 1050px',
    width: '左右内距收紧至 16px',
    summaryCols: 'grid-cols-4',
    summaryCards: ['KPI 1', 'KPI 2', 'KPI 3', 'KPI 4', '宽卡 (整行 1 / -1)'],
    analyticsCols: 'grid-cols-[2fr_1fr]',
    detailCols: 'grid-cols-3',
  },
  {
    id: 'narrow',
    label: '窄屏 ≤ 800px',
    width: '分析区与详情区转为单列',
    summaryCols: 'grid-cols-4',
    summaryCards: ['KPI 1', 'KPI 2', 'KPI 3', 'KPI 4', '宽卡 (整行)'],
    analyticsCols: 'grid-cols-1',
    detailCols: 'grid-cols-1',
  },
  {
    id: 'mobile',
    label: '移动 ≤ 560px',
    width: '内距 12px · 栅格 gap 12px',
    summaryCols: 'grid-cols-2',
    summaryCards: ['KPI 1', 'KPI 2', 'KPI 3', 'KPI 4', '宽卡 (跨 2 列)'],
    analyticsCols: 'grid-cols-1',
    detailCols: 'grid-cols-1',
  },
];

export default function LayoutSection() {
  const [bpId, setBpId] = useState('desktop');
  const activeBp = BREAKPOINT_PRESETS.find((b) => b.id === bpId) || BREAKPOINT_PRESETS[0];

  return (
    <div className="space-y-6">
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h1 className="text-xl font-bold">05. 布局、响应式与表面系统</h1>
        <p className="mt-1.5 text-xs leading-[1.6]" style={{ color: 'var(--ds-text-muted)' }}>
          基于居中最大宽度 {LAYOUT_TOKENS.maxWidth}（有效内容区 {LAYOUT_TOKENS.contentWidth}）的无侧边栏三行网格模板，配合 4 级圆角、1px 细灰边与克制悬停阴影。
        </p>
      </div>

      {/* Interactive Breakpoint Simulator */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">交互式响应式栅格拓扑预览</h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              切换断点查看 3 行栅格（Summary / Analytics / Detail）的实时列数重排规则
            </p>
          </div>
          <div
            className="inline-flex flex-wrap gap-1 rounded-[var(--ds-radius-control)] p-1"
            style={{ backgroundColor: 'var(--ds-surface-pill)' }}
          >
            {BREAKPOINT_PRESETS.map((bp) => (
              <button
                key={bp.id}
                type="button"
                onClick={() => setBpId(bp.id)}
                className={`rounded-[var(--ds-radius-item)] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  bp.id === bpId ? 'bg-[var(--ds-surface-card)] shadow-2xs' : ''
                }`}
                style={{
                  color: bp.id === bpId ? 'var(--ds-text-primary)' : 'var(--ds-text-muted)',
                }}
              >
                {bp.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className="mt-4 space-y-3 rounded-[var(--ds-radius-inner)] border p-4"
          style={{
            borderColor: 'var(--ds-border-default)',
            backgroundColor: 'var(--ds-surface-soft)',
          }}
        >
          <p className="text-[11px] font-medium" style={{ color: 'var(--ds-accent-blue)' }}>
            当前断点特性：{activeBp.width}
          </p>

          {/* Row 1 */}
          <div className={`grid gap-2 ${activeBp.summaryCols}`}>
            {activeBp.summaryCards.map((label, idx) => {
              const isWide = idx === 4;
              const spanClass =
                isWide && bpId === 'desktop'
                  ? 'col-span-2'
                  : isWide && (bpId === 'tablet' || bpId === 'narrow' || bpId === 'mobile')
                  ? 'col-span-full'
                  : '';
              return (
                <div
                  key={label}
                  className={`flex h-14 items-center justify-center rounded-[var(--ds-radius-control)] border text-[11px] font-medium ${spanClass}`}
                  style={{
                    borderColor: 'var(--ds-border-default)',
                    backgroundColor: 'var(--ds-surface-card)',
                  }}
                >
                  {label}
                </div>
              );
            })}
          </div>

          {/* Row 2 */}
          <div className={`grid gap-2 ${activeBp.analyticsCols}`}>
            <div
              className={`flex h-16 items-center justify-center rounded-[var(--ds-radius-control)] border text-[11px] font-medium ${
                bpId === 'desktop' ? 'col-span-2' : ''
              }`}
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-accent-teal-soft)',
                color: 'var(--ds-accent-teal)',
              }}
            >
              主分析组合卡（62:38 内部 1px 分隔）
            </div>
            <div
              className="flex h-16 items-center justify-center rounded-[var(--ds-radius-control)] border text-[11px] font-medium"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-card)',
              }}
            >
              辅助指标列表卡
            </div>
          </div>

          {/* Row 3 */}
          <div className={`grid gap-2 ${activeBp.detailCols}`}>
            {['详情卡 A (最小高 452px)', '详情卡 B (交互表单)', '详情卡 C (状态进度)'].map((c) => (
              <div
                key={c}
                className="flex h-16 items-center justify-center rounded-[var(--ds-radius-control)] border text-[11px] font-medium"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-card)',
                }}
              >
                {c}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Radius, Shadow & Z-Index */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section
          className="rounded-[var(--ds-radius-card)] border p-5"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <h2 className="text-sm font-semibold">圆角体系（Radius Tokens）</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Object.entries(SURFACE_TOKENS.radius).map(([key, val]) => (
              <div
                key={key}
                className="flex flex-col items-center gap-2 rounded-[var(--ds-radius-inner)] border p-3"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <div
                  className="size-12 border-2"
                  style={{
                    borderRadius: val,
                    borderColor: 'var(--ds-accent-teal)',
                    backgroundColor: 'var(--ds-accent-teal-soft)',
                  }}
                />
                <code className="text-[11px] font-semibold" style={{ fontFamily: 'var(--ds-font-mono)' }}>
                  --ds-radius-{key}
                </code>
                <span className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                  {val}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section
          className="rounded-[var(--ds-radius-card)] border p-5"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <h2 className="text-sm font-semibold">阴影与层级（Shadow & Z-Index）</h2>
          <div className="mt-3 space-y-2.5">
            {[
              { name: '静态外卡（已有事实）', token: '--ds-shadow-none', shadow: SURFACE_TOKENS.shadow.none },
              { name: '卡片悬停抬升（已有事实）', token: '--ds-shadow-card-hover', shadow: SURFACE_TOKENS.shadow.cardHover },
              { name: '浮层菜单 / Popover（已有事实）', token: '--ds-shadow-popover', shadow: SURFACE_TOKENS.shadow.popover },
              { name: '搜索定位焦点环（已有事实）', token: '--ds-shadow-focus-ring', shadow: SURFACE_TOKENS.shadow.focusRing },
            ].map((s) => (
              <div
                key={s.token}
                className="flex items-center justify-between rounded-[var(--ds-radius-inner)] border px-3.5 py-2.5 text-xs"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-card)',
                  boxShadow: s.shadow,
                }}
              >
                <span className="font-medium">{s.name}</span>
                <code className="text-[11px]" style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-muted)' }}>
                  {s.token}
                </code>
              </div>
            ))}
          </div>
          <div
            className="mt-4 flex flex-wrap gap-2 border-t pt-3 text-[11px]"
            style={{ borderColor: 'var(--ds-border-default)', color: 'var(--ds-text-muted)' }}
          >
            <span className="font-semibold" style={{ color: 'var(--ds-text-primary)' }}>
              建议新增 Z-Index：
            </span>
            {Object.entries(SURFACE_TOKENS.zIndex).map(([k, v]) => (
              <code
                key={k}
                className="rounded px-1.5 py-0.5"
                style={{
                  backgroundColor: 'var(--ds-surface-pill)',
                  fontFamily: 'var(--ds-font-mono)',
                }}
              >
                {k}: {v}
              </code>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
