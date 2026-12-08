/**
 * My Design System V1.0 - Chart Specification A: Reusable ECharts (SVG) Tokens
 *
 * STRICT SEPARATION GUARANTEE:
 * - This module defines ONLY Norm A (Reusable ECharts Generic Chart Specification).
 * - Norm B (Dashboard Hand-Crafted Inline SVG Exact Reproduction Coordinates:
 *   472x250 area SVG, 352x180 diverging 8-bar SVG, 44x44 r=19 progress ring SVG,
 *   126x136 portrait SVG) is archived separately in `docs/cases/dashboard-zh-repro/DESIGN.md`
 *   and NEVER mixed into reusable chart defaults.
 */

import { COLOR_TOKENS } from './colors.js';
import { TYPOGRAPHY_TOKENS } from './typography.js';

/**
 * @typedef {Object} ChartTokens
 * @property {'svg'} renderer
 * @property {string} fontFamily
 * @property {string[]} palette
 * @property {{ lineColor: string, lineWidth: number, fillStart: string, fillEnd: string }} area
 * @property {{ positiveColor: string, negativeColor: string, barWidth: number, radius: number }} divergingBar
 * @property {{ labelColor: string, labelSize: number, gridlineColor: string, gridlineDash: [number, number], gridlineWidth: number }} axis
 * @property {{ backgroundColor: string, borderColor: string, borderRadius: number, textColor: string, fontSize: number }} tooltip
 * @property {string} disclosureRule
 */

/** @type {ChartTokens} */
export const CHART_TOKENS = {
  renderer: 'svg',
  fontFamily: TYPOGRAPHY_TOKENS.fontFamily.sans,
  palette: [
    COLOR_TOKENS.accent.coral,
    COLOR_TOKENS.accent.teal,
    COLOR_TOKENS.chart.ringBlue,
    COLOR_TOKENS.accent.gold,
    COLOR_TOKENS.accent.orange,
    COLOR_TOKENS.text.subtle,
  ],
  area: {
    lineColor: COLOR_TOKENS.chart.area,
    lineWidth: 1.8,
    fillStart: 'rgba(59, 174, 160, 0.48)',
    fillEnd: 'rgba(59, 174, 160, 0.02)',
  },
  divergingBar: {
    positiveColor: COLOR_TOKENS.chart.barUp,
    negativeColor: COLOR_TOKENS.chart.barDown,
    barWidth: 10,
    radius: 5,
  },
  axis: {
    labelColor: COLOR_TOKENS.text.muted,
    labelSize: 11,
    gridlineColor: COLOR_TOKENS.border.gridline,
    gridlineDash: [3, 4],
    gridlineWidth: 1,
  },
  tooltip: {
    backgroundColor: COLOR_TOKENS.text.primary,
    borderColor: '#27272a',
    borderRadius: 8,
    textColor: COLOR_TOKENS.text.inverse,
    fontSize: 12,
  },
  disclosureRule:
    '当图表数据缺乏真实业务口径或由演示样例填充时，必须在副标题或图注中显式标注“演示数据”。',
};

/**
 * Build a baseline ECharts option conforming to Norm A (Light Mode V1.0).
 *
 * @param {Record<string, any>} [overrides]
 * @param {{ reducedMotion?: boolean }} [options]
 * @returns {Record<string, any>}
 */
export function createBaseChartOption(overrides = {}, options = {}) {
  const reducedMotion = Boolean(options.reducedMotion);

  const base = {
    animation: !reducedMotion,
    animationDuration: reducedMotion ? 0 : 420,
    animationEasing: 'cubicOut',
    color: CHART_TOKENS.palette,
    textStyle: {
      fontFamily: CHART_TOKENS.fontFamily,
      color: COLOR_TOKENS.text.muted,
      fontSize: CHART_TOKENS.axis.labelSize,
    },
    tooltip: {
      backgroundColor: CHART_TOKENS.tooltip.backgroundColor,
      borderColor: CHART_TOKENS.tooltip.borderColor,
      borderWidth: 1,
      padding: [6, 10],
      textStyle: {
        color: CHART_TOKENS.tooltip.textColor,
        fontSize: CHART_TOKENS.tooltip.fontSize,
        fontFamily: CHART_TOKENS.fontFamily,
      },
      extraCssText: `border-radius:${CHART_TOKENS.tooltip.borderRadius}px;box-shadow:0 8px 20px -6px rgba(24,24,27,0.28);`,
    },
    grid: {
      left: 42,
      right: 16,
      top: 18,
      bottom: 26,
      containLabel: false,
    },
  };

  return {
    ...base,
    ...overrides,
    textStyle: {
      ...base.textStyle,
      ...(overrides.textStyle || {}),
    },
    tooltip: {
      ...base.tooltip,
      ...(overrides.tooltip || {}),
      textStyle: {
        ...base.tooltip.textStyle,
        ...(overrides.tooltip?.textStyle || {}),
      },
    },
    grid: overrides.grid ? { ...base.grid, ...overrides.grid } : base.grid,
  };
}
