/**
 * 文档站搜索索引（纯数据，与视觉无关）。
 *
 * 每条记录精确到区块终点：`section` 为板块 id，`target` 对应示例卡的 `data-doc-id`，
 * 空字符串表示板块顶部。label 为中文名，meta 为英文组件名；keywords 为可搜别名，
 * 三者都会参与 cmdk 的过滤匹配。
 *
 * @typedef {Object} DocSearchTarget
 * @property {string} section 板块 id（对应 DOC_SECTIONS）
 * @property {string} target 示例卡 docId，'' 表示板块顶部
 * @property {string} label 中文名称
 * @property {string} meta 英文组件名 / 补充说明
 * @property {string[]} [keywords] 组件别名（中文俗称、缩写、相关英文）
 *
 * 注意：参考案例不写在这里，由 DocSearch 直接读取 CASE_SHOWCASE_LIST 生成；
 * 案例条目的 target 就是作品 id（进入 `#templates/<id>` 单件复盘），别名按作品各自声明。
 */

/** @type {DocSearchTarget[]} */
export const DOC_SEARCH_TARGETS = [
  // 06 基础组件
  {
    section: 'primitives',
    target: 'Button',
    label: '按钮与表单控件',
    meta: 'Button · Input · Select · Checkbox · Switch',
    keywords: ['按钮', 'btn', '表单', 'form', '输入框', 'input', '下拉', 'select', '勾选', 'checkbox', '开关', 'switch'],
  },
  {
    section: 'primitives',
    target: 'MorphingDialog',
    label: '浮层与弹出交互',
    meta: 'MorphingDialog · MorphingPopover · SpringDrawer',
    keywords: [
      '弹窗',
      '对话框',
      'dialog',
      'modal',
      'morphingdialog',
      '气泡',
      'popover',
      'morphingpopover',
      '抽屉',
      'drawer',
      'springdrawer',
      '菜单',
      'menu',
      'dropdownmenu',
      '提示',
      'tooltip',
    ],
  },
  {
    section: 'primitives',
    target: 'Slider',
    label: '反馈、进度与卡片容器',
    meta: 'Tabs · Slider · Progress · Skeleton · Sonner',
    keywords: ['滑块', 'slider', '进度', 'progress', '骨架屏', 'skeleton', '标签页', 'tabs', '通知', 'sonner', '卡片', 'card'],
  },
  {
    section: 'primitives',
    target: 'Table',
    label: '数据表格与滚动容器',
    meta: 'Table · ScrollArea',
    keywords: ['表格', 'table', '数据表', '滚动', 'scroll', '列表'],
  },
  {
    section: 'primitives',
    target: 'Command',
    label: '命令检索与日期选择',
    meta: 'Command · Calendar',
    keywords: ['命令', 'command', '检索', '搜索', 'search', '日历', 'calendar', '日期', 'date'],
  },
  {
    section: 'primitives',
    target: 'IconifyIcon',
    label: '图标体系',
    meta: 'Lucide · IconifyIcon',
    keywords: ['图标', 'icon', 'iconify', 'lucide', '图标库'],
  },

  // 07 组合组件
  {
    section: 'patterns',
    target: 'StatKpiCard',
    label: 'KPI 摘要卡片',
    meta: 'StatKpiCard',
    keywords: ['指标卡', 'kpi', '统计卡', '数据卡', 'stats', '数值'],
  },
  {
    section: 'patterns',
    target: 'MetricListRow',
    label: '卡片标题与指标列表行',
    meta: 'SectionCardHeading · MetricListRow',
    keywords: ['列表', 'list', '指标行', 'metric', '卡片标题', 'heading'],
  },
  {
    section: 'patterns',
    target: 'NotificationPopover',
    label: '通知中心与指针轻提示',
    meta: 'NotificationPopover · CursorFeedbackToast',
    keywords: ['通知', 'notification', '铃铛', 'bell', '轻提示', 'toast', '已读'],
  },
  {
    section: 'patterns',
    target: 'SearchableSelect',
    label: '可搜索选择框',
    meta: 'SearchableSelect',
    keywords: ['选择框', '下拉', 'select', 'combobox', '搜索选择', '筛选'],
  },
  {
    section: 'patterns',
    target: 'CommandCombobox',
    label: '就地命令搜索',
    meta: 'CommandCombobox',
    keywords: ['命令', 'command', '搜索框', '搜索', 'search', 'combobox', '跳转'],
  },
  {
    section: 'patterns',
    target: 'FloatingSidebar',
    label: '浮动侧边栏',
    meta: 'FloatingSidebar',
    keywords: ['侧边栏', 'sidebar', '悬浮侧栏', '导航', 'nav', '折叠', '菜单', '目录'],
  },

  // 08 图表规范
  {
    section: 'charts',
    target: 'EChartCard',
    label: '矢量图表卡片',
    meta: 'EChartCard · ECharts SVG',
    keywords: ['图表', 'chart', 'echarts', 'svg', '趋势', '面积图', '柱状图', '环形图'],
  },

  // 09 交互与动画
  {
    section: 'motion',
    target: 'MagicCard',
    label: 'Magic UI 动效套件',
    meta: 'MagicCard · BorderBeam · NumberTicker',
    keywords: [
      '动效',
      'animation',
      '聚光',
      'magic',
      'magiccard',
      '流光',
      'borderbeam',
      '数字滚动',
      'numberticker',
      'blurfade',
      'ripplebutton',
      'animatedcircularprogressbar',
      'animatedthemetoggler',
      'animatedlist',
      '入场',
      '主题切换',
    ],
  },
  {
    section: 'motion',
    target: 'AnimatedList',
    label: '弹性序列入场',
    meta: 'AnimatedList',
    keywords: ['列表', 'list', '入场', 'animation', '事件流'],
  },
  {
    section: 'motion',
    target: 'LayoutMotion',
    label: '共享布局与微交互',
    meta: 'motion layoutId',
    keywords: ['动效', 'animation', '布局', 'layout', '指示条', '切换', 'tab'],
  },
  {
    section: 'motion',
    target: 'TiltedCard',
    label: '3D 视差倾斜卡片',
    meta: 'TiltedCard · TiltedCardLayer',
    keywords: ['3d', '倾斜', '卡片', 'tilt', '翻转', 'flip'],
  },
  {
    section: 'motion',
    target: 'JellyRadio',
    label: '果冻弹性单选组',
    meta: 'JellyRadio',
    keywords: ['单选', 'radio', '果冻', 'jelly', '档位'],
  },
  {
    section: 'motion',
    target: 'JellyDock',
    label: '果冻程序坞',
    meta: 'JellyDock',
    keywords: ['程序坞', 'dock', '导航', 'nav', '果冻', 'jelly'],
  },
  {
    section: 'motion',
    target: 'BounceCards',
    label: '弹性扇形翻转卡组',
    meta: 'BounceCards',
    keywords: ['卡组', '卡片', 'cards', '弹入', 'bounce', '翻转'],
  },
];

