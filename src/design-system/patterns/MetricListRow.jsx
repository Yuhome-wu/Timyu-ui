const TONE_MAP = {
  coral: { fg: 'var(--ds-accent-coral)', bg: 'var(--ds-accent-coral-soft)' },
  teal: { fg: 'var(--ds-accent-teal)', bg: 'var(--ds-accent-teal-soft)' },
  blue: { fg: 'var(--ds-accent-blue)', bg: 'var(--ds-accent-blue-soft)' },
  gold: { fg: 'var(--ds-accent-gold)', bg: 'var(--ds-accent-gold-soft)' },
  neutral: { fg: 'var(--ds-text-subtle)', bg: 'var(--ds-surface-pill)' },
};

/**
 * Reusable Metric / Status List Row Pattern.
 * Supports leading icon box or custom slot (e.g., circular progress gauge),
 * primary/secondary copy, tabular right-aligned metrics, and pill badges.
 *
 * @param {Object} props
 * @param {import('react').ReactNode} [props.icon]
 * @param {import('react').ReactNode} [props.leading]
 * @param {'coral' | 'teal' | 'blue' | 'gold' | 'neutral'} [props.tone='neutral']
 * @param {string} props.title
 * @param {string} [props.subtitle]
 * @param {string} [props.secondaryValue]
 * @param {string} [props.value]
 * @param {string} [props.badge]
 * @param {'compact' | 'comfortable'} [props.density='compact']
 * @param {() => void} [props.onClick]
 * @param {string} [props.className]
 */
export default function MetricListRow({
  icon,
  leading,
  tone = 'neutral',
  title,
  subtitle,
  secondaryValue,
  value,
  badge,
  density = 'compact',
  onClick,
  className = '',
}) {
  const colors = TONE_MAP[tone] || TONE_MAP.neutral;
  const minHeightClass = density === 'comfortable' ? 'min-h-[52px]' : 'min-h-[44px]';
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[var(--ds-radius-control)] px-2 text-left transition-colors duration-150 hover:bg-[var(--ds-surface-row-hover)] ${minHeightClass} ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      {leading ? (
        <div className="shrink-0">{leading}</div>
      ) : icon ? (
        <span
          className="grid size-8 shrink-0 place-items-center rounded-[var(--ds-radius-control)]"
          style={{ color: colors.fg, backgroundColor: colors.bg }}
        >
          {icon}
        </span>
      ) : (
        <span className="size-2 rounded-full" style={{ backgroundColor: colors.fg }} />
      )}

      <div className="min-w-0">
        <p
          className="truncate text-sm font-semibold leading-[1.35]"
          style={{ color: 'var(--ds-text-primary)' }}
        >
          {title}
        </p>
        {subtitle ? (
          <p
            className="truncate text-xs leading-[1.4]"
            style={{ color: 'var(--ds-text-muted)' }}
          >
            {subtitle}
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
        {secondaryValue ? (
          <span className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
            {secondaryValue}
          </span>
        ) : null}
        {value ? (
          <span
            className="text-xs font-semibold"
            style={{ color: 'var(--ds-text-primary)' }}
          >
            {value}
          </span>
        ) : null}
        {badge ? (
          <span
            className="inline-flex min-w-[44px] items-center justify-center rounded-full px-2 py-[3px] text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--ds-surface-pill)',
              color: 'var(--ds-text-primary)',
            }}
          >
            {badge}
          </span>
        ) : null}
      </div>
    </Wrapper>
  );
}
