/**
 * My Design System V1.0 - Interaction & Motion Tokens
 *
 * Existing verified parameters from Dashboard & Magic UI integration:
 * - Subtle hover transitions (150ms–180ms ease)
 * - BlurFade entrance (0.30–0.32s, 3–4px offset, 3–4px blur)
 * - NumberTicker spring (stiffness 180, damping 28)
 * - BorderBeam ambient highlight (1.4px width, 9.5–11s duration, max 2 per viewport)
 * - CursorFeedbackHost toast (0.14s enter, 1.0–1.2s hold, 0.45s smooth fade-out)
 * - Mandatory prefers-reduced-motion downgrade via MotionConfig + CSS media query
 */

/**
 * @typedef {Object} MotionTokens
 * @property {{ fast: string, normal: string, enter: string, enterStagger: string, toastEnter: string, toastHoldShort: string, toastHoldLong: string, toastExit: string, beamSlow: string, beamAmbient: string, focusHighlight: string }} duration
 * @property {{ standard: string, out: string, smoothOut: [number, number, number, number] }} easing
 * @property {{ numberTicker: { stiffness: number, damping: number }, pillSwitch: { type: 'spring', stiffness: number, damping: number } }} spring
 * @property {{ blurFade: { duration: number, offset: number, blur: string, staggerStep: number }, borderBeam: { borderWidth: number, duration: number, ambientDuration: number, maxPerViewport: number }, cursorFeedback: { enterDuration: number, holdShortMs: number, holdLongMs: number, exitDuration: number, exitOffsetY: number, anchorOffsetY: number, maxVisible: number }, circularProgress: { strokeWidth: number, gapPercent: number, transitionMs: number } }} presets
 * @property {string} reducedMotionPolicy
 */

/** @type {MotionTokens} */
export const MOTION_TOKENS = {
  duration: {
    fast: '150ms',
    normal: '180ms',
    enter: '300ms',
    enterStagger: '320ms',
    toastEnter: '140ms',
    toastHoldShort: '1000ms',
    toastHoldLong: '1200ms',
    toastExit: '450ms',
    beamSlow: '9500ms',
    beamAmbient: '11000ms',
    focusHighlight: '1600ms',
  },
  easing: {
    standard: 'ease',
    out: 'easeOut',
    smoothOut: [0.22, 1, 0.36, 1],
  },
  spring: {
    numberTicker: { stiffness: 180, damping: 28 },
    pillSwitch: { type: 'spring', stiffness: 420, damping: 30 },
  },
  presets: {
    blurFade: {
      duration: 0.32,
      offset: 4,
      blur: '4px',
      staggerStep: 0.055,
    },
    borderBeam: {
      borderWidth: 1.4,
      duration: 9.5,
      ambientDuration: 11,
      maxPerViewport: 2,
    },
    cursorFeedback: {
      enterDuration: 0.14,
      holdShortMs: 1000,
      holdLongMs: 1200,
      exitDuration: 0.45,
      exitOffsetY: -10,
      anchorOffsetY: 14,
      maxVisible: 2,
    },
    circularProgress: {
      strokeWidth: 7,
      gapPercent: 0,
      transitionMs: 1000,
    },
  },
  reducedMotionPolicy:
    'Wrap roots with <MotionConfig reducedMotion="user">, clamp CSS animation/transition durations to 0.01ms under @media (prefers-reduced-motion: reduce), and suppress decorative BorderBeam loops.',
};