/**
 * 组件总览的分类：顺序即总览网格的分区顺序，标题全部由 DOC_SEARCH_TARGETS 的板块派生。
 *
 * @type {Array<{ section: string, label: string }>}
 */
export const COMPONENT_CATALOG_GROUPS = [
  { section: 'primitives', label: '基础组件' },
  { section: 'patterns', label: '组合组件' },
  { section: 'charts', label: '图表' },
  { section: 'motion', label: '动效' },
];

const CATALOG_GROUP_LABEL = new Map(
  COMPONENT_CATALOG_GROUPS.map((group) => [group.section, group.label])
);

/**
 * 组件总览条目：名称、英文名、别名与目标 id 全部取自 DOC_SEARCH_TARGETS，这里只补分类标签。
 * 一条即一组示例（一组可含多个控件），所以数量是「组」而不是独立控件数。
 *
 * @typedef {DocSearchTarget & { group: string }} ComponentCatalogItem
 * @type {ComponentCatalogItem[]}
 */
export const COMPONENT_CATALOG_ITEMS = DOC_SEARCH_TARGETS.filter((entry) =>
  CATALOG_GROUP_LABEL.has(entry.section)
).map((entry) => ({ ...entry, group: CATALOG_GROUP_LABEL.get(entry.section) }));

const DOC_TARGET_INDEX = new Map(
  DOC_SEARCH_TARGETS.map((entry) => [`${entry.section}/${entry.target}`, entry])
);

/**
 * 取板块与目标 id 精确对应的那一条索引，跨组、未知或不完整一律返回 null。
 *
 * @param {string} section 板块 id
 * @param {string} target 示例卡 docId
 * @returns {DocSearchTarget | null}
 */
export function getDocTarget(section, target) {
  if (!section || !target) return null;
  return DOC_TARGET_INDEX.get(`${section}/${target}`) ?? null;
}

/**
 * 组件总览的文本检索：沿用命令面板的分层打分（名称与英文名优先、别名次之），
 * 空输入原样返回，方便分类过滤直接接在后面。
 *
 * @param {ComponentCatalogItem[]} [items]
 * @param {string} [query]
 * @returns {ComponentCatalogItem[]}
 */
