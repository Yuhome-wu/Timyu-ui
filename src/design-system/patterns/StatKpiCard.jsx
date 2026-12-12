import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { MagicCard } from '@/components/ui/magic-card';
import { NumberTicker } from '@/components/ui/number-ticker';

const TONE_MAP = {
  coral: { fg: 'var(--ds-accent-coral)', bg: 'var(--ds-accent-coral-soft)' },
  teal: { fg: 'var(--ds-accent-teal)', bg: 'var(--ds-accent-teal-soft)' },
  blue: { fg: 'var(--ds-accent-blue)', bg: 'var(--ds-accent-blue-soft)' },
  gold: { fg: 'var(--ds-accent-gold)', bg: 'var(--ds-accent-gold-soft)' },
  neutral: { fg: 'var(--ds-text-subtle)', bg: 'var(--ds-surface-pill)' },
};

/**
 * Reusable KPI Summary Card Pattern (Light V1.0 Canonical).
 * Zero domain-specific copy or hardcoded metrics; supply data via props/fixtures.
 *
 * @param {Object} props
 * @param {import('react').ReactNode} [props.icon]
 * @param {'coral' | 'teal' | 'blue' | 'gold' | 'neutral'} [props.tone='neutral']
 * @param {number | string} props.value
 * @param {string} [props.prefix]
 * @param {string} [props.suffix]
 * @param {number} [props.decimalPlaces=0]
 * @param {boolean} [props.animated=false]
 * @param {string} props.label
 * @param {string} [props.period]
 * @param {{ text: string, direction?: 'up' | 'down' | 'flat' }} [props.trend]
 * @param {boolean} [props.spotlight=false] 开启卡片内部聚光，边框始终保持中性色
 * @param {() => void} [props.onClick]
 * @param {string} [props.className]
 */
export default function StatKpiCard({
  icon,
  tone = 'neutral',
  value,
  prefix = '',
  suffix = '',
  decimalPlaces = 0,
  animated = false,
  label,
  period,
  trend,
  spotlight = false,
  onClick,
  className = '',
}) {
  const colors = TONE_MAP[tone] || TONE_MAP.neutral;
  const TrendIcon =
    trend?.direction === 'up'
      ? ArrowUpRight
      : trend?.direction === 'down'
      ? ArrowDownRight
      : Minus;

  const contentBody = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span
          className="grid size-9 shrink-0 place-items-center rounded-[var(--ds-radius-control)]"
          style={{ color: colors.fg, backgroundColor: colors.bg }}
        >
          {icon}
        </span>
        {trend ? (
          <span
            className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium"
            style={{ color: 'var(--ds-text-primary)' }}
          >
            <span>{trend.text}</span>
            <TrendIcon className="size-3.5" strokeWidth={1.7} />
          </span>
        ) : null}
      </div>

      <div className="mt-3">
        <div
          className="font-bold leading-[1.25] whitespace-nowrap"
          style={{
            fontSize: 'var(--ds-font-metric)',
            color: 'var(--ds-text-primary)',
          }}
        >
          {prefix}
          {animated && typeof value === 'number' ? (
            <NumberTicker
              value={value}
              decimalPlaces={decimalPlaces}
              className="tracking-normal text-inherit dark:text-inherit"
            />
          ) : (
            value
          )}
          {suffix}
        </div>
        <p
          className="mt-1 text-xs"
          style={{ color: 'var(--ds-text-muted)' }}
        >
          {label}
        </p>
      </div>

      {period ? (
        <div className="mt-3">
          <span
            className="inline-flex items-center rounded-full px-2 py-[3px] text-[11px] leading-[1.45]"
            style={{
              backgroundColor: 'var(--ds-surface-pill)',
              color: 'var(--ds-text-primary)',
            }}
          >
            {period}
          </span>
        </div>
      ) : null}
    </>
  );

  const innerContent = onClick ? (
    <button
      type="button"
      onClick={onClick}
      className="flex h-full min-h-[168px] w-full flex-col justify-between rounded-[var(--ds-radius-card)] p-[var(--ds-space-5)] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-chart-area)]"
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      {contentBody}
    </button>
  ) : (
    <div
      className="flex h-full min-h-[168px] flex-col justify-between p-[var(--ds-space-5)]"
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      {contentBody}
    </div>
  );

  if (spotlight) {
    return (
      <MagicCard
        className={`rounded-[var(--ds-radius-card)] transition-shadow duration-150 hover:shadow-[var(--ds-shadow-card-hover)] ${className}`}
        gradientColor="var(--ds-accent-teal-soft)"
        gradientFrom="var(--ds-accent-teal)"
        gradientTo="var(--ds-accent-gold)"
      >
        {innerContent}
      </MagicCard>
    );
  }

  return (
    <article
      className={`rounded-[var(--ds-radius-card)] border transition-[border-color,box-shadow] duration-150 hover:border-[var(--ds-border-hover)] hover:shadow-[var(--ds-shadow-card-hover)] ${className}`}
      style={{
        backgroundColor: 'var(--ds-surface-card)',
        borderColor: 'var(--ds-border-default)',
      }}
    >
      {innerContent}
    </article>
  );
}
