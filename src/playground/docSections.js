import {
  BarChart3,
  BookOpen,
  Boxes,
  Compass,
  GlassWater,
  Grid2x2,
  Layers,
  LayoutGrid,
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
 * @property {string[]} [keywords] 检索别名（顶栏叫法、俗称），不进侧栏渲染
 */

/**
 * 文档站章节元数据唯一数据源：侧边栏分组、徽标序号与各板块标题均从这里读取。
 * @type {DocSection[]}
 */
export const DOC_SECTIONS = [
  { id: 'principles', group: '基础规范', index: '01', label: '设计概览', icon: Compass, keywords: ['设计系统', '设计规范', '概览'] },
  { id: 'colors', group: '基础规范', index: '02', label: '色彩系统', icon: Palette, keywords: ['色彩', '色板', '颜色'] },
  { id: 'typography', group: '基础规范', index: '03', label: '字体排版', icon: Type, keywords: ['字体', '排版', '字阶'] },
  { id: 'spacing', group: '基础规范', index: '04', label: '间距系统', icon: Ruler, keywords: ['间距'] },
  { id: 'layout', group: '基础规范', index: '05', label: '布局与响应式', icon: Grid2x2, keywords: ['布局', '响应式'] },
  { id: 'primitives', group: '组件资产', index: '06', label: '基础组件', icon: Boxes, keywords: ['控件'] },
  { id: 'patterns', group: '组件资产', index: '07', label: '组合组件', icon: Layers, keywords: ['组合模式'] },
  { id: 'charts', group: '专项工坊', index: '08', label: '图表规范', icon: BarChart3, keywords: ['图表'] },
  { id: 'motion', group: '专项工坊', index: '09', label: '交互与动画', icon: Sparkles, keywords: ['动效', '动画'] },
  { id: 'backgrounds', group: '专项工坊', index: '10', label: 'Background Studio', icon: Wand2, keywords: ['动态背景', '背景', '画布'] },
  { id: 'morphicons', group: '专项工坊', index: '11', label: 'MorphIcon Studio', icon: Shapes, keywords: ['动态图标', '图标变形', '图标动画'] },
  { id: 'templates', group: '站点', index: '12', label: '作品', icon: BookOpen, keywords: ['参考案例', '案例'] },
  { id: 'glasswork', group: '专项工坊', index: '13', label: '液态玻璃', icon: GlassWater, keywords: ['Glasswork', 'Liquid Glass', '玻璃', '折射', '液态玻璃工坊'] },
];

/**
 * 组件总览：独立站内路由（`#components`），不占原有文档板块的序号与顺序。
 * 侧栏「组件资产」分组的首项由 DocsLayout 注入，其余板块元数据保持原样。
 *
 * @typedef {Object} DocExtraRoute
 * @property {string} id Hash 路由标识
 * @property {string} label 页面与侧栏文案
 * @property {import('react').ComponentType<any>} icon 侧栏图标
 */

/** @type {DocExtraRoute} */
export const COMPONENTS_ROUTE = { id: 'components', label: '组件总览', icon: LayoutGrid };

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

/**
 * 站点级入口：不属于文档板块，也不进侧栏目录，但同属 Hash 路由。
 * @typedef {Object} SiteRoute
 * @property {string} id Hash 路由标识
 * @property {string} label 顶栏与页面文案
 */

/** @type {SiteRoute[]} */
export const SITE_ROUTES = [
  { id: 'home', label: '首页' },
  { id: 'lab', label: '实验室' },
];

/** 空 Hash 与未知板块统一回落到首页。 */
export const DEFAULT_ROUTE_ID = 'home';

const KNOWN_ROUTE_IDS = new Set([
  ...SITE_ROUTES.map((route) => route.id),
  ...DOC_SECTIONS.map((section) => section.id),
  COMPONENTS_ROUTE.id,
]);

/**
 * @param {string} id Hash 路由标识
 * @returns {boolean} 是否为可路由入口（2 个站点入口 + 13 个文档板块 + 组件总览）
 */
export function isKnownRoute(id) {
  return KNOWN_ROUTE_IDS.has(id);
}

/**
 * 解析 Hash 路由：`#home`、`#lab`、`#templates`、`#patterns/SearchableSelect`。
 * 未知板块与空 Hash 回落到首页且不改写原始 Hash；子目标原样保留，由集成方负责定位。
 *
 * @param {string} [rawHash] 形如 `window.location.hash` 的字符串
 * @returns {{ section: string, target: string }}
 */
export function readRouteFromHash(rawHash = typeof window === 'undefined' ? '' : window.location.hash) {
  const [rawId = '', rawTarget = ''] = rawHash.replace(/^#/, '').trim().split('/');
  if (!isKnownRoute(rawId)) return { section: DEFAULT_ROUTE_ID, target: '' };
  return { section: rawId, target: rawTarget };
}

/** 当前地址是否显式指向有效路由：用于区分「首访首页」与「深链接」。 */
export function isKnownHash(rawHash = typeof window === 'undefined' ? '' : window.location.hash) {
  const [rawId = ''] = rawHash.replace(/^#/, '').trim().split('/');
  return isKnownRoute(rawId);
}

/**
 * 路由标签：文档板块取侧栏 label，站点入口取 SITE_ROUTES，组件总览取 COMPONENTS_ROUTE。
 *
 * @param {string} id Hash 路由标识
 * @returns {string} 未知 id 返回空字符串
 */
export function getRouteLabel(id) {
  const section = DOC_SECTIONS.find((entry) => entry.id === id);
  if (section) return section.label;
  if (id === COMPONENTS_ROUTE.id) return COMPONENTS_ROUTE.label;
  return SITE_ROUTES.find((route) => route.id === id)?.label ?? '';
}
