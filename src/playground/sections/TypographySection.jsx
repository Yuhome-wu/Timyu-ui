import { TYPOGRAPHY_TOKENS } from '../../design-system/tokens/index.js';
import { TYPE_SPECIMEN_FIXTURES } from '../../design-system/fixtures/components.fixtures.js';
import { getSectionTitle } from '../docSections.js';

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
    <div className="space-y-[var(--ds-space-5)]">
      <h1
        className="font-bold tracking-tight"
        style={{ fontSize: 'var(--ds-font-metric)' }}
      >
        {getSectionTitle('typography')}
      </h1>

      {/* Row 1: 3-Column Bento Specimens (Sans / Mono / Tabular Nums) */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-[var(--ds-space-4)] lg:grid-cols-[repeat(3,minmax(0,1fr))]">
        {/* Sans */}
        <section
          className="flex min-w-0 flex-col justify-between rounded-[var(--ds-radius-card)] border p-[var(--ds-space-5)]"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <span
            className="w-fit rounded-[var(--ds-radius-pill)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] font-semibold"
            style={{
              backgroundColor: 'var(--ds-accent-teal-soft)',
              color: 'var(--ds-text-subtle)',
              fontSize: 'var(--ds-font-xs)',
            }}
          >
            Sans · Maple Medium
          </span>
          <div className="my-[var(--ds-space-5)]">
            <p
              className="font-bold tracking-tight"
              style={{ fontSize: 'var(--ds-font-large)' }}
            >
              Aa 永
            </p>
            <p
              className="mt-[var(--ds-space-2)] font-medium"
              style={{ fontSize: 'var(--ds-font-body)' }}
            >
              简体中文与 0123456789 混排
            </p>
          </div>
          <p
            className="truncate"
            style={{
              fontFamily: 'var(--ds-font-mono)',
              fontSize: 'var(--ds-font-xs)',
              color: 'var(--ds-text-muted)',
            }}
          >
            --ds-font-sans
          </p>
        </section>

        {/* Mono */}
        <section
          className="flex min-w-0 flex-col justify-between rounded-[var(--ds-radius-card)] border p-[var(--ds-space-5)]"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <span
            className="w-fit rounded-[var(--ds-radius-pill)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] font-semibold"
            style={{
              backgroundColor: 'var(--ds-accent-blue-soft)',
              color: 'var(--ds-text-subtle)',
              fontSize: 'var(--ds-font-xs)',
            }}
          >
            Mono · 等宽代码
          </span>
          <div className="my-[var(--ds-space-5)]" style={{ fontFamily: 'var(--ds-font-mono)' }}>
            <p
              className="font-bold tracking-tight"
              style={{ fontSize: 'var(--ds-font-large)' }}
            >
              01 {}
            </p>
            <p className="mt-[var(--ds-space-2)]" style={{ fontSize: 'var(--ds-font-sm)' }}>
              const token = &apos;--ds-radius-card&apos;;
            </p>
          </div>
          <p
            className="truncate"
            style={{
              fontFamily: 'var(--ds-font-mono)',
              fontSize: 'var(--ds-font-xs)',
              color: 'var(--ds-text-muted)',
            }}
          >
            --ds-font-mono
          </p>
        </section>

        {/* Tabular Nums Comparison */}
        <section
          className="flex min-w-0 flex-col justify-between rounded-[var(--ds-radius-card)] border p-[var(--ds-space-5)]"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <span
            className="w-fit rounded-[var(--ds-radius-pill)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] font-semibold"
            style={{
              backgroundColor: 'var(--ds-accent-coral-soft)',
              color: 'var(--ds-text-subtle)',
              fontSize: 'var(--ds-font-xs)',
            }}
          >
            Tabular Nums 对齐
          </span>
          <div className="my-[var(--ds-space-4)] grid grid-cols-2 gap-[var(--ds-space-3)]">
            <div
              className="min-w-0 rounded-[var(--ds-radius-inner)] border p-[var(--ds-space-3)]"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
              }}
            >
              <p
                className="mb-[var(--ds-space-2)] font-semibold"
                style={{ fontSize: 'var(--ds-font-ring)', color: 'var(--ds-text-subtle)' }}
              >
                tabular
              </p>
              <div
                className="space-y-[var(--ds-space-1)] text-right font-semibold"
                style={{
                  fontSize: 'var(--ds-font-sm)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                <div>11,111.11</div>
                <div>88,888.88</div>
                <div>14,250.00</div>
              </div>
            </div>
            <div
              className="min-w-0 rounded-[var(--ds-radius-inner)] border p-[var(--ds-space-3)]"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
              }}
            >
              <p
                className="mb-[var(--ds-space-2)] font-semibold"
                style={{ fontSize: 'var(--ds-font-ring)', color: 'var(--ds-text-muted)' }}
              >
                proportional
              </p>
              <div
                className="space-y-[var(--ds-space-1)] text-right font-semibold"
                style={{
                  fontSize: 'var(--ds-font-sm)',
                  fontVariantNumeric: 'proportional-nums',
                  fontFamily: 'var(--ds-font-prose)',
                }}
              >
                <div>11,111.11</div>
                <div>88,888.88</div>
                <div>14,250.00</div>
              </div>
            </div>
          </div>
          <p
            style={{
              fontFamily: 'var(--ds-font-mono)',
              fontSize: 'var(--ds-font-xs)',
              color: 'var(--ds-text-muted)',
            }}
          >
            font-variant-numeric: tabular-nums
          </p>
        </section>
      </div>

      {/* Row 2: Type Scale Bento Grid */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-[var(--ds-space-5)]"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h2
          className="mb-[var(--ds-space-4)] font-semibold"
          style={{ fontSize: 'var(--ds-font-body)' }}
        >
          字阶矩阵
        </h2>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-[var(--ds-space-3)] md:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))]">
          {TYPE_SCALE_CARDS.map((row) => (
            <div
              key={row.token}
              className="flex min-w-0 flex-col justify-between rounded-[var(--ds-radius-inner)] border p-[var(--ds-space-4)]"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-[var(--ds-space-2)]">
                <code
                  className="min-w-0 break-words font-semibold"
                  style={{
                    fontFamily: 'var(--ds-font-mono)',
                    fontSize: 'var(--ds-font-xs)',
                    color: 'var(--ds-text-primary)',
                  }}
                >
                  {row.token}
                </code>
                <span
                  className="shrink-0 rounded-[var(--ds-radius-pill)] px-[var(--ds-space-2)] py-[var(--ds-space-1)]"
                  style={{
                    backgroundColor: 'var(--ds-surface-pill)',
                    color: 'var(--ds-text-muted)',
                    fontFamily: 'var(--ds-font-mono)',
                    fontSize: 'var(--ds-font-ring)',
                  }}
                >
                  {row.size}
                </span>
              </div>

              <div
                className="my-[var(--ds-space-4)] truncate"
                style={{
                  fontSize: `var(${row.token})`,
                  fontWeight: Number(row.weight.split('/')[0]),
                  lineHeight: Number(row.lh),
                }}
              >
                {row.sample}
              </div>

              <p
                style={{
                  fontFamily: 'var(--ds-font-mono)',
                  fontSize: 'var(--ds-font-xs)',
                  color: 'var(--ds-text-muted)',
                }}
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
