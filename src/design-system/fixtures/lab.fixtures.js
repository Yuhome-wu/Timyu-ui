/**
 * 实验室（#lab）展示元数据与可收藏资产定义（纯数据，与界面实现解耦）。
 *
 * - 三个实验入口直接复用 `LAB_ENTRIES`，不改变首页或路由结构。
 * - 四组渐变直接复用 `PALETTE_FIXTURES` 与 `COLOR_TOKENS.gradient`，保证复制值与真实令牌同源。
 *
 * @typedef {Object} LabExperimentItem
 * @property {string} id 资产唯一 ID（与路由 section 对应）
 * @property {'experiment'} kind 资产类别
 * @property {string} label 实验名称
 * @property {string} note 简洁说明
 * @property {string} section 目标路由 id
 * @property {string} meta 轻量化技术副标
 * @property {string} actionLabel 进入工坊文案
 */

/**
 * @typedef {Object} LabPaletteItem
 * @property {string} id 资产唯一 ID
 * @property {'palette'} kind 资产类别
 * @property {string} name 色名
 * @property {string} source 来源系列
 * @property {string} cssVar 渐变 CSS 变量名
 * @property {string} css 真实 linear-gradient 值
 * @property {string} declaration 可直接复制使用的 CSS 声明
 * @property {string} from 起始色值
 * @property {string} to 终止色值
 */

import { COLOR_TOKENS } from '../tokens/colors.js';
import { LAB_ENTRIES } from './home.fixtures.js';
import { PALETTE_FIXTURES } from './palette.fixtures.js';

const EXPERIMENT_META = {
  backgrounds: {
    meta: 'ShapeGrid · Grainient',
    actionLabel: '进入工坊',
  },
  morphicons: {
    meta: 'MorphIcon · Kubai',
    actionLabel: '进入工坊',
  },
  glasswork: {
    meta: 'Glasswork · Liquid Glass',
    actionLabel: '进入工坊',
  },
};

const PALETTE_GRADIENT_KEY = {
  'mist-peach': 'mistPeach',
  'mint-sky': 'mintSky',
  'aqua-blush': 'aquaBlush',
  'apricot-ice': 'apricotIce',
};

/** 实验室交互实验条目（3 项）
 * @type {LabExperimentItem[]} */
export const LAB_EXPERIMENTS = LAB_ENTRIES.map((entry) => {
  const extra = EXPERIMENT_META[entry.id] ?? { meta: 'Interactive', actionLabel: '进入工坊' };
  return {
    id: entry.id,
    kind: 'experiment',
    label: entry.label,
    note: entry.note,
    section: entry.section,
    meta: extra.meta,
    actionLabel: extra.actionLabel,
  };
});

/** 实验室渐变收藏条目（4 项，与 PALETTE_FIXTURES / tokens.css 完全同源）
 * @type {LabPaletteItem[]} */
export const LAB_PALETTES = PALETTE_FIXTURES.map((palette) => {
  const tokenKey = PALETTE_GRADIENT_KEY[palette.id];
  const tokenEntry = tokenKey ? COLOR_TOKENS.gradient[tokenKey] : null;
  return {
    id: palette.id,
    kind: 'palette',
    name: palette.name,
    source: 'Pastel Aurora',
    cssVar: palette.cssVar,
    css: palette.css,
    declaration: `background: ${palette.css};`,
    from: tokenEntry?.from ?? '',
    to: tokenEntry?.to ?? '',
  };
});

/** 本期允许在本机收藏的全部 7 个资产 ID（按页面展示顺序排列）
 * @type {string[]} */
export const LAB_ASSET_IDS = [
  ...LAB_EXPERIMENTS.map((item) => item.id),
  ...LAB_PALETTES.map((item) => item.id),
];