export function filterComponentCatalogItems(items = COMPONENT_CATALOG_ITEMS, query = '') {
  const text = toLower(query);
  if (!text) return items;
  return items
    .map((item, index) => ({
      item,
      index,
      score: scoreDocSearchEntry(
        item.target,
        text,
        buildDocSearchKeywords({
          id: item.target,
          label: item.label,
          meta: item.meta,
          aliases: item.keywords ?? [],
        })
      ),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.item);
}

/**
 * 站点入口与实验室直达项：不挂示例卡 `data-doc-id`，点击进入板块顶部。
 * 只参与命令检索与路由，不进 DOC_SECTIONS 的侧栏目录。
 * 背景、图标与液态玻璃工坊不在这里重复建条目：它们属于文档板块，别名写在 DOC_SECTIONS.keywords 里。
 *
 * @typedef {Object} DocSearchSiteTarget
 * @property {string} id 条目唯一 id
 * @property {string} section 目标路由 id（可为 home / lab）
 * @property {string} label 中文名称
 * @property {string} meta 英文名 / 补充说明
 * @property {string} category 行右侧简短分类
 * @property {string[]} [aliases] 可搜别名
 */

/** @type {DocSearchSiteTarget[]} */
export const DOC_SEARCH_SITE_TARGETS = [
  {
    id: 'site-home',
    section: 'home',
    label: '首页',
    meta: 'Home',
    category: '站点',
    aliases: ['首页', '主页', 'home', '站点首页'],
  },
  {
    id: 'site-lab',
    section: 'lab',
    label: '实验室',
    meta: 'Lab',
    category: '站点',
    aliases: ['实验室', 'lab', '实验', '工坊入口'],
  },
  {
    // 组件总览是独立站内路由（#components），不属于 12 个原有板块，也不带示例卡目标。
    id: 'site-components',
    section: 'components',
    label: '组件总览',
    meta: 'Components',
    category: '站点',
    aliases: ['组件总览', '全部组件', '组件库', '组件目录', 'components'],
  },
];

/**
 * 板块 → 行内语义分类（面板里唯一的分类文案来源）。
 * category 只在板块对象缺少 `group`（如测试的最小入参）时兜底，UI 优先用侧栏分组名。
 * 行色板不按分类绑定：选中底统一走 --ds-gradient-mint-sky，这里不存任何渐变色名。
 * @type {Record<string, { category: string }>}
 */
export const DOC_SEARCH_SECTION_TRAITS = {
  principles: { category: '基础规范' },
  colors: { category: '基础规范' },
  typography: { category: '基础规范' },
  spacing: { category: '基础规范' },
  layout: { category: '基础规范' },
  primitives: { category: '基础组件' },
  patterns: { category: '组合组件' },
  charts: { category: '工坊与案例' },
  motion: { category: '工坊与案例' },
  backgrounds: { category: '工坊与案例' },
  morphicons: {
    category: '工坊与案例',
    aliases: ['Kubai', 'Kubai Icons', 'kubai-icons', '图标工坊', '分层图标', '双色图标', '线性图标'],
  },
  glasswork: {
    category: '工坊与案例',
    aliases: ['Glasswork', 'Liquid Glass', '液态玻璃', '液态玻璃工坊', '玻璃', '折射'],
  },
  templates: { category: '站点' },
};

/** 空输入展示的精选入口 id（顺序即展示顺序），其余条目只在输入后检索。 */
export const DOC_SEARCH_QUICK_LINK_IDS = [
  'section-primitives',
  'section-patterns',
  'section-colors',
  'section-morphicons',
  'section-backgrounds',
];

/**
 * 检索分层权重：组件 docId、元数据英文名与中文名称优先，别名次之，案例 tags 最低。
 * 值越大越优先；同层内 exact > prefix > 连续子串。
 * @type {Record<string, number>}
 */
export const DOC_SEARCH_TIER_WEIGHT = {
  id: 5,
  en: 5,
  zh: 5,
  alias: 3,
  tag: 1,
};

const toLower = (value) => String(value ?? '').trim().toLowerCase();
const stripSpaces = (value) => value.replace(/\s+/g, '');

/**
 * 生成带前缀的检索字段：`id:` 组件 docId、`en:` 英文名（独立完整条目）、
 * `zh:` 中文名称、`alias:` 别名、`tag:` 案例标签（仅低优先级）。
 *
 * @param {Object} entry
 * @param {string} [entry.id] docId / 案例 id
 * @param {string} [entry.label] 中文名称
 * @param {string} [entry.meta] 英文名列表，以 `·` 分隔
 * @param {string[]} [entry.aliases] 中英文别名
 * @param {string[]} [entry.tags] 低优先级标签
 * @returns {string[]}
 */
export function buildDocSearchKeywords({ id = '', label = '', meta = '', aliases = [], tags = [] } = {}) {
  const englishNames = meta
    .split('·')
    .map((part) => part.replace(/^#/, '').trim())
    .filter((part) => part && /^[\x20-\x7e]+$/.test(part));
  const tokens = [
    id ? `id:${id}` : '',
    ...englishNames.map((name) => `en:${name}`),
    label ? `zh:${label}` : '',
  ];
  for (const alias of aliases) {
    const text = String(alias ?? '').trim();
    if (text) tokens.push(`alias:${text}`);
  }
  for (const tag of tags) {
    const text = String(tag ?? '').trim();
    if (text) tokens.push(`tag:${text}`);
  }
  return tokens.filter(Boolean);
}

/**
 * 单字段匹配：3 = 完全相等，2 = 前缀，1 = 连续子串，0 = 不命中。
 * 额外比较去空格变体，允许「searchable select」命中「SearchableSelect」，
 * 但不做跨字符模糊匹配，避免 Slider 之类被无关条目误中。
 *
 * @param {string} query 已小写去首尾空白
 * @param {string} text 已小写
 * @returns {number}
 */
function matchRank(query, text) {
  if (!query || !text) return 0;
  const variants = [
    [query, text],
    [stripSpaces(query), stripSpaces(text)],
  ];
  let best = 0;
  for (const [needle, haystack] of variants) {
    if (!needle || !haystack) continue;
    if (haystack === needle) best = Math.max(best, 3);
    else if (haystack.startsWith(needle)) best = Math.max(best, 2);
    else if (haystack.includes(needle)) best = Math.max(best, 1);
  }
  return best;
}

/**
 * cmdk `filter` 实现：`(value, search, keywords) => score`。
 * `value` 是稳定的唯一 id，只用于选中标识；排序完全由分层关键词决定，
 * 因此移动端隐藏英文 meta 不会影响排序结果。
 *
 * @param {string} _value
 * @param {string} search
 * @param {string[]} [keywords]
 * @returns {number} 0 表示不命中
 */
export function scoreDocSearchEntry(_value, search, keywords) {
  const query = toLower(search);
  if (!query) return 1;
  const tokens = Array.isArray(keywords) ? keywords : [];
  let best = 0;
  for (const token of tokens) {
    const separator = token.indexOf(':');
    if (separator <= 0) continue;
    const weight = DOC_SEARCH_TIER_WEIGHT[token.slice(0, separator)] ?? 1;
    const rank = matchRank(query, toLower(token.slice(separator + 1)));
    if (rank === 0) continue;
    best = Math.max(best, weight * 10 + rank);
  }
  return best;
}

/** 所有作品共用的搜索别名；作品专属别名写在 caseShowcase.fixtures.js 的 aliases 里。 */
const CASE_COMMON_ALIASES = ['参考案例', '案例', 'cases'];

/**
 * 组装搜索分组。`sections` 只需 `{ id, index, label, group?, keywords? }`，`cases` 只需
 * `{ id, title, kind, aliases, tags }`；案例不索引目录路径或启动命令。
 * 每个案例的 target 是它自己的 id，所以两件作品不会共用同一个落点。
 * 每条 item 额外带 `category`（行右侧的简短语义分类，也是唯一的分类信息）；
 * 分组额外带 `title`（不含编号），供面板标题使用。
 *
 * @param {Object} [options]
 * @param {Array<{ id: string, index: string, label: string, group?: string, keywords?: string[] }>} [options.sections]
 * @param {DocSearchTarget[]} [options.targets]
 * @param {Array<{ id: string, title: string, kind?: string, aliases?: string[], tags?: string[] }>} [options.cases]
 * @param {DocSearchSiteTarget[]} [options.sites] 站点入口（首页 / 实验室 / 实验室直达项）
 * @returns {Array<{ heading: string, title: string, items: Array<{ id: string, section: string, target: string, label: string, meta: string, category: string, keywords: string[] }> }>}
 */
export function buildDocSearchGroups({
  sections = [],
  targets = DOC_SEARCH_TARGETS,
  cases = [],
  sites = DOC_SEARCH_SITE_TARGETS,
} = {}) {
  const sectionItems = sections.map((section) => {
    const traits = DOC_SEARCH_SECTION_TRAITS[section.id] ?? { category: '板块' };
    return {
      id: `section-${section.id}`,
      section: section.id,
      target: '',
      // 行标签不带章节编号，编号只用于侧栏与页面标题。
      label: section.label,
      meta: section.id,
      category: section.group ?? traits.category,
      keywords: buildDocSearchKeywords({
        id: section.id,
        label: section.label,
        aliases: [`#${section.id}`, ...(section.keywords ?? []), ...(traits.aliases ?? [])],
      }),
    };
  });

  // 参考案例直接来自 CASE_SHOWCASE_LIST；专属别名写在作品数据里，这里只补所有作品共用的叫法，
  // tags 仅作低优先级补充。
  const caseItems = cases.map((item) => ({
    id: `case-${item.id}`,
    section: 'templates',
    target: item.id,
    label: item.title,
    meta: [item.id, item.kind].filter(Boolean).join(' · '),
    category: item.kind ?? '参考案例',
    keywords: buildDocSearchKeywords({
      id: item.id,
      label: item.title,
      aliases: [...(item.aliases ?? []), ...CASE_COMMON_ALIASES],
      tags: item.tags ?? [],
    }),
  }));

  // 站点入口（首页 / 实验室）：与示例卡无关，独立成组，排在板块列表之后。
  const siteItems = sites.map((entry) => ({
    id: entry.id,
    section: entry.section,
    target: '',
    label: entry.label,
    meta: entry.meta ?? '',
    category: entry.category ?? '站点',
    keywords: buildDocSearchKeywords({
      id: entry.id,
      label: entry.label,
      meta: entry.meta,
      aliases: entry.aliases ?? [],
    }),
  }));

  const demoGroups = sections
    .map((section) => {
      const traits = DOC_SEARCH_SECTION_TRAITS[section.id] ?? { category: '板块' };
      const items = targets
        .filter((entry) => entry.section === section.id)
        .map((entry) => ({
          id: `${entry.section}/${entry.target}`,
          section: entry.section,
          target: entry.target,
          label: entry.label,
          meta: entry.meta,
          category: traits.category,
          keywords: buildDocSearchKeywords({
            id: entry.target,
            label: entry.label,
            meta: entry.meta,
            aliases: entry.keywords ?? [],
          }),
        }));
      return {
        heading: `${section.index} ${section.label}`,
        title: section.label,
        items: section.id === 'templates' ? [...items, ...caseItems] : items,
      };
    })
    .filter((group) => group.items.length > 0);

  return [
    { heading: '板块', title: '板块', items: sectionItems },
    ...(siteItems.length ? [{ heading: '站点入口', title: '站点入口', items: siteItems }] : []),
    ...demoGroups,
  ];
}

/**
 * 精选入口：空输入时展示的两组合计 6 行（不占主导的“全部”入口不提供，输入即检索全量）。
 *
 * @param {Array<ReturnType<typeof buildDocSearchGroups>[number]['items'][number]>} items 全量条目（已展开）
 * @returns {Array<{ heading: string, title: string, items: Array<Object> }>} 缺失的 id 自动跳过
 */
export function buildDocSearchQuickAccess(items = []) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const pick = (ids) => ids.map((id) => byId.get(id)).filter(Boolean);
  const firstCase = items.find((item) => item.id.startsWith('case-'));

  const groups = [
    { heading: '快速访问', title: '快速访问', items: pick(DOC_SEARCH_QUICK_LINK_IDS.slice(0, 3)) },
    {
      heading: '工坊与案例',
      title: '工坊与案例',
      items: [...pick(DOC_SEARCH_QUICK_LINK_IDS.slice(3)), ...(firstCase ? [firstCase] : [])],
    },
  ];
  return groups.filter((group) => group.items.length > 0);
}

/**
 * 命令面板的检索排序（cmdk `shouldFilter=false`，排序在渲染前一次算清）：
 * 分值倒序、同分保持索引顺序，与 cmdk 内部 sort 语义一致，避免条目集切换时首项错乱。
 *
 * @param {Array<{ id: string, keywords?: string[] }>} items
 * @param {string} query 原样输入，内部小写去空白
 * @returns {Array<{ id: string, keywords?: string[] }>} 空查询原样返回
 */
export function filterDocSearchItems(items = [], query = '') {
  const text = toLower(query);
  if (!text) return items;
  return items
    .map((item, index) => ({ item, index, score: scoreDocSearchEntry(item.id, text, item.keywords) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.item);
}
