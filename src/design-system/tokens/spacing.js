/**
 * My Design System V1.0 - Spacing & Layout Tokens
 *
 * Existing design facts (from `src/styles/dashboard.css` & `DESIGN.md`):
 * - 4px base rhythm: 4 / 8 / 12 / 16 / 20 / 24 / 28px
 * - Desktop container max-width 1280px with 28px inline padding (1224px content area)
 * - Breakpoints: 1050px (tablet), 800px (narrow), 560px (mobile)
 */

/**
 * @typedef {Object} SpacingTokens
 * @property {{ 1: string, 2: string, 3: string, 4: string, 5: string, 6: string, 7: string }} scale
 * @property {{ 8: string, 10: string, 12: string }} suggestedExtended
 */

/**
 * @typedef {Object} LayoutTokens
 * @property {string} maxWidth
 * @property {string} contentWidth
 * @property {string} toolbarMinHeight
 * @property {string} cardPadding
 * @property {string} cardPaddingCompact
 * @property {string} gridGap
 * @property {string} gridGapCompact
 * @property {string} iconBoxSize
 * @property {string} iconBoxSmSize
 * @property {string} toolbarToolSize
 * @property {string} iconSize
 * @property {string} iconStroke
 * @property {{ campaign: string, earning: string, vehicle: string, report: string, footer: string }} rowMinHeight
 * @property {{ summary: string, analytics: string, detail: string }} cardMinHeight
 * @property {{ desktop: string, tablet: string, narrow: string, mobile: string }} breakpoints
 */

/** @type {SpacingTokens} */
export const SPACING_TOKENS = {
  scale: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    7: '28px',
  },
  /** Suggested V1.0 additions for documentation & spacious section layouts */
  suggestedExtended: {
    8: '32px',
    10: '40px',
    12: '48px',
  },
};

/** @type {LayoutTokens} */
export const LAYOUT_TOKENS = {
  maxWidth: '1280px',
  contentWidth: '1224px',
  toolbarMinHeight: '56px',
  cardPadding: '20px',
  cardPaddingCompact: '16px',
  gridGap: '16px',
  gridGapCompact: '12px',
  iconBoxSize: '36px',
  iconBoxSmSize: '32px',
  toolbarToolSize: '30px',
  iconSize: '18px',
  iconStroke: '1.7',
  rowMinHeight: {
    campaign: '44px',
    earning: '44px',
    vehicle: '52px',
    report: '66px',
    footer: '48px',
  },
  cardMinHeight: {
    summary: '172px',
    analytics: '372px',
    detail: '452px',
  },
  breakpoints: {
    desktop: '1280px',
    tablet: '1050px',
    narrow: '800px',
    mobile: '560px',
  },
};

/** @type {Array<{ dsVar: string, dashboardVar: string, tokenPath: string, value: string }>} */
export const DASHBOARD_SPACING_MIRROR_MAP = [
  { dsVar: '--ds-layout-max-width', dashboardVar: '--max-width', tokenPath: 'layout.maxWidth', value: LAYOUT_TOKENS.maxWidth },
  { dsVar: '--ds-space-1', dashboardVar: '--space-1', tokenPath: 'spacing.scale.1', value: SPACING_TOKENS.scale[1] },
  { dsVar: '--ds-space-2', dashboardVar: '--space-2', tokenPath: 'spacing.scale.2', value: SPACING_TOKENS.scale[2] },
  { dsVar: '--ds-space-3', dashboardVar: '--space-3', tokenPath: 'spacing.scale.3', value: SPACING_TOKENS.scale[3] },
  { dsVar: '--ds-space-4', dashboardVar: '--space-4', tokenPath: 'spacing.scale.4', value: SPACING_TOKENS.scale[4] },
  { dsVar: '--ds-space-5', dashboardVar: '--space-5', tokenPath: 'spacing.scale.5', value: SPACING_TOKENS.scale[5] },
  { dsVar: '--ds-space-6', dashboardVar: '--space-6', tokenPath: 'spacing.scale.6', value: SPACING_TOKENS.scale[6] },
  { dsVar: '--ds-space-7', dashboardVar: '--space-7', tokenPath: 'spacing.scale.7', value: SPACING_TOKENS.scale[7] },
  { dsVar: '--ds-icon-stroke', dashboardVar: '--icon-stroke', tokenPath: 'layout.iconStroke', value: LAYOUT_TOKENS.iconStroke },
];
