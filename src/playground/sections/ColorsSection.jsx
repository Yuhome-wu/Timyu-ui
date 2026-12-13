import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { COLOR_TOKENS } from '../../design-system/tokens/index.js';
import { dsFeedbackToast } from '../../design-system/patterns/CursorFeedbackToast.jsx';
import { getSectionTitle } from '../docSections.js';

/*
 * AI-NOTE:
 * - All color tokens mirror `src/design-system/tokens/colors.js` and `tokens.css` (`:root` + `.dark`).
 * - Variable collision registry (`TOKEN_COLLISION_REGISTRY`) is preserved in `src/design-system/tokens/colors.js`.
 */

const SURFACE_GROUP = {
  title: '表面与层级（Surface）',
  items: [
    { name: '--ds-surface-page', value: COLOR_TOKENS.surface.page, label: '画布底' },
    { name: '--ds-surface-card', value: COLOR_TOKENS.surface.card, label: '卡片底' },
    { name: '--ds-surface-soft', value: COLOR_TOKENS.surface.soft, label: '柔和底' },
    { name: '--ds-surface-pill', value: COLOR_TOKENS.surface.pill, label: '胶囊底' },
    { name: '--ds-surface-hover', value: COLOR_TOKENS.surface.hover, label: '悬停底' },
    { name: '--ds-surface-report-hover', value: COLOR_TOKENS.surface.reportHover, label: '行悬停' },
  ],
};

const TEXT_BORDER_GROUP = {
  title: '文字与边框（Text & Border）',
  items: [
    { name: '--ds-text-primary', value: COLOR_TOKENS.text.primary, label: '主文字' },
    { name: '--ds-text-muted', value: COLOR_TOKENS.text.muted, label: '次文字' },
    { name: '--ds-text-subtle', value: COLOR_TOKENS.text.subtle, label: '图标灰' },
    { name: '--ds-border-default', value: COLOR_TOKENS.border.default, label: '默认边' },
    { name: '--ds-border-hover', value: COLOR_TOKENS.border.hover, label: '悬停边' },
    { name: '--ds-border-focus', value: '#0485f7', label: '焦点边' },
  ],
};

const ACCENT_CHART_GROUP = {
  title: '品牌强调与图表色板（Accent & Chart）',
  items: [
    { name: '--ds-accent-teal', value: COLOR_TOKENS.accent.teal, label: '青绿主色' },
    { name: '--ds-accent-coral', value: COLOR_TOKENS.accent.coral, label: '珊瑚橙' },
    { name: '--ds-accent-blue', value: COLOR_TOKENS.accent.blue, label: '深青蓝' },
    { name: '--ds-accent-gold', value: COLOR_TOKENS.accent.gold, label: '琥珀金' },
    { name: '--ds-accent-orange', value: COLOR_TOKENS.accent.orange, label: '暖橙' },
    { name: '--ds-accent-green', value: COLOR_TOKENS.accent.green, label: '增长绿' },
    { name: '--ds-chart-area', value: COLOR_TOKENS.chart.area, label: '面积线' },
    { name: '--ds-chart-bar-up', value: COLOR_TOKENS.chart.barUp, label: '正向柱' },
    { name: '--ds-chart-bar-down', value: COLOR_TOKENS.chart.barDown, label: '负向柱' },
    { name: '--ds-chart-ring-blue', value: COLOR_TOKENS.chart.ringBlue, label: '进度环' },
  ],
};

const STATUS_GROUP = {
  title: '状态反馈（Status）',
  items: [
    { name: '--ds-status-success', value: COLOR_TOKENS.status.success, label: '成功' },
    { name: '--ds-status-warning', value: COLOR_TOKENS.status.warning, label: '警示' },
    { name: '--ds-status-danger', value: COLOR_TOKENS.status.danger, label: '危险' },
    { name: '--ds-status-info', value: COLOR_TOKENS.status.info, label: '信息' },
  ],
};

const GRADIENT_GROUP = {
  title: '渐变色板（Gradient）',
  items: [
    {
      name: '--ds-gradient-mist-peach',
      label: '雾紫蜜桃',
      from: COLOR_TOKENS.gradient.mistPeach.from.toUpperCase(),
      to: COLOR_TOKENS.gradient.mistPeach.to.toUpperCase(),
      css: COLOR_TOKENS.gradient.mistPeach.css,
    },
    {
      name: '--ds-gradient-mint-sky',
      label: '薄荷晴空',
      from: COLOR_TOKENS.gradient.mintSky.from.toUpperCase(),
      to: COLOR_TOKENS.gradient.mintSky.to.toUpperCase(),
      css: COLOR_TOKENS.gradient.mintSky.css,
    },
    {
      name: '--ds-gradient-aqua-blush',
      label: '冰青樱粉',
      from: COLOR_TOKENS.gradient.aquaBlush.from.toUpperCase(),
      to: COLOR_TOKENS.gradient.aquaBlush.to.toUpperCase(),
      css: COLOR_TOKENS.gradient.aquaBlush.css,
    },
    {
      name: '--ds-gradient-apricot-ice',
      label: '杏桃冰蓝',
      from: COLOR_TOKENS.gradient.apricotIce.from.toUpperCase(),
      to: COLOR_TOKENS.gradient.apricotIce.to.toUpperCase(),
      css: COLOR_TOKENS.gradient.apricotIce.css,
    },
  ],
};

