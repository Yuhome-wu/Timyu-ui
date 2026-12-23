/**
 * Kubai Icons 离线元数据访问与纯筛选逻辑（不含 JSX）。
 *
 * 原始元数据由 scripts/kubai-index.mjs 从官方索引生成到 kubai.metadata.js；
 * 这里负责展开为可直接搜索的列表，以及风格切换、分类计数、收藏筛选等纯函数。
 *
 * @typedef {Object} KubaiIconEntry
 * @property {string} name 官方 kebab-case 图标名
 * @property {string} category 分类 ID
 * @property {string} categoryZh 分类中文名
 * @property {string} categoryEn 分类英文名
 * @property {string[]} tags 搜索标签
 * @property {string} zh 官方中文名（缺省为空字符串）
 * @property {string} searchText 已归一化的名称 / 标签 / 分类检索串
 */

import {
  KUBAI_CATEGORIES,
  KUBAI_COUNTS,
  KUBAI_RAW_STYLES,
  KUBAI_SOURCE_URL,
  KUBAI_VERSION,
} from './kubai.metadata.js';

export { KUBAI_CATEGORIES, KUBAI_COUNTS, KUBAI_SOURCE_URL, KUBAI_VERSION };

/** @type {Array<'layered' | 'duotone' | 'line'>} */
export const KUBAI_STYLE_TYPES = ['layered', 'duotone', 'line'];

/** @type {Record<'layered' | 'duotone' | 'line', string>} */
export const KUBAI_STYLE_LABELS = {
  layered: '分层',
  duotone: '双色',
  line: '线性',
};

/** JellyRadio 三风格选项，按协议顺序排列。 */
export const KUBAI_STYLE_OPTIONS = KUBAI_STYLE_TYPES.map((id) => ({
  id,
  label: KUBAI_STYLE_LABELS[id],
}));

/** @type {Record<string, { id: string, zh: string, en: string }>} */
export const KUBAI_CATEGORY_BY_ID = Object.fromEntries(
  KUBAI_CATEGORIES.map((category) => [category.id, category])
);

/** 分类选择器选项：全部 + 官方 26 个分类。 */
export const KUBAI_CATEGORY_OPTIONS = [
  { id: 'all', zh: '全部分类', en: 'All' },
  ...KUBAI_CATEGORIES.map((category) => ({
    id: category.id,
    zh: category.zh,
    en: category.en,
  })),
];

const normalize = (value) => String(value ?? '').toLowerCase();

function expandEntries(rawEntries) {
  return rawEntries.map(([name, categoryIndex, tags, zh]) => {
    const category = KUBAI_CATEGORIES[categoryIndex] ?? KUBAI_CATEGORIES[0];
    const tagList = tags ? String(tags).split('|').filter(Boolean) : [];
    const zhLabel = zh ? String(zh) : '';
    const searchText = normalize(
      [
        name,
        zhLabel,
        category?.id,
        category?.zh,
        category?.en,
        tagList.join(' '),
      ].join(' ')
    );
    return {
      name,
      category: category?.id ?? '',
      categoryZh: category?.zh ?? '',
      categoryEn: category?.en ?? '',
      tags: tagList,
      zh: zhLabel,
      searchText,
    };
  });
}

/** @type {Record<'layered' | 'duotone' | 'line', KubaiIconEntry[]>} */
export const KUBAI_ICONS_BY_STYLE = Object.fromEntries(
  KUBAI_STYLE_TYPES.map((styleType) => [
    styleType,
    expandEntries(KUBAI_RAW_STYLES[styleType] ?? []),
  ])
);

const KUBAI_ICON_MAPS = Object.fromEntries(
  KUBAI_STYLE_TYPES.map((styleType) => [
    styleType,
    new Map(KUBAI_ICONS_BY_STYLE[styleType].map((item) => [item.name, item])),
  ])
);

/**
 * 读取指定风格的完整图标列表。
 * @param {'layered' | 'duotone' | 'line'} styleType
 * @returns {KubaiIconEntry[]}
 */
export function getKubaiIcons(styleType) {
  return KUBAI_ICONS_BY_STYLE[styleType] ?? KUBAI_ICONS_BY_STYLE.layered;
}

