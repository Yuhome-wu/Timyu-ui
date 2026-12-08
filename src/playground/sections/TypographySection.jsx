import { TYPOGRAPHY_TOKENS } from '../../design-system/tokens/index.js';
import { TYPE_SPECIMEN_FIXTURES } from '../../design-system/fixtures/components.fixtures.js';

const TYPE_SCALE_ROWS = TYPE_SPECIMEN_FIXTURES.map((item) => ({
  ...item,
  size: TYPOGRAPHY_TOKENS.fontSize[item.sizeKey],
}));

export default function TypographySection() {
  return (
    <div className="space-y-6">
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h1 className="text-xl font-bold">03. 字体排版与等宽数字</h1>
        <p className="mt-1.5 text-xs leading-[1.6]" style={{ color: 'var(--ds-text-muted)' }}>
          遵循决策 5：保留本地自托管{' '}
          <code style={{ fontFamily: 'var(--ds-font-mono)' }}>maple-medium.woff2</code>{' '}
          （2.41 MB）作为首选字体，外链 Google Fonts{' '}
          <code style={{ fontFamily: 'var(--ds-font-mono)' }}>Inter + Noto Sans SC</code>{' '}
          作为网络回退，并全局启用{' '}
          <code style={{ fontFamily: 'var(--ds-font-mono)' }}>font-variant-numeric: tabular-nums</code>。
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div
            className="rounded-[var(--ds-radius-inner)] border p-4"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-soft)',
            }}
          >
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--ds-accent-teal-soft)',
                color: 'var(--ds-accent-teal)',
              }}
            >
              已有设计事实 · Sans 字体栈
            </span>
            <p className="mt-2.5 text-lg font-semibold">
              Maple Medium 简体中文与 0123456789 混排示例
            </p>
            <p
              className="mt-1.5 break-all text-[11px]"
              style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-muted)' }}
            >
              {TYPOGRAPHY_TOKENS.fontFamily.sans}
            </p>
          </div>

          <div
            className="rounded-[var(--ds-radius-inner)] border p-4"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-soft)',
            }}
          >
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--ds-accent-blue-soft)',
                color: 'var(--ds-accent-blue)',
              }}
            >
              建议新增 · Mono 代码字体栈
            </span>
            <p
              className="mt-2.5 text-sm font-medium"
              style={{ fontFamily: 'var(--ds-font-mono)' }}
            >
              const radius = &apos;var(--ds-radius-card)&apos;;
            </p>
            <p
              className="mt-1.5 break-all text-[11px]"
              style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-muted)' }}
            >
              {TYPOGRAPHY_TOKENS.fontFamily.mono}
            </p>
          </div>
        </div>
      </div>

      {/* Type Scale Table */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h2 className="text-sm font-semibold">字阶与行高实景预览</h2>
        <div className="mt-4 divide-y" style={{ borderColor: 'var(--ds-border-default)' }}>
          {TYPE_SCALE_ROWS.map((row) => (
            <div
              key={row.token}
              className="grid grid-cols-1 items-center gap-2 py-3.5 md:grid-cols-[200px_1fr_200px]"
            >
              <div>
                <p className="text-xs font-semibold" style={{ fontFamily: 'var(--ds-font-mono)' }}>
                  {row.token}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                  {row.size} · w{row.weight} · lh {row.lh}
                </p>
              </div>
              <div
                style={{
                  fontSize: row.size,
                  fontWeight: Number(row.weight.split('/')[0]),
                  lineHeight: Number(row.lh),
                }}
              >
                {row.sample}
              </div>
              <p className="text-xs md:text-right" style={{ color: 'var(--ds-text-muted)' }}>
                {row.role}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Tabular Nums Comparison */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h2 className="text-sm font-semibold">等宽数字对齐（tabular-nums）</h2>
        <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-muted)' }}>
          数据卡片、列表右对齐数值与 NumberTicker 滚动计数必须启用 tabular-nums，避免数值变动引起列宽抖动。
        </p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div
            className="rounded-[var(--ds-radius-inner)] border p-4"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <p className="mb-2 text-[11px] font-semibold" style={{ color: 'var(--ds-accent-teal)' }}>
              已启用 tabular-nums（推荐）
            </p>
            <div className="space-y-1 text-right text-sm font-semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <div>11,111.11</div>
              <div>88,888.88</div>
              <div>14,250.00</div>
            </div>
          </div>
          <div
            className="rounded-[var(--ds-radius-inner)] border p-4"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <p className="mb-2 text-[11px] font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
              未启用 proportional-nums（对比）
            </p>
            <div
              className="space-y-1 text-right text-sm font-semibold"
              style={{ fontVariantNumeric: 'proportional-nums', fontFamily: 'Inter, sans-serif' }}
            >
              <div>11,111.11</div>
              <div>88,888.88</div>
              <div>14,250.00</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
