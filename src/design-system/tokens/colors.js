/**
 * TimYu'ui Design System V1.2 - Color Tokens (Light + Dark Dual-Track)
 *
 * - `COLOR_TOKENS` defines the Light canonical baseline.
 * - `DARK_COLOR_TOKENS` defines the standardized `.dark` overrides mirroring `tokens.css`.
 */

/**
 * @typedef {Object} ColorTokens
 * @property {{ page: string, card: string, soft: string, pill: string, muted: string, hover: string, rowHover: string, reportHover: string, optionActive: string, glass: string, glassCard: string }} surface
 * @property {{ primary: string, muted: string, subtle: string, inverse: string, placeholder: string }} text
 * @property {{ muted: string }} icon
 * @property {{ default: string, hover: string, checkbox: string, gridline: string, focus: string }} border
 * @property {{ coral: string, coralSoft: string, teal: string, tealSoft: string, blue: string, blueSoft: string, gold: string, goldSoft: string, orange: string, green: string }} accent
 * @property {{ success: string, successBg: string, successBorder: string, successText: string, warning: string, warningBg: string, warningBorder: string, warningText: string, danger: string, dangerSoft: string, info: string, infoBg: string, infoBorder: string }} status
 * @property {{ area: string, barUp: string, barDown: string, ringBlue: string, focusRing: string }} chart
 * @property {{ mistPeach: { from: string, to: string, css: string }, mintSky: { from: string, to: string, css: string }, aquaBlush: { from: string, to: string, css: string }, apricotIce: { from: string, to: string, css: string }, hoverOpacity: number, activeOpacity: number }} gradient
 */

/** @type {ColorTokens} */
export const COLOR_TOKENS = {
  surface: {
    page: '#fafafa',
    card: '#ffffff',
    soft: '#f8f9fa',
    pill: '#f4f4f5',
    /** Semantic alias separating surface muted from text muted (--muted collision fix) */
    muted: '#f4f4f5',
    hover: '#f4f4f5',
    rowHover: '#f8f9fa',
    reportHover: '#f1f3f5',
    optionActive: '#ebebec',
    /** Frosted glass shell & floating control surfaces */
    glass: 'rgba(248, 249, 250, 0.88)',
    glassCard: 'rgba(255, 255, 255, 0.82)',
  },
  text: {
    primary: '#18181b',
    muted: '#68686f',
    subtle: '#52525b',
    inverse: '#ffffff',
    placeholder: '#71717a',
  },
  icon: {
    muted: '#9ca3a2',
  },
  border: {
    default: '#e5e7eb',
    hover: '#d4d4d8',
    checkbox: '#a1a1aa',
    gridline: '#e5e7eb',
    focus: '#0485f7',
  },
  accent: {
    coral: '#f26b3a',
    coralSoft: '#fff1ed',
    teal: '#2ca59d',
    tealSoft: '#e8f7f5',
    blue: '#285d76',
    blueSoft: '#edf2f7',
    gold: '#f5a623',
    goldSoft: '#fef7e6',
    orange: '#fb923c',
    green: '#22c55e',
  },
  status: {
    success: '#10b981',
    successBg: '#ecfdf5',
    successBorder: '#a7f3d0',
    successText: '#065f46',
    warning: '#f59e0b',
    warningBg: '#fffbeb',
    warningBorder: '#fde68a',
    warningText: '#92400e',
    danger: '#ef4444',
    dangerSoft: '#fef2f2',
    info: '#18181b',
    infoBg: '#ffffff',
    infoBorder: '#e5e7eb',
  },
  chart: {
    area: '#3baea0',
    barUp: '#f59e0b',
    barDown: '#155e75',
    ringBlue: '#1e5f74',
    focusRing: 'rgba(59, 174, 160, 0.25)',
  },
  gradient: {
    mistPeach: {
      from: '#dbddff',
      to: '#ffd0d0',
      css: 'linear-gradient(135deg in oklch, #dbddff 0%, #ffd0d0 100%)',
    },
    mintSky: {
      from: '#cfffbd',
      to: '#b9dfff',
      css: 'linear-gradient(135deg in oklch, #cfffbd 0%, #b9dfff 100%)',
    },
    aquaBlush: {
      from: '#acfff1',
      to: '#ffdcdc',
      css: 'linear-gradient(135deg in oklch, #acfff1 0%, #ffdcdc 100%)',
    },
    apricotIce: {
      from: '#ffeae1',
      to: '#b6faff',
      css: 'linear-gradient(135deg in oklch, #ffeae1 0%, #b6faff 100%)',
    },
    hoverOpacity: 0.45,
    activeOpacity: 0.34,
  },
};

