/**
 * My Design System V1.0 - Typography Tokens
 *
 * Existing design fact:
 * - Local self-hosted `src/assets/fonts/maple-medium.woff2` (2.41 MB) as primary display/UI font
 * - Google Fonts fallback: Inter + Noto Sans SC (400..700)
 * - Global `font-variant-numeric: tabular-nums` for crisp data alignment
 */

/**
 * @typedef {Object} TypographyTokens
 * @property {{ sans: string, prose: string, mono: string }} fontFamily
 * @property {{ ring: string, xs: string, sm: string, menu: string, body: string, growth: string, heading: string, metric: string, large: string }} fontSize
 * @property {{ regular: number, semibold: number, heading: number, bold: number }} fontWeight
 * @property {{ tight: number, metric: number, heading: number, body: number, prose: number }} lineHeight
 * @property {string} numericVariant
 */

/** @type {TypographyTokens} */
export const TYPOGRAPHY_TOKENS = {
  fontFamily: {
    sans: '"Maple Medium", Inter, "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
    /** Proportional sans stack for long-form editorial prose & articles */
    prose: 'Inter, "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
    /** Monospace stack for code snippets & token tables */
    mono: '"Maple Medium", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
  fontSize: {
    ring: '10px',
    xs: '11px',
    sm: '12px',
    menu: '13px',
    body: '14px',
    growth: '15px',
    heading: '16px',
    metric: 'clamp(18px, 1.5vw, 21px)',
    large: 'clamp(28px, 2.5vw, 34px)',
  },
  fontWeight: {
    regular: 400,
    semibold: 600,
    /** Preserved Dashboard heading weight fact; reusable components may normalize to 600 */
    heading: 650,
    bold: 700,
  },
  lineHeight: {
    tight: 1.15,
    metric: 1.25,
    heading: 1.35,
    body: 1.5,
    prose: 1.55,
  },
  numericVariant: 'tabular-nums',
};

/** @type {Array<{ dsVar: string, dashboardVar: string, tokenPath: string, value: string }>} */
export const DASHBOARD_TYPOGRAPHY_MIRROR_MAP = [
  { dsVar: '--ds-font-xs', dashboardVar: '--font-xs', tokenPath: 'typography.fontSize.xs', value: TYPOGRAPHY_TOKENS.fontSize.xs },
  { dsVar: '--ds-font-sm', dashboardVar: '--font-sm', tokenPath: 'typography.fontSize.sm', value: TYPOGRAPHY_TOKENS.fontSize.sm },
  { dsVar: '--ds-font-body', dashboardVar: '--font-body', tokenPath: 'typography.fontSize.body', value: TYPOGRAPHY_TOKENS.fontSize.body },
  { dsVar: '--ds-font-heading', dashboardVar: '--font-heading', tokenPath: 'typography.fontSize.heading', value: TYPOGRAPHY_TOKENS.fontSize.heading },
  { dsVar: '--ds-font-metric', dashboardVar: '--font-metric', tokenPath: 'typography.fontSize.metric', value: TYPOGRAPHY_TOKENS.fontSize.metric },
  { dsVar: '--ds-font-large', dashboardVar: '--font-large', tokenPath: 'typography.fontSize.large', value: TYPOGRAPHY_TOKENS.fontSize.large },
];
