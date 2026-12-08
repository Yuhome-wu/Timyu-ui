import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import { CHART_TOKENS, createBaseChartOption } from '../tokens/chart.js';
import SectionCardHeading from './SectionCardHeading.jsx';

/**
 * Reusable ECharts SVG Card Pattern (Chart Norm A - Generic Reusable Spec).
 *
 * Standards enforced:
 * - SVG renderer (`renderer: 'svg'`) for crisp retina scaling
 * - ResizeObserver auto-reflow + clean `dispose()` teardown
 * - Automatic `prefers-reduced-motion` detection (including live media changes)
 * - Mandatory "演示数据" badge when `isDemoData` is true
 *
 * @param {Object} props
 * @param {string} props.title
 * @param {string} [props.subtitle]
 * @param {Record<string, any>} props.option
 * @param {number} [props.height=240]
 * @param {boolean} [props.isDemoData=false]
 * @param {boolean} [props.reducedMotion]
 * @param {import('react').ReactNode} [props.headerSlot]
 * @param {string} [props.footerNote]
 * @param {string} [props.className]
 */
export default function EChartCard({
  title,
  subtitle,
  option,
  height = 240,
  isDemoData = false,
  reducedMotion,
  headerSlot,
  footerNote,
  className = '',
}) {
  const containerRef = useRef(null);
  const [osReducedMotion, setOsReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setOsReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
    const syncTheme = () => setIsDark(document.documentElement.classList.contains('dark'));
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const effectiveReducedMotion =
    typeof reducedMotion === 'boolean' ? reducedMotion : osReducedMotion;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const chart = echarts.init(el, null, { renderer: CHART_TOKENS.renderer });
    const mergedOption = createBaseChartOption(option, {
      reducedMotion: effectiveReducedMotion,
      dark: isDark,
    });
    chart.setOption(mergedOption, true);

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        chart.resize();
      });
      observer.observe(el);
    }

    const onWindowResize = () => chart.resize();
    window.addEventListener('resize', onWindowResize);

    return () => {
      window.removeEventListener('resize', onWindowResize);
      observer?.disconnect();
      chart.dispose();
    };
  }, [option, effectiveReducedMotion, isDark]);

  return (
    <article
      className={`rounded-[var(--ds-radius-card)] border p-[var(--ds-space-5)] transition-[border-color,box-shadow] duration-150 hover:border-[var(--ds-border-hover)] hover:shadow-[var(--ds-shadow-card-hover)] ${className}`}
      style={{
        backgroundColor: 'var(--ds-surface-card)',
        borderColor: 'var(--ds-border-default)',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <SectionCardHeading
        title={title}
        subtitle={subtitle}
        badge={isDemoData ? '演示数据' : undefined}
        rightSlot={headerSlot}
      />
      <div
        ref={containerRef}
        className="mt-4 w-full"
        style={{ height }}
        role="img"
        aria-label={title}
      />
      {footerNote ? (
        <p
          className="mt-3 text-[11px]"
          style={{ color: 'var(--ds-text-muted)' }}
        >
          {footerNote}
        </p>
      ) : null}
    </article>
  );
}
