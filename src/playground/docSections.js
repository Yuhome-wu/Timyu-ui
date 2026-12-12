import {
  BarChart3,
  BookOpen,
  Boxes,
  Compass,
  Grid2x2,
  Layers,
  Palette,
  Ruler,
  Shapes,
  Sparkles,
  Type,
  Wand2,
} from 'lucide-react';

/**
 * @typedef {Object} DocSection
 * @property {string} id Hash 路由标识（`/playground#<id>`）
 * @property {string} group 侧边栏分组名称
 * @property {string} index 两位数章节序号，页面标题与侧边栏徽标共用
 * @property {string} label 章节标题
 * @property {import('react').ComponentType<any>} icon 侧边栏图标
 */

/**
 * 文档站章节元数据唯一数据源：侧边栏分组、徽标序号与各板块标题均从这里读取。
 * @type {DocSection[]}
 */
export const DOC_SECTIONS = [
  { id: 'principles', group: '基础规范', index: '01', label: '设计概览', icon: Compass },
  { id: 'colors', group: '基础规范', index: '02', label: '色彩系统', icon: Palette },
  { id: 'typography', group: '基础规范', index: '03', label: '字体排版', icon: Type },
  { id: 'spacing', group: '基础规范', index: '04', label: '间距系统', icon: Ruler },
  { id: 'layout', group: '基础规范', index: '05', label: '布局与响应式', icon: Grid2x2 },
  { id: 'primitives', group: '组件资产', index: '06', label: '基础组件', icon: Boxes },
  { id: 'patterns', group: '组件资产', index: '07', label: '组合组件', icon: Layers },
  { id: 'charts', group: '专项工坊', index: '08', label: '图表规范', icon: BarChart3 },
  { id: 'motion', group: '专项工坊', index: '09', label: '交互与动画', icon: Sparkles },
  { id: 'backgrounds', group: '专项工坊', index: '10', label: 'Background Studio', icon: Wand2 },
  { id: 'morphicons', group: '专项工坊', index: '11', label: 'MorphIcon Studio', icon: Shapes },
  { id: 'templates', group: '专项工坊', index: '12', label: '参考案例', icon: BookOpen },
];

/**
 * 生成板块标题 `"NN. 名称"`，供各板块 h1 与搜索索引共用，避免出现与 DOC_SECTIONS 不一致的旧标题。
 *
 * @param {string} id 板块 id（对应 DOC_SECTIONS）
 * @returns {string} 未知 id 返回空字符串
 */
export function getSectionTitle(id) {
  const section = DOC_SECTIONS.find((entry) => entry.id === id);
  return section ? `${section.index}. ${section.label}` : '';
}
