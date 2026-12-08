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

function adaptAxisForDark(axis, darkLabel, darkGrid) {
  if (!axis) return axis;
  const patchOne = (item) => {
    if (!item || typeof item !== 'object') return item;
    const next = { ...item };
    if (next.axisLabel) {
      next.axisLabel = { ...next.axisLabel, color: darkLabel };
    }
    if (next.splitLine?.lineStyle) {
      next.splitLine = {
        ...next.splitLine,
        lineStyle: { ...next.splitLine.lineStyle, color: darkGrid },
      };
    }
    return next;
  };
  return Array.isArray(axis) ? axis.map(patchOne) : patchOne(axis);
}

/**
 * Build a baseline ECharts option conforming to Norm A (Light & Dark adaptive).
 *
 * @param {Record<string, any>} [overrides]
 * @param {{ reducedMotion?: boolean, dark?: boolean }} [options]
 * @returns {Record<string, any>}
 */
export function createBaseChartOption(overrides = {}, options = {}) {
  const reducedMotion = Boolean(options.reducedMotion);
  const dark = Boolean(options.dark);

  const labelColor = dark ? '#a1a1aa' : COLOR_TOKENS.text.muted;
  const gridlineColor = dark ? '#27272a' : CHART_TOKENS.axis.gridlineColor;
  const cardSurface = dark ? '#121215' : COLOR_TOKENS.surface.card;

  const base = {
    animation: !reducedMotion,
    animationDuration: reducedMotion ? 0 : 420,
    animationEasing: 'cubicOut',
    color: CHART_TOKENS.palette,
    textStyle: {
      fontFamily: CHART_TOKENS.fontFamily,
      color: labelColor,
      fontSize: CHART_TOKENS.axis.labelSize,
    },
    tooltip: {
      backgroundColor: dark ? '#18181b' : CHART_TOKENS.tooltip.backgroundColor,
      borderColor: dark ? '#3f3f46' : CHART_TOKENS.tooltip.borderColor,
      borderWidth: 1,
      padding: [6, 10],
      textStyle: {
        color: dark ? '#fafafa' : CHART_TOKENS.tooltip.textColor,
        fontSize: CHART_TOKENS.tooltip.fontSize,
        fontFamily: CHART_TOKENS.fontFamily,
      },
      extraCssText: `border-radius:${CHART_TOKENS.tooltip.borderRadius}px;box-shadow:0 8px 20px -6px rgba(0,0,0,${dark ? '0.55' : '0.28'});`,
    },
    grid: {
      left: 42,
      right: 16,
      top: 18,
      bottom: 26,
      containLabel: false,
    },
  };

  const adaptedOverrides = dark
    ? {
        ...overrides,
        xAxis: adaptAxisForDark(overrides.xAxis, labelColor, gridlineColor),
        yAxis: adaptAxisForDark(overrides.yAxis, labelColor, gridlineColor),
        legend: overrides.legend
          ? {
              ...overrides.legend,
              textStyle: {
                ...(overrides.legend.textStyle || {}),
                color: labelColor,
              },
            }
          : overrides.legend,
        series: Array.isArray(overrides.series)
          ? overrides.series.map((s) =>
              s?.type === 'pie' && s.itemStyle?.borderColor === COLOR_TOKENS.surface.card
                ? { ...s, itemStyle: { ...s.itemStyle, borderColor: cardSurface } }
                : s
            )
          : overrides.series,
      }
    : overrides;

  return {
    ...base,
    ...adaptedOverrides,
    textStyle: {
      ...base.textStyle,
      ...(adaptedOverrides.textStyle || {}),
    },
    tooltip: {
      ...base.tooltip,
      ...(adaptedOverrides.tooltip || {}),
      textStyle: {
        ...base.tooltip.textStyle,
        ...(adaptedOverrides.tooltip?.textStyle || {}),
      },
    },
    grid: adaptedOverrides.grid ? { ...base.grid, ...adaptedOverrides.grid } : base.grid,
  };
}
