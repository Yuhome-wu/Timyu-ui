import { LAYOUT_TOKENS, SPACING_TOKENS } from '../../design-system/tokens/index.js';

/*
 * AI-NOTE:
 * - Core 4px rhythm scale: --ds-space-1..7 (4px–28px) + extended large spacing --ds-space-8/10/12 (32px–48px).
 */

const ALL_SPACES = [
  ...Object.entries(SPACING_TOKENS.scale).map(([k, v]) => ({
    token: `--ds-space-${k}`,
    px: parseInt(v, 10),
    value: v,
    accent: 'var(--ds-accent-teal)',
  })),
  ...Object.entries(SPACING_TOKENS.suggestedExtended).map(([k, v]) => ({
    token: `--ds-space-${k}`,
    px: parseInt(v, 10),
    value: v,
    accent: 'var(--ds-accent-coral)',
  })),
];

const COMPONENT_DIMENSIONS = [
  { label: '顶部工具栏高度', value: LAYOUT_TOKENS.toolbarMinHeight },
  { label: '桌面卡片内距', value: LAYOUT_TOKENS.cardPadding },
  { label: '常规图标盒', value: `${LAYOUT_TOKENS.iconBoxSize} × ${LAYOUT_TOKENS.iconBoxSize}` },
  { label: '紧凑图标盒', value: `${LAYOUT_TOKENS.iconBoxSmSize} × ${LAYOUT_TOKENS.iconBoxSmSize}` },
  { label: '工具栏按钮区', value: `${LAYOUT_TOKENS.toolbarToolSize} × ${LAYOUT_TOKENS.toolbarToolSize}` },
  { label: '图标尺寸 / 描边', value: `${LAYOUT_TOKENS.iconSize} / ${LAYOUT_TOKENS.iconStroke}` },
  { label: '紧凑列表行高', value: LAYOUT_TOKENS.rowMinHeight.campaign },
  { label: '舒适列表行高', value: LAYOUT_TOKENS.rowMinHeight.vehicle },
  { label: '内嵌行最小高', value: LAYOUT_TOKENS.rowMinHeight.report },
];

export default function SpacingSection() {
  return (
    <div className="space-y-6">
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h1 className="text-xl font-bold">04. 间距系统</h1>
      </div>

      {/* Balanced 2-Column Bento: Spacing Ruler + Component Dimensions */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* Left: Unified Visual Spacing Ruler */}
        <section
          className="rounded-[var(--ds-radius-card)] border p-5"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold">4px 基准步进刻度</h2>
            <span
              className="rounded-full px-2 py-0.5 text-[11px]"
              style={{
                backgroundColor: 'var(--ds-surface-pill)',
                color: 'var(--ds-text-muted)',
                fontFamily: 'var(--ds-font-mono)',
              }}
            >
              4px → 48px
            </span>
          </div>

          <div className="space-y-2">
            {ALL_SPACES.map((s) => (
              <div
                key={s.token}
                className="grid grid-cols-[120px_48px_minmax(0,1fr)] items-center gap-3 rounded-[var(--ds-radius-control)] border px-3 py-2"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-soft)',
                }}
              >
                <code className="text-xs font-semibold" style={{ fontFamily: 'var(--ds-font-mono)' }}>
                  {s.token}
                </code>
                <span
                  className="text-xs font-semibold"
                  style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-accent-blue)' }}
                >
                  {s.value}
                </span>
                <div className="flex items-center">
                  <div
                    className="h-2.5 rounded-full"
                    style={{
                      width: `${Math.min(100, (s.px / 48) * 100)}%`,
                      minWidth: '8px',
                      backgroundColor: s.accent,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Component Dimensions 3x3 Bento */}
        <section
          className="rounded-[var(--ds-radius-card)] border p-5"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <h2 className="mb-4 text-sm font-semibold">组件体量与密度规格</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-2">
            {COMPONENT_DIMENSIONS.map((d) => (
              <div
                key={d.label}
                className="flex flex-col justify-between rounded-[var(--ds-radius-inner)] border p-3.5"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-soft)',
                }}
              >
                <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                  {d.label}
                </p>
                <p
                  className="mt-2 text-base font-bold"
                  style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-primary)' }}
                >
                  {d.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
