/**
 * My Design System V1.0 - Unified Token Entry (Single Source of Truth)
 *
 * Dual-track coexistence policy (Decision 1):
 * - New reusable components & docs consume `--ds-*` CSS custom properties or JS `DESIGN_TOKENS`.
 * - `src/styles/dashboard.css` remains completely untouched in V1.0.
 * - `scripts/verify-tokens.mjs` enforces 100% value parity between JS tokens, `tokens.css`,
 *   and `.dashboard-root` Light block in `src/styles/dashboard.css`.
 */

import { COLOR_TOKENS, DARK_COLOR_TOKENS, DASHBOARD_COLOR_MIRROR_MAP } from './colors.js';
import { TYPOGRAPHY_TOKENS, DASHBOARD_TYPOGRAPHY_MIRROR_MAP } from './typography.js';
import { SPACING_TOKENS, LAYOUT_TOKENS, DASHBOARD_SPACING_MIRROR_MAP } from './spacing.js';
import { SURFACE_TOKENS, DARK_SHADOW_TOKENS, DASHBOARD_SURFACE_MIRROR_MAP } from './surface.js';
import { MOTION_TOKENS } from './motion.js';
import { CHART_TOKENS, createBaseChartOption } from './chart.js';

export {
  COLOR_TOKENS,
  DARK_COLOR_TOKENS,
  DASHBOARD_COLOR_MIRROR_MAP,
  TYPOGRAPHY_TOKENS,
  DASHBOARD_TYPOGRAPHY_MIRROR_MAP,
  SPACING_TOKENS,
  LAYOUT_TOKENS,
  DASHBOARD_SPACING_MIRROR_MAP,
  SURFACE_TOKENS,
  DARK_SHADOW_TOKENS,
  DASHBOARD_SURFACE_MIRROR_MAP,
  MOTION_TOKENS,
  CHART_TOKENS,
  createBaseChartOption,
};

/**
 * Unified Design Tokens object (V1.2 Light + Dark Dual-Track).
 */
export const DESIGN_TOKENS = {
  version: '1.2.0',
  themeMode: 'light+dark',
  darkModeStatus: 'Standardized via .dark --ds-* tokens with JS & CSS parity',
  colors: COLOR_TOKENS,
  dark: {
    colors: DARK_COLOR_TOKENS,
    shadow: DARK_SHADOW_TOKENS,
  },
  typography: TYPOGRAPHY_TOKENS,
  spacing: SPACING_TOKENS,
  layout: LAYOUT_TOKENS,
  surface: SURFACE_TOKENS,
  motion: MOTION_TOKENS,
  chart: CHART_TOKENS,
};

/**
 * Complete mirror table covering every concrete Light variable in `.dashboard-root` (46 tokens).
 * @type {Array<{ dsVar: string, dashboardVar: string, tokenPath: string, value: string, note?: string }>}
 */
export const ALL_DASHBOARD_MIRROR_MAPS = [
  ...DASHBOARD_COLOR_MIRROR_MAP,
  ...DASHBOARD_TYPOGRAPHY_MIRROR_MAP,
  ...DASHBOARD_SPACING_MIRROR_MAP,
  ...DASHBOARD_SURFACE_MIRROR_MAP,
];

/**
 * Documented CSS variable name collisions between `src/styles/dashboard.css` and `src/styles/ui-system.css`.
 * @type {Array<{ cssVar: string, dashboardMeaning: string, shadcnMeaning: string, dsReplacement: string, severity: 'high' | 'medium' | 'low' }>}
 */
export const TOKEN_COLLISION_REGISTRY = [
  {
    cssVar: '--muted',
    dashboardMeaning: '次要文字色 (#68686f)',
    shadcnMeaning: '弱化表面底色 (oklch(0.97 0 0))',
    dsReplacement: '--ds-text-muted / --ds-surface-muted',
    severity: 'high',
  },
  {
    cssVar: '--radius',
    dashboardMeaning: '外卡圆角 (12px)',
    shadcnMeaning: '组件基准圆角 (0.625rem / 10px)',
    dsReplacement: '--ds-radius-card / --ds-radius-inner',
    severity: 'medium',
  },
  {
    cssVar: '--background',
    dashboardMeaning: '卡片/工具栏纯白底 (#fff)',
    shadcnMeaning: '页面底色 (oklch(1 0 0))',
    dsReplacement: '--ds-surface-card / --ds-surface-page',
    severity: 'medium',
  },
  {
    cssVar: '--border',
    dashboardMeaning: '1px 细灰边 (#e5e7eb)',
    shadcnMeaning: 'Tailwind 边框色 (oklch(0.922 0 0))',
    dsReplacement: '--ds-border-default',
    severity: 'low',
  },
  {
    cssVar: '--primary',
    dashboardMeaning: 'var(--ink) (#18181b)',
    shadcnMeaning: '主操作色 (oklch(0.205 0 0))',
    dsReplacement: '--ds-text-primary',
    severity: 'low',
  },
  {
    cssVar: '--color-background',
    dashboardMeaning: '桥接 var(--background)',
    shadcnMeaning: 'Tailwind @theme 映射',
    dsReplacement: '--ds-surface-card',
    severity: 'low',
  },
  {
    cssVar: '--color-border',
    dashboardMeaning: '桥接 var(--border)',
    shadcnMeaning: 'Tailwind @theme 映射',
    dsReplacement: '--ds-border-default',
    severity: 'low',
  },
];

/**
 * Resolve a dot-separated token path from `DESIGN_TOKENS`.
 * @param {string} tokenPath
 * @returns {any}
 */
export function getTokenByPath(tokenPath) {
  return tokenPath.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), DESIGN_TOKENS);
}
