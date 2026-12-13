/**
 * 两个实验工坊共用的参数数据与导出工具（纯数据，不含 JSX）。
 *
 * 这里只放可复用的参数清单、预设与配置序列化；画布渲染器使用的原始绘制参数
 * 与调色板属于作品内部数据，由各工坊自身维护。
 */

/**
 * @typedef {Object} ShapeGridConfig
 * @property {string} shape 图形（见 SHAPE_OPTIONS）
 * @property {string} direction 漂移方向（见 DIRECTION_OPTIONS）
 * @property {number} speed 漂移速度
 * @property {number} cellSize 网格尺寸
 * @property {number} trail 轨迹衰减
 * @property {string} hoverColor 悬停高亮色
 * @property {boolean} rainbow 彩虹轨迹
 */

/**
 * @typedef {Object} GrainientConfig
 * @property {string[]} colors 渐变取色
 * @property {'linear' | 'radial'} type 渐变类型
 * @property {number} angle 角度
 * @property {number} speed 流动速度
 * @property {number} grainAmount 颗粒感
 * @property {number} silk 丝绸柔顺度
 * @property {boolean} clickSwirl 点击漩涡
 * @property {boolean} lightMode 浅色调色模式
 */

/** @type {string[]} */
export const SHAPE_OPTIONS = [
  'square',
  'hexagon',
  'tile',
  'triangle',
  'diamond',
  'circle',
  'cross',
  'dot',
];

/** @type {Array<{ id: string, label: string }>} */
export const DIRECTION_OPTIONS = [
  { id: 'diagonal', label: '斜向' },
  { id: 'right', label: '向右' },
  { id: 'left', label: '向左' },
  { id: 'up', label: '向上' },
  { id: 'down', label: '向下' },
  { id: 'none', label: '静止' },
];

/** @type {string[]} */
export const SHAPE_HOVER_SWATCHES = ['#2ca59d', '#f26b3a', '#f5a623', '#38bdf8', '#a78bfa', '#10b981'];

/** @type {Array<{ id: 'linear' | 'radial', label: string }>} */
export const GRAINIENT_TYPES = [
  { id: 'linear', label: 'Linear 线性' },
  { id: 'radial', label: 'Radial 径向' },
];

/** @type {Record<string, { label: string, dot: string, config: ShapeGridConfig }>} */
export const SHAPE_GRID_PRESETS = {
  classic: {
    label: 'Classic',
    dot: '#2ca59d',
    config: {
      shape: 'square',
      direction: 'diagonal',
      speed: 0.45,
      cellSize: 38,
      trail: 0.6,
      hoverColor: '#2ca59d',
      rainbow: false,
    },
  },
  hive: {
    label: 'Hive',
    dot: '#10b981',
    config: {
      shape: 'hexagon',
      direction: 'up',
      speed: 0.35,
      cellSize: 42,
      trail: 0.7,
      hoverColor: '#10b981',
      rainbow: false,
    },
  },
  tiles: {
    label: 'Tiles',
    dot: '#38bdf8',
    config: {
      shape: 'tile',
      direction: 'right',
      speed: 0.4,
      cellSize: 44,
      trail: 0.65,
      hoverColor: '#38bdf8',
      rainbow: false,
    },
  },
  lattice: {
    label: 'Lattice',
    dot: '#f5a623',
    config: {
      shape: 'diamond',
      direction: 'diagonal',
      speed: 0.45,
      cellSize: 40,
      trail: 0.6,
      hoverColor: '#f5a623',
      rainbow: false,
    },
  },
  rings: {
    label: 'Rings',
    dot: '#f26b3a',
    config: {
      shape: 'circle',
      direction: 'down',
      speed: 0.35,
      cellSize: 40,
      trail: 0.65,
      hoverColor: '#f26b3a',
      rainbow: false,
    },
  },
  prism: {
    label: 'Prism',
    dot: '#a78bfa',
    config: {
      shape: 'triangle',
      direction: 'diagonal',
      speed: 0.5,
      cellSize: 42,
      trail: 0.75,
      hoverColor: '#a78bfa',
      rainbow: true,
    },
  },
};

