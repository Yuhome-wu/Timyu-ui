/**
 * My Design System V1.0 - Chart Fixtures
 *
 * STRICTLY SEPARATED:
 * 1. NORM_A_DEMO_CHARTS: Reusable ECharts (SVG) demo configurations (explicitly demo data).
 * 2. NORM_B_DASHBOARD_SVG_ARCHIVE: Read-only archival record of the Dashboard screenshot
 *    reproduction hand-crafted inline SVG specs (preserved verbatim, never mixed into Norm A).
 */

import * as echarts from 'echarts';
import { CHART_TOKENS, COLOR_TOKENS } from '../tokens/index.js';

export const NORM_A_AREA_OPTION = {
  tooltip: {
    trigger: 'axis',
    valueFormatter: (v) => `${v}k 次`,
  },
  grid: { left: 44, right: 16, top: 18, bottom: 26 },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: CHART_TOKENS.axis.labelColor, fontSize: CHART_TOKENS.axis.labelSize },
  },
  yAxis: {
    type: 'value',
    min: 0,
    max: 10,
    interval: 2,
    axisLabel: {
      color: CHART_TOKENS.axis.labelColor,
      fontSize: CHART_TOKENS.axis.labelSize,
      formatter: '{value}k',
    },
    splitLine: {
      lineStyle: {
        color: CHART_TOKENS.axis.gridlineColor,
        type: CHART_TOKENS.axis.gridlineDash,
        width: CHART_TOKENS.axis.gridlineWidth,
      },
    },
  },
  series: [
    {
      name: '日均调用量',
      type: 'line',
      smooth: false,
      symbol: 'circle',
      symbolSize: 6,
      showSymbol: false,
      lineStyle: { color: CHART_TOKENS.area.lineColor, width: CHART_TOKENS.area.lineWidth },
      itemStyle: { color: CHART_TOKENS.area.lineColor },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: CHART_TOKENS.area.fillStart },
          { offset: 1, color: CHART_TOKENS.area.fillEnd },
        ]),
      },
      data: [4.2, 4.8, 6.9, 6.4, 5.6, 7.2, 8.6],
    },
  ],
};

export const NORM_A_DIVERGING_BAR_OPTION = {
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'shadow' },
  },
  grid: { left: 24, right: 18, top: 16, bottom: 24 },
  xAxis: {
    type: 'category',
    data: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8'],
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: CHART_TOKENS.axis.labelColor, fontSize: CHART_TOKENS.axis.labelSize },
  },
  yAxis: {
    type: 'value',
    show: false,
  },
  series: [
    {
      name: '净流入',
      type: 'bar',
      stack: 'flow',
      barWidth: CHART_TOKENS.divergingBar.barWidth,
      itemStyle: {
        color: CHART_TOKENS.divergingBar.positiveColor,
        borderRadius: [CHART_TOKENS.divergingBar.radius, CHART_TOKENS.divergingBar.radius, 0, 0],
      },
      data: [52, 44, 68, 59, 36, 71, 78, 32],
    },
    {
      name: '净流出',
      type: 'bar',
      stack: 'flow',
      barWidth: CHART_TOKENS.divergingBar.barWidth,
      itemStyle: {
        color: CHART_TOKENS.divergingBar.negativeColor,
        borderRadius: [0, 0, CHART_TOKENS.divergingBar.radius, CHART_TOKENS.divergingBar.radius],
      },
      data: [-48, -40, -76, -50, -62, -58, -34, -60],
    },
  ],
};

export const NORM_A_RING_OPTION = {
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c}%',
  },
  legend: {
    bottom: 0,
    itemWidth: 10,
    itemHeight: 10,
    textStyle: { color: CHART_TOKENS.axis.labelColor, fontSize: 11 },
  },
  color: CHART_TOKENS.palette,
  series: [
    {
      name: '服务健康分布',
      type: 'pie',
      radius: ['48%', '72%'],
      center: ['50%', '43%'],
      itemStyle: {
        borderRadius: 6,
        borderColor: COLOR_TOKENS.surface.card,
        borderWidth: 2,
      },
      label: { show: false },
      data: [
        { value: 58, name: '健康' },
        { value: 22, name: '良好' },
        { value: 11, name: '观察' },
        { value: 5, name: '预警' },
        { value: 3, name: '降级' },
        { value: 1, name: '离线' },
      ],
    },
  ],
};

/**
 * Chart Norm B: Read-Only Archive Metadata of Dashboard Hand-Crafted Inline SVG Specs.
 * Source of truth: `docs/cases/dashboard-zh-repro/DESIGN.md` & `backup/index.html`.
 */
export const NORM_B_DASHBOARD_SVG_ARCHIVE = [
  {
    id: 'area-svg',
    name: '总收入面积图（内联 SVG 归档）',
    viewBox: '0 0 472 250',
    plotArea: 'X: 34→454, Y: 20→220；Y 轴 $1k–$6k 等距 40 单位',
    styling: '虚线网格 3/4 (#e5e7eb)、折线宽 1.6 (#3baea0)、垂直渐变 52%→0%',
    hardcodedValues: '周一→周日: $3k / $3k / $5k / $5k / $4k / $4k / $5.9k',
  },
  {
    id: 'bar-svg',
    name: '总收益双向胶囊柱（内联 SVG 归档）',
    viewBox: '0 0 352 180',
    plotArea: '上下段在 y=86 相接；柱宽 10、柱心间距 43、外端圆角 5；无坐标轴',
    styling: '上段琥珀橙 (#f59e0b)、下段深青蓝 (#155e75)',
    hardcodedValues: '上段 [64,48,72,64,34,76,84,28]；下段 [68,56,92,56,72,72,40,72]',
  },
  {
    id: 'ring-svg',
    name: '车辆状况进度环（SVG 规格归档）',
    viewBox: '0 0 44 44 (渲染 42×42px)',
    plotArea: '圆心 (22, 22)、半径 19、线宽 3、顺时针圆头描边',
    styling: '轨道 #f4f4f5；6 级色值 #f26b3a / #2ca59d / #1e5f74 / #f5a623 / #fb923c / #52525b',
    hardcodedValues: '55% / 20% / 12% / 7% / 4% / 2%（现由 AnimatedCircularProgressBar 承载）',
  },
  {
    id: 'portrait-svg',
    name: '客户卡人物插画（内联 SVG 归档）',
    viewBox: '0 0 126 136 (桌面 76px 宽)',
    plotArea: '底部贴齐卡片下沿，右侧配网页文本 +6.2% (#22c55e)',
    styling: '线条与填充跟随 --ink，留白跟随 --background',
    hardcodedValues: '固定品牌插画路径，归档于参考案例，不纳入通用组件库',
  },
];
