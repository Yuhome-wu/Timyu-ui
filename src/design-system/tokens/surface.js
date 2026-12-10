/**
 * My Design System V1.0 - Surface, Radius, Border, Shadow & Elevation Tokens
 *
 * Existing design facts:
 * - Resting cards use 1px `#e5e7eb` border, 12px radius, white surface, and NO drop shadow.
 * - Hover elevation, popovers, and cursor-anchored toasts use subtle zinc-tinted soft shadows.
 *
 * Suggested V1.0 additions:
 * - Standardized z-index layering scale for cross-project reuse.
 */

/**
 * @typedef {Object} SurfaceTokens
 * @property {{ shell: string, card: string, inner: string, popover: string, control: string, item: string, checkbox: string, pill: string }} radius
 * @property {{ hairline: string, beam: string }} borderWidth
 * @property {{ none: string, cardHover: string, popover: string, toast: string, focusRing: string }} shadow
 * @property {{ base: number, sticky: number, dropdown: number, modal: number, toast: number }} zIndex
 */

/** @type {SurfaceTokens} */
export const SURFACE_TOKENS = {
  radius: {
    shell: '22px',
    card: '12px',
    inner: '10px',
    popover: '20px',
    control: '8px',
    item: '6px',
    checkbox: '4px',
    pill: '999px',
  },
  borderWidth: {
    hairline: '1px',
    beam: '1.4px',
  },
  shadow: {
    none: 'none',
    cardHover:
      '0 8px 22px -12px rgba(24, 24, 27, 0.12), 0 2px 6px -2px rgba(24, 24, 27, 0.05)',
    popover:
      '0 10px 28px -8px rgba(24, 24, 27, 0.1), 0 2px 6px -2px rgba(24, 24, 27, 0.04)',
    toast:
      '0 10px 26px -8px rgba(24, 24, 27, 0.14), 0 2px 6px -2px rgba(24, 24, 27, 0.06)',
    focusRing:
      '0 0 0 3px rgba(59, 174, 160, 0.25), 0 8px 22px -12px rgba(24, 24, 27, 0.14)',
  },
  /** Suggested V1.0 layering hierarchy */
  zIndex: {
    base: 0,
    sticky: 30,
    dropdown: 50,
    modal: 60,
    toast: 100,
  },
};

/** Dark mode elevated shadows mirroring `.dark` in `tokens.css` */
export const DARK_SHADOW_TOKENS = {
  cardHover: '0 10px 26px -10px rgba(0, 0, 0, 0.6), 0 2px 8px -2px rgba(0, 0, 0, 0.4)',
  popover: '0 14px 32px -8px rgba(0, 0, 0, 0.65), 0 2px 8px -2px rgba(0, 0, 0, 0.4)',
  toast: '0 14px 30px -8px rgba(0, 0, 0, 0.7), 0 2px 8px -2px rgba(0, 0, 0, 0.45)',
};

/** @type {Array<{ dsVar: string, dashboardVar: string, tokenPath: string, value: string, note?: string }>} */
export const DASHBOARD_SURFACE_MIRROR_MAP = [
  {
    dsVar: '--ds-radius-card',
    dashboardVar: '--radius',
    tokenPath: 'surface.radius.card',
    value: SURFACE_TOKENS.radius.card,
    note: 'Shadcn :root --radius is 0.625rem (10px); Dashboard .dashboard-root uses 12px',
  },
  {
    dsVar: '--ds-radius-inner',
    dashboardVar: '--inner-radius',
    tokenPath: 'surface.radius.inner',
    value: SURFACE_TOKENS.radius.inner,
  },
  {
    dsVar: '--ds-radius-control',
    dashboardVar: '--control-radius',
    tokenPath: 'surface.radius.control',
    value: SURFACE_TOKENS.radius.control,
  },
];
