import { TYPOGRAPHY_TOKENS } from '../../design-system/tokens/index.js';
import { TYPE_SPECIMEN_FIXTURES } from '../../design-system/fixtures/components.fixtures.js';

/*
 * AI-NOTE:
 * - Primary sans font: local self-hosted `maple-medium.woff2` (2.41 MB) with Inter / Noto Sans SC fallback.
 * - Global `font-variant-numeric: tabular-nums` enforced on KPIs, tables, and counters.
 */

const TYPE_SCALE_CARDS = TYPE_SPECIMEN_FIXTURES.map((item) => ({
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
        <h1 className="text-xl font-bold">03. 字体排版</h1>
      </div>

      {/* Row 1: 3-Column Bento Specimens (Sans / Mono / Tabular Nums) */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Sans */}
        <section
          className="flex flex-col justify-between rounded-[var(--ds-radius-card)] border p-5"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <span
            className="w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--ds-accent-teal-soft)',
              color: 'var(--ds-accent-teal)',
            }}
          >
            Sans · Maple Medium
          </span>
          <div className="my-5">
            <p className="text-4xl font-bold tracking-tight">Aa 永</p>
            <p className="mt-2 text-sm font-medium">简体中文与 0123456789 混排</p>
          </div>
          <p
            className="truncate text-[11px]"
            style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-muted)' }}
          >
            --ds-font-sans
          </p>
        </section>

        {/* Mono */}
        <section
          className="flex flex-col justify-between rounded-[var(--ds-radius-card)] border p-5"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <span
            className="w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--ds-accent-blue-soft)',
              color: 'var(--ds-accent-blue)',
            }}
          >
            Mono · 等宽代码
          </span>
          <div className="my-5" style={{ fontFamily: 'var(--ds-font-mono)' }}>
            <p className="text-4xl font-bold tracking-tight">01 {}</p>
            <p className="mt-2 text-xs">const token = &apos;--ds-radius-card&apos;;</p>
          </div>
          <p
            className="truncate text-[11px]"
            style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-muted)' }}
          >
            --ds-font-mono
          </p>
        </section>

        {/* Tabular Nums Comparison */}
        <section
          className="flex flex-col justify-between rounded-[var(--ds-radius-card)] border p-5"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <span
            className="w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--ds-accent-coral-soft)',
              color: 'var(--ds-accent-coral)',
            }}
          >
            Tabular Nums 对齐
          </span>
          <div className="my-4 grid grid-cols-2 gap-2.5">
            <div
              className="rounded-[var(--ds-radius-inner)] border p-3"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
              }}
            >
              <p className="mb-1.5 text-[10px] font-semibold" style={{ color: 'var(--ds-accent-teal)' }}>
                tabular
              </p>
              <div className="space-y-0.5 text-right text-xs font-semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>
                <div>11,111.11</div>
                <div>88,888.88</div>
                <div>14,250.00</div>
              </div>
            </div>
            <div
              className="rounded-[var(--ds-radius-inner)] border p-3"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
              }}
            >
              <p className="mb-1.5 text-[10px] font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                proportional
              </p>
              <div
                className="space-y-0.5 text-right text-xs font-semibold"
                style={{ fontVariantNumeric: 'proportional-nums', fontFamily: 'Inter, sans-serif' }}
              >
                <div>11,111.11</div>
                <div>88,888.88</div>
                <div>14,250.00</div>
              </div>
            </div>
          </div>
          <p
            className="text-[11px]"
            style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-muted)' }}
          >
            font-variant-numeric: tabular-nums
          </p>
        </section>
      </div>

      {/* Row 2: Type Scale Bento Grid */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h2 className="mb-4 text-sm font-semibold">字阶矩阵</h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {TYPE_SCALE_CARDS.map((row) => (
            <div
              key={row.token}
              className="flex flex-col justify-between rounded-[var(--ds-radius-inner)] border p-4"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <code
                  className="text-[11px] font-semibold"
                  style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-accent-teal)' }}
                >
                  {row.token}
                </code>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px]"
                  style={{
                    backgroundColor: 'var(--ds-surface-pill)',
                    color: 'var(--ds-text-muted)',
                    fontFamily: 'var(--ds-font-mono)',
                  }}
                >
                  {row.size}
                </span>
              </div>

              <div
                className="my-4 truncate"
                style={{
                  fontSize: row.size,
                  fontWeight: Number(row.weight.split('/')[0]),
                  lineHeight: Number(row.lh),
                }}
              >
                {row.sample}
              </div>

              <p
                className="text-[11px]"
                style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-muted)' }}
              >
                w{row.weight} · lh {row.lh}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