/**
 * Standardized Dark Mode overrides mirroring the `.dark` block in `tokens.css`.
 */
export const DARK_COLOR_TOKENS = {
  surface: {
    page: '#09090b',
    card: '#121215',
    soft: '#18181b',
    pill: '#27272a',
    muted: '#27272a',
    hover: '#27272a',
    rowHover: '#1c1c20',
    reportHover: '#27272a',
    optionActive: '#2e2e33',
    glass: 'rgba(24, 24, 27, 0.86)',
    glassCard: 'rgba(18, 18, 21, 0.82)',
  },
  text: {
    primary: '#fafafa',
    muted: '#a1a1aa',
    subtle: '#d4d4d8',
    inverse: '#09090b',
    placeholder: '#71717a',
  },
  icon: {
    muted: '#71717a',
  },
  border: {
    default: '#27272a',
    hover: '#3f3f46',
    checkbox: '#52525b',
    gridline: '#27272a',
    focus: '#38bdf8',
  },
  accent: {
    coralSoft: 'rgba(242, 107, 58, 0.16)',
    tealSoft: 'rgba(44, 165, 157, 0.18)',
    blueSoft: 'rgba(40, 93, 118, 0.24)',
    goldSoft: 'rgba(245, 166, 35, 0.16)',
  },
  status: {
    successBg: 'rgba(16, 185, 129, 0.14)',
    successBorder: 'rgba(16, 185, 129, 0.35)',
    successText: '#6ee7b7',
    warningBg: 'rgba(245, 158, 11, 0.14)',
    warningBorder: 'rgba(245, 158, 11, 0.35)',
    warningText: '#fcd34d',
    dangerSoft: 'rgba(239, 68, 68, 0.16)',
    info: '#fafafa',
    infoBg: '#18181b',
    infoBorder: '#27272a',
  },
  gradient: {
    hoverOpacity: 0.16,
    activeOpacity: 0.14,
  },
};

/**
 * Mirror mapping between Design System tokens and existing `src/styles/dashboard.css` bare CSS variables.
 * Used by `scripts/verify-tokens.mjs` to guarantee zero drift while keeping `dashboard.css` untouched.
 *
 * @type {Array<{ dsVar: string, dashboardVar: string, tokenPath: string, value: string, note?: string }>}
 */
