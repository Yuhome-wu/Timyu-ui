/**
 * 首页互动作品「四色叠影」的配色数据（纯数据，与视觉无关）。
 *
 * 渐变值统一取自 `COLOR_TOKENS.gradient.*.css`，与 `tokens.css` 里的 `--ds-gradient-*` 同源；
 * 复制出去的是字面量声明，不依赖本项目变量，粘到任意样式表都能直接用。
 *
 * @typedef {Object} PaletteFixture
 * @property {string} id 唯一 id
 * @property {string} name 色名
 * @property {string} cssVar 色片与色样渲染用的渐变变量
 * @property {string} css 可直接带走的 `linear-gradient(...)` 值
 */

import { COLOR_TOKENS } from '../tokens/colors.js';

/** @type {PaletteFixture[]} */
export const PALETTE_FIXTURES = [
  {
    id: 'mist-peach',
    name: '雾桃',
    cssVar: '--ds-gradient-mist-peach',
    css: COLOR_TOKENS.gradient.mistPeach.css,
  },
  {
    id: 'mint-sky',
    name: '薄荷天空',
    cssVar: '--ds-gradient-mint-sky',
    css: COLOR_TOKENS.gradient.mintSky.css,
  },
  {
    id: 'aqua-blush',
    name: '水蓝浅绯',
    cssVar: '--ds-gradient-aqua-blush',
    css: COLOR_TOKENS.gradient.aquaBlush.css,
  },
  {
    id: 'apricot-ice',
    name: '杏色冰川',
    cssVar: '--ds-gradient-apricot-ice',
    css: COLOR_TOKENS.gradient.apricotIce.css,
  },
];