function SwatchTile({ swatch, copiedKey, onCopy }) {
  const isCopied = copiedKey === swatch.name;
  return (
    <button
      type="button"
      onClick={() => onCopy(swatch.name, `var(${swatch.name})`)}
      className="group flex flex-col overflow-hidden rounded-[var(--ds-radius-inner)] border text-left transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-[var(--ds-border-hover)] hover:shadow-[var(--ds-shadow-card-hover)] cursor-pointer"
      style={{
        borderColor: 'var(--ds-border-default)',
        backgroundColor: 'var(--ds-surface-soft)',
      }}
    >
      <div
        className="h-14 w-full border-b"
        style={{
          backgroundColor: `var(${swatch.name})`,
          borderColor: 'var(--ds-border-default)',
        }}
      />
      <div className="flex items-center justify-between gap-1.5 px-2.5 py-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold">{swatch.label}</p>
          <p
            className="mt-0.5 truncate text-[10px]"
            style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-muted)' }}
          >
            {swatch.value}
          </p>
        </div>
        {isCopied ? (
          <Check className="size-3.5 shrink-0" style={{ color: 'var(--ds-accent-teal)' }} />
        ) : (
          <Copy className="size-3 shrink-0 opacity-40 transition-opacity group-hover:opacity-100" />
        )}
      </div>
    </button>
  );
}

function GradientSwatchTile({ gradient, copiedKey, onCopy }) {
  const isTokenCopied = copiedKey === gradient.name;
  const isCssCopied = copiedKey === `${gradient.name}:css`;

  return (
    <div
      className="group flex flex-col overflow-hidden rounded-[var(--ds-radius-inner)] border transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-[var(--ds-border-hover)] hover:shadow-[var(--ds-shadow-card-hover)]"
      style={{
        borderColor: 'var(--ds-border-default)',
        backgroundColor: 'var(--ds-surface-soft)',
      }}
    >
      <button
        type="button"
        onClick={() => onCopy(gradient.name, `var(${gradient.name})`)}
        aria-label={`复制 ${gradient.label} 变量`}
        className="relative h-24 w-full border-b text-left cursor-pointer"
        style={{
          backgroundImage: `var(${gradient.name})`,
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <span
          className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium opacity-0 transition-opacity duration-150 group-hover:opacity-100"
          style={{
            backgroundColor: 'rgba(24, 24, 27, 0.72)',
            color: '#ffffff',
            fontFamily: 'var(--ds-font-mono)',
          }}
        >
          {isTokenCopied ? <Check className="size-3" /> : <Copy className="size-3" />}
          <span>Token</span>
        </span>
      </button>

      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold">{gradient.label}</p>
          <p
            className="mt-0.5 truncate text-[10px]"
            style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-muted)' }}
          >
            {gradient.from} → {gradient.to}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCopy(`${gradient.name}:css`, gradient.css)}
          title="复制完整 CSS 渐变"
          className={`inline-flex shrink-0 cursor-pointer items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] border border-[color:var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-[length:var(--ds-font-ring)] font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-[var(--ds-duration-fast)] motion-reduce:transition-none hover:border-[color:var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)] hover:shadow-[var(--ds-shadow-float)] motion-safe:active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] ${
            isCssCopied
              ? 'text-[color:var(--ds-accent-teal)]'
              : 'text-[color:var(--ds-text-muted)] hover:text-[color:var(--ds-text-primary)]'
          }`}
          style={{ fontFamily: 'var(--ds-font-mono)' }}
        >
          {isCssCopied ? (
            <Check className="size-[var(--ds-space-3)]" aria-hidden="true" />
          ) : (
            <Copy className="size-[var(--ds-space-3)]" aria-hidden="true" />
          )}
          <span>CSS</span>
        </button>
      </div>
    </div>
  );
}

export default function ColorsSection() {
  const [copiedKey, setCopiedKey] = useState('');

  const copyToken = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      dsFeedbackToast.success(`已复制 ${text}`);
      window.setTimeout(() => setCopiedKey(''), 1200);
    } catch {
      dsFeedbackToast.info(`令牌：${text}`);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold tracking-tight">{getSectionTitle('colors')}</h1>

      {/* Row 1: 2-Column Bento (Surface + Text/Border) */}
      <div className="grid gap-5 xl:grid-cols-2">
        {[SURFACE_GROUP, TEXT_BORDER_GROUP].map((group) => (
          <section
            key={group.title}
            className="rounded-[var(--ds-radius-card)] border p-5"
            style={{
              backgroundColor: 'var(--ds-surface-card)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            <h2 className="mb-4 text-sm font-semibold">{group.title}</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {group.items.map((swatch) => (
                <SwatchTile
                  key={swatch.name}
                  swatch={swatch}
                  copiedKey={copiedKey}
                  onCopy={copyToken}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Row 2: Bento Split (Accent & Chart 5-col + Status 2x2) */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <section
          className="rounded-[var(--ds-radius-card)] border p-5"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <h2 className="mb-4 text-sm font-semibold">{ACCENT_CHART_GROUP.title}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {ACCENT_CHART_GROUP.items.map((swatch) => (
              <SwatchTile
                key={swatch.name}
                swatch={swatch}
                copiedKey={copiedKey}
                onCopy={copyToken}
              />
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
          <h2 className="mb-4 text-sm font-semibold">{STATUS_GROUP.title}</h2>
          <div className="grid grid-cols-2 gap-3">
            {STATUS_GROUP.items.map((swatch) => (
              <SwatchTile
                key={swatch.name}
                swatch={swatch}
                copiedKey={copiedKey}
                onCopy={copyToken}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Row 3: 4-Column Pastel Aurora Gradients */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h2 className="mb-4 text-sm font-semibold">{GRADIENT_GROUP.title}</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {GRADIENT_GROUP.items.map((gradient) => (
            <GradientSwatchTile
              key={gradient.name}
              gradient={gradient}
              copiedKey={copiedKey}
              onCopy={copyToken}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