/**
 * 是否在指定风格中存在同名图标。
 * @param {'layered' | 'duotone' | 'line'} styleType
 * @param {string} name
 * @returns {boolean}
 */
export function hasKubaiIcon(styleType, name) {
  return Boolean(KUBAI_ICON_MAPS[styleType]?.has(name));
}

/**
 * 读取单个图标元数据。
 * @param {'layered' | 'duotone' | 'line'} styleType
 * @param {string} name
 * @returns {KubaiIconEntry | null}
 */
export function getKubaiIcon(styleType, name) {
  return KUBAI_ICON_MAPS[styleType]?.get(name) ?? null;
}

/**
 * 收藏键协议：`styleType:name`。
 * @param {'layered' | 'duotone' | 'line'} styleType
 * @param {string} name
 * @returns {string}
 */
export function toKubaiFavoriteKey(styleType, name) {
  return `${styleType}:${name}`;
}

/**
 * 按名称、标签、官方中文名与分类搜索并筛选当前风格图标。
 *
 * @param {'layered' | 'duotone' | 'line'} styleType
 * @param {Object} [options]
 * @param {string} [options.query]
 * @param {string} [options.category]
 * @param {boolean} [options.favoritesOnly]
 * @param {string[]} [options.favorites]
 * @returns {KubaiIconEntry[]}
 */
export function filterKubaiIcons(
  styleType,
  { query = '', category = 'all', favoritesOnly = false, favorites = [] } = {}
) {
  const tokens = normalize(query).trim().split(/\s+/).filter(Boolean);
  const favoriteSet = favoritesOnly ? new Set(favorites) : null;
  return getKubaiIcons(styleType).filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (favoriteSet && !favoriteSet.has(toKubaiFavoriteKey(styleType, item.name))) return false;
    if (!tokens.length) return true;
    return tokens.every((token) => item.searchText.includes(token));
  });
}

/**
 * 分类计数（默认按当前搜索与收藏筛选，忽略当前分类选择）。
 *
 * @param {'layered' | 'duotone' | 'line'} styleType
 * @param {Object} [options]
 * @param {string} [options.query]
 * @param {boolean} [options.favoritesOnly]
 * @param {string[]} [options.favorites]
 * @returns {Record<string, number>} 以分类 ID 为键；`all` 为总数
 */
export function getKubaiCategoryCounts(
  styleType,
  { query = '', favoritesOnly = false, favorites = [] } = {}
) {
  const items = filterKubaiIcons(styleType, {
    query,
    category: 'all',
    favoritesOnly,
    favorites,
  });
  const counts = { all: items.length };
  for (const item of items) {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
  }
  return counts;
}

/**
 * 切换风格时优先保留同名图标；目标风格没有同名图标时回退到同分类首个图标。
 *
 * @param {Object} options
 * @param {string} options.name 当前图标名
 * @param {'layered' | 'duotone' | 'line'} options.fromStyle 当前风格
 * @param {'layered' | 'duotone' | 'line'} options.toStyle 目标风格
 * @returns {{ styleType: string, name: string, missing: boolean, notice: string }}
 */
export function resolveKubaiStyleSwitch({ name, fromStyle, toStyle }) {
  const targetItems = getKubaiIcons(toStyle);
  if (hasKubaiIcon(toStyle, name)) {
    return { styleType: toStyle, name, missing: false, notice: '' };
  }
  const current = getKubaiIcon(fromStyle, name);
  const sameCategory =
    current && current.category !== 'all'
      ? targetItems.find((item) => item.category === current.category)
      : null;
  const fallback = sameCategory ?? targetItems[0] ?? null;
  const fallbackName = fallback?.name ?? '';
  const label = KUBAI_STYLE_LABELS[toStyle] ?? toStyle;
  const notice = fallbackName
    ? `「${name}」在${label}风格暂无同名图标，已切换到同分类的「${fallbackName}」`
    : `「${name}」在${label}风格暂无同名图标`;
  return { styleType: toStyle, name: fallbackName, missing: true, notice };
}
