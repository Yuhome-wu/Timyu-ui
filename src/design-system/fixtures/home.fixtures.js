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

/**
 * 更新条目额外要求真实日期（YYYY.MM.DD），纯入口不写日期。
 * @typedef {HomeNavEntry & { date: string }} HomeUpdateEntry
 */

/** 同日的多条更新共用同一个 date，首页按日期分组。
 * @type {HomeUpdateEntry[]} */
export const HOME_RECENT_UPDATES = [
  {
    id: 'jelly-dock',
    date: '2026.12.13',
    label: '果冻导航',
    note: '顶部导航沿用程序坞的放大与回弹。',
    section: 'motion',
    target: 'JellyDock',
  },
  {
    id: 'floating-sidebar',
    date: '2026.12.13',
    label: '悬浮侧栏',
    note: '收起目录后，刷新仍能记住选择。',
    section: 'patterns',
    target: 'FloatingSidebar',
  },
  {
    id: 'magic-card',
    date: '2026.12.13',
    label: '聚光卡片',
    note: '聚光留在卡片内，边框保持中性。',
    section: 'motion',
    target: 'MagicCard',
  },
];

/** 实验室入口：只保留可用的三个工坊，避免空占位卡片。
 * @type {HomeNavEntry[]} */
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
    note: '切换体验图标变形与 Kubai 动态图标。',
    section: 'morphicons',
  },
  {
    id: 'glasswork',
    label: '液态玻璃',
    note: '调节 Glasswork 液态玻璃的着色、模糊与边缘折射，复制当前 CSS。',
    section: 'glasswork',
  },
];