export const DASHBOARD_COLOR_MIRROR_MAP = [
  { dsVar: '--ds-surface-page', dashboardVar: '--page', tokenPath: 'colors.surface.page', value: COLOR_TOKENS.surface.page },
  { dsVar: '--ds-surface-card', dashboardVar: '--background', tokenPath: 'colors.surface.card', value: COLOR_TOKENS.surface.card },
  { dsVar: '--ds-text-primary', dashboardVar: '--ink', tokenPath: 'colors.text.primary', value: COLOR_TOKENS.text.primary },
  { dsVar: '--ds-text-muted', dashboardVar: '--muted', tokenPath: 'colors.text.muted', value: COLOR_TOKENS.text.muted, note: 'Shadcn :root --muted is surface background; isolated via .dashboard-root' },
  { dsVar: '--ds-border-default', dashboardVar: '--border', tokenPath: 'colors.border.default', value: COLOR_TOKENS.border.default },
  { dsVar: '--ds-border-gridline', dashboardVar: '--gridline', tokenPath: 'colors.border.gridline', value: COLOR_TOKENS.border.gridline },
  { dsVar: '--ds-surface-soft', dashboardVar: '--soft', tokenPath: 'colors.surface.soft', value: COLOR_TOKENS.surface.soft },
  { dsVar: '--ds-surface-pill', dashboardVar: '--pill', tokenPath: 'colors.surface.pill', value: COLOR_TOKENS.surface.pill },
  { dsVar: '--ds-accent-coral', dashboardVar: '--coral', tokenPath: 'colors.accent.coral', value: COLOR_TOKENS.accent.coral },
  { dsVar: '--ds-accent-coral-soft', dashboardVar: '--coral-soft', tokenPath: 'colors.accent.coralSoft', value: COLOR_TOKENS.accent.coralSoft },
  { dsVar: '--ds-accent-teal', dashboardVar: '--teal', tokenPath: 'colors.accent.teal', value: COLOR_TOKENS.accent.teal },
  { dsVar: '--ds-accent-teal-soft', dashboardVar: '--teal-soft', tokenPath: 'colors.accent.tealSoft', value: COLOR_TOKENS.accent.tealSoft },
  { dsVar: '--ds-accent-blue', dashboardVar: '--blue', tokenPath: 'colors.accent.blue', value: COLOR_TOKENS.accent.blue },
  { dsVar: '--ds-accent-blue-soft', dashboardVar: '--blue-soft', tokenPath: 'colors.accent.blueSoft', value: COLOR_TOKENS.accent.blueSoft },
  { dsVar: '--ds-accent-gold', dashboardVar: '--gold', tokenPath: 'colors.accent.gold', value: COLOR_TOKENS.accent.gold },
  { dsVar: '--ds-accent-gold-soft', dashboardVar: '--gold-soft', tokenPath: 'colors.accent.goldSoft', value: COLOR_TOKENS.accent.goldSoft },
  { dsVar: '--ds-accent-orange', dashboardVar: '--orange', tokenPath: 'colors.accent.orange', value: COLOR_TOKENS.accent.orange },
  { dsVar: '--ds-text-subtle', dashboardVar: '--slate', tokenPath: 'colors.text.subtle', value: COLOR_TOKENS.text.subtle },
  { dsVar: '--ds-accent-green', dashboardVar: '--green', tokenPath: 'colors.accent.green', value: COLOR_TOKENS.accent.green },
  { dsVar: '--ds-status-danger', dashboardVar: '--notification', tokenPath: 'colors.status.danger', value: COLOR_TOKENS.status.danger },
  { dsVar: '--ds-chart-area', dashboardVar: '--area', tokenPath: 'colors.chart.area', value: COLOR_TOKENS.chart.area },
  { dsVar: '--ds-chart-bar-up', dashboardVar: '--bar-up', tokenPath: 'colors.chart.barUp', value: COLOR_TOKENS.chart.barUp },
  { dsVar: '--ds-chart-bar-down', dashboardVar: '--bar-down', tokenPath: 'colors.chart.barDown', value: COLOR_TOKENS.chart.barDown },
  { dsVar: '--ds-chart-ring-blue', dashboardVar: '--ring-blue', tokenPath: 'colors.chart.ringBlue', value: COLOR_TOKENS.chart.ringBlue },
  { dsVar: '--ds-surface-hover', dashboardVar: '--hover-bg', tokenPath: 'colors.surface.hover', value: COLOR_TOKENS.surface.hover },
  { dsVar: '--ds-surface-row-hover', dashboardVar: '--row-hover', tokenPath: 'colors.surface.rowHover', value: COLOR_TOKENS.surface.rowHover },
  { dsVar: '--ds-surface-report-hover', dashboardVar: '--report-hover', tokenPath: 'colors.surface.reportHover', value: COLOR_TOKENS.surface.reportHover },
  { dsVar: '--ds-border-hover', dashboardVar: '--hover-border', tokenPath: 'colors.border.hover', value: COLOR_TOKENS.border.hover },
];
