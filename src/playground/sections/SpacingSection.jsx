import { LAYOUT_TOKENS, SPACING_TOKENS } from '../../design-system/tokens/index.js';

const FACT_SPACES = Object.entries(SPACING_TOKENS.scale).map(([k, v]) => ({
  token: `--ds-space-${k}`,
  px: parseInt(v, 10),
  value: v,
  usage: {
    1: '极紧间距：图标与文字、行内微调',
    2: '紧凑间距：徽章水平内距、选项间隙、列表行间隔',
    3: '中小间距：报表项间距、营销行图标间距、移动端边距',
    4: '标准栅格间距：卡片网格 gap、区块垂直间距、平板边距',
    5: '卡片标准内距：外卡 padding (20px)、工具栏水平内距',
    6: '区块呼吸间距：文档分区与表单组间隔',
    7: '桌面容器水平留白：.dashboard padding-inline (28px)',
  }[k],
}));

const SUGGESTED_SPACES = Object.entries(SPACING_TOKENS.suggestedExtended).map(([k, v]) => ({
  token: `--ds-space-${k}`,
  px: parseInt(v, 10),
  value: v,
  usage: {
    8: '建议新增：文档站大型分节间距',
    10: '建议新增：落地页 Hero 区块留白',
    12: '建议新增：超大展示区上下留白',
  }[k],
}));

const COMPONENT_DIMENSIONS = [
  { label: '顶部工具栏最小高度', value: LAYOUT_TOKENS.toolbarMinHeight, status: '已有事实' },
  { label: '桌面卡片标准内距', value: LAYOUT_TOKENS.cardPadding, status: '已有事实' },
  { label: '常规图标盒 (icon-box)', value: `${LAYOUT_TOKENS.iconBoxSize} × ${LAYOUT_TOKENS.iconBoxSize}`, status: '已有事实' },
  { label: '紧凑列表图标盒', value: `${LAYOUT_TOKENS.iconBoxSmSize} × ${LAYOUT_TOKENS.iconBoxSmSize}`, status: '已有事实' },
  { label: '工具栏图标按钮区', value: `${LAYOUT_TOKENS.toolbarToolSize} × ${LAYOUT_TOKENS.toolbarToolSize}`, status: '已有事实' },
  { label: '标准线性图标尺寸 / 描边', value: `${LAYOUT_TOKENS.iconSize} / stroke ${LAYOUT_TOKENS.iconStroke}`, status: '已有事实' },
  { label: '紧凑列表行高 (campaign / earning)', value: LAYOUT_TOKENS.rowMinHeight.campaign, status: '已有事实' },
  { label: '舒适列表行高 (vehicle)', value: LAYOUT_TOKENS.rowMinHeight.vehicle, status: '已有事实' },
  { label: '内嵌报表行最小高度', value: LAYOUT_TOKENS.rowMinHeight.report, status: '已有事实' },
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
        <h1 className="text-xl font-bold">04. 间距系统（4px 基准节奏）</h1>
        <p className="mt-1.5 text-xs leading-[1.6]" style={{ color: 'var(--ds-text-muted)' }}>
          基础间距严格遵循 4px 步进；下表将「已有设计事实（4px–28px）」与「建议新增（32px–48px）」分离呈现，避免混淆。
        </p>
      </div>

      {/* Existing Facts */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">基础步进刻度（已有设计事实）</h2>
          <span
            className="rounded-full px-2 py-0.5 text-[11px]"
            style={{ backgroundColor: 'var(--ds-accent-teal-soft)', color: 'var(--ds-accent-teal)' }}
          >
            mirror synced · --space-1..7
          </span>
        </div>
        <div className="space-y-2.5">
          {FACT_SPACES.map((s) => (
            <div
              key={s.token}
              className="grid grid-cols-1 items-center gap-2 rounded-[var(--ds-radius-control)] border px-3 py-2 sm:grid-cols-[150px_60px_140px_1fr]"
              style={{ borderColor: 'var(--ds-border-default)' }}
            >
              <code className="text-xs font-semibold" style={{ fontFamily: 'var(--ds-font-mono)' }}>
                {s.token}
              </code>
              <span className="text-xs font-semibold" style={{ color: 'var(--ds-accent-blue)' }}>
                {s.value}
              </span>
              <div className="flex items-center">
                <div
                  className="h-3 rounded-xs"
                  style={{
                    width: `${s.px * 4}px`,
                    backgroundColor: 'var(--ds-accent-teal)',
                  }}
                />
              </div>
              <span className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                {s.usage}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Suggested Extended */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">扩展大间距（建议新增）</h2>
          <span
            className="rounded-full px-2 py-0.5 text-[11px]"
            style={{ backgroundColor: 'var(--ds-accent-blue-soft)', color: 'var(--ds-accent-blue)' }}
          >
            V1.0 Suggested
          </span>
        </div>
        <div className="space-y-2.5">
          {SUGGESTED_SPACES.map((s) => (
            <div
              key={s.token}
              className="grid grid-cols-1 items-center gap-2 rounded-[var(--ds-radius-control)] border px-3 py-2 sm:grid-cols-[150px_60px_200px_1fr]"
              style={{ borderColor: 'var(--ds-border-default)' }}
            >
              <code className="text-xs font-semibold" style={{ fontFamily: 'var(--ds-font-mono)' }}>
                {s.token}
              </code>
              <span className="text-xs font-semibold" style={{ color: 'var(--ds-accent-blue)' }}>
                {s.value}
              </span>
              <div className="flex items-center">
                <div
                  className="h-3 rounded-xs"
                  style={{
                    width: `${s.px * 3.5}px`,
                    backgroundColor: 'var(--ds-accent-coral)',
                  }}
                />
              </div>
              <span className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                {s.usage}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Component Dimensions */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h2 className="text-sm font-semibold">关键组件体量与密度规格</h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {COMPONENT_DIMENSIONS.map((d) => (
            <div
              key={d.label}
              className="rounded-[var(--ds-radius-inner)] border p-3"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
              }}
            >
              <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                {d.label}
              </p>
              <p
                className="mt-1 text-sm font-bold"
                style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-primary)' }}
              >
                {d.value}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