/** @type {Record<string, { label: string, dot: string, config: GrainientConfig }>} */
export const GRAINIENT_PRESETS = {
  amber: {
    label: 'Warm Amber',
    dot: '#f97316',
    config: {
      colors: ['#120f17', '#2a0f0a', '#9a3412', '#f97316', '#fed7aa'],
      type: 'linear',
      angle: 55,
      speed: 0.9,
      grainAmount: 0.08,
      silk: 0.35,
      clickSwirl: true,
      lightMode: false,
    },
  },
  teal: {
    label: 'Teal Depth',
    dot: '#2ca59d',
    config: {
      colors: ['#090d10', '#102a30', '#155e75', '#2ca59d', '#99f6e4'],
      type: 'linear',
      angle: 42,
      speed: 0.85,
      grainAmount: 0.08,
      silk: 0.4,
      clickSwirl: true,
      lightMode: false,
    },
  },
  violet: {
    label: 'Aurora Violet',
    dot: '#a78bfa',
    config: {
      colors: ['#0c0a18', '#2e1065', '#6d28d9', '#a78bfa', '#e9d5ff'],
      type: 'radial',
      angle: 120,
      speed: 1,
      grainAmount: 0.09,
      silk: 0.45,
      clickSwirl: true,
      lightMode: false,
    },
  },
  rose: {
    label: 'Sunset Rose',
    dot: '#fb7185',
    config: {
      colors: ['#160a14', '#4c0519', '#be123c', '#fb7185', '#fde68a'],
      type: 'linear',
      angle: 70,
      speed: 0.95,
      grainAmount: 0.07,
      silk: 0.35,
      clickSwirl: true,
      lightMode: false,
    },
  },
  obsidian: {
    label: 'Obsidian Gold',
    dot: '#f5a623',
    config: {
      colors: ['#09090b', '#18181b', '#451a03', '#d97706', '#fef08a'],
      type: 'radial',
      angle: 35,
      speed: 0.75,
      grainAmount: 0.1,
      silk: 0.3,
      clickSwirl: true,
      lightMode: false,
    },
  },
  ivory: {
    label: 'Soft Ivory',
    dot: '#cbd5e1',
    config: {
      colors: ['#fafafa', '#e8f7f5', '#cbd5e1', '#99f6e4', '#fef3c7'],
      type: 'linear',
      angle: 50,
      speed: 0.7,
      grainAmount: 0.05,
      silk: 0.5,
      clickSwirl: true,
      lightMode: true,
    },
  },
};

/** 动态背景的初始实验与预设：重置时保持当前预设，只还原它的默认参数。 */
export const BACKGROUND_STUDIO_DEFAULTS = {
  kind: 'shape-grid',
  shapePreset: 'classic',
  grainPreset: 'teal',
};

/** 动态图标的初始参数：重置时还原队列、速度、弹簧与描边，但不自动播放。 */
export const MORPH_STUDIO_DEFAULTS = {
  springName: 'smooth',
  speed: 1,
  stroke: 2,
  from: 'outline:Moon',
  to: 'fill:moon',
  queue: [
    'outline:Moon',
    'fill:moon',
    'outline:Sun',
    'fill:play',
    'outline:Copy',
    'fill:check-circle',
    'outline:Heart',
    'fill:heart',
  ],
};

/** @type {Record<string, { stiffness: number, damping: number }>} */
export const MORPH_SPRINGS = {
  smooth: { stiffness: 180, damping: 24 },
  snappy: { stiffness: 360, damping: 28 },
  bouncy: { stiffness: 320, damping: 16 },
};

/** @type {Array<{ label: string, factor: number }>} */
export const MORPH_SPEED_OPTIONS = [
  { label: '0.25×', factor: 0.25 },
  { label: '0.5×', factor: 0.5 },
  { label: '1×', factor: 1 },
  { label: '2×', factor: 2 },
];

/** @type {number[]} */
export const MORPH_STROKE_OPTIONS = [1, 1.5, 2, 2.5];

/**
 * 把可复用参数导出成缩进 2 空格的合法 JSON。
 * 传入的都是已知纯对象，直接交给原生序列化即可。
 * @param {Record<string, unknown>} payload
 * @returns {string}
 */
export function toConfigJson(payload) {
  return JSON.stringify(payload, null, 2);
}
