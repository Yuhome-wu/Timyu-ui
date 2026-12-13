/**
 * 首页「最近更新」与实验室入口的导航数据（纯数据，与视觉无关）。
 * 只写真实存在的站内目标与用途，不编造发布日期、版本号或状态。
 *
 * @typedef {Object} HomeNavEntry
 * @property {string} id 唯一 id
 * @property {string} label 条目名称
 * @property {string} note 一句用途说明
 * @property {string} section 目标路由 id
 * @property {string} [target] 子目标 docId（对应示例卡 data-doc-id）
 */

/** @type {HomeNavEntry[]} */
export const HOME_RECENT_UPDATES = [
  {
    id: 'sidebar-search',
    label: '悬浮侧栏与站内搜索',
    note: '组合组件 · 目录导航与 Ctrl K 检索',
    section: 'patterns',
    target: 'FloatingSidebar',
  },
  {
    id: 'backgrounds',
    label: '动态背景',
    note: '实验室 · ShapeGrid 与 Grainient 画布',
    section: 'backgrounds',
  },
  {
    id: 'morphicons',
    label: '动态图标',
    note: '实验室 · MorphIcon 图标变形',
    section: 'morphicons',
  },
];

/** 实验室入口：只保留两个可用工坊，避免空占位卡片。 */
export const LAB_ENTRIES = [
  {
    id: 'backgrounds',
    label: '动态背景',
    note: '调整网格与流动色彩的参数，预览背景效果。',
    section: 'backgrounds',
  },
  {
    id: 'morphicons',
    label: '动态图标',
    note: '预览图标在不同状态之间的变形。',
    section: 'morphicons',
  },
];
