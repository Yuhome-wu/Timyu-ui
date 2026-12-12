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
 * 注意：参考案例不写在这里，由 DocSearch 直接读取 CASE_SHOWCASE_LIST 生成。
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
    keywords: ['侧边栏', 'sidebar', '导航', 'nav', '折叠', '菜单'],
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

/**
 * 组装搜索分组。`sections` 只需 `{ id, index, label }`，`cases` 只需
 * `{ id, title, status, tags }`；案例不索引目录路径或启动命令。
 *
 * @param {Object} [options]
 * @param {Array<{ id: string, index: string, label: string }>} [options.sections]
 * @param {DocSearchTarget[]} [options.targets]
 * @param {Array<{ id: string, title: string, status?: string, tags?: string[] }>} [options.cases]
 * @returns {Array<{ heading: string, items: Array<{ id: string, section: string, target: string, label: string, meta: string, keywords: string[] }> }>}
 */
export function buildDocSearchGroups({
  sections = [],
  targets = DOC_SEARCH_TARGETS,
  cases = [],
} = {}) {
  const sectionItems = sections.map((section) => ({
    id: `section-${section.id}`,
    section: section.id,
    target: '',
    label: `${section.index} ${section.label}`,
    meta: `#${section.id}`,
    keywords: buildDocSearchKeywords({
      id: section.id,
      label: section.label,
      aliases: [`#${section.id}`],
    }),
  }));

  // 参考案例直接来自 CASE_SHOWCASE_LIST；英文名显式声明，tags 仅作低优先级补充。
  const caseItems = cases.map((item) => ({
    id: `case-${item.id}`,
    section: 'templates',
    target: '',
    label: item.title,
    meta: [item.id, item.status, '参考案例'].filter(Boolean).join(' · '),
    keywords: buildDocSearchKeywords({
      id: item.id,
      label: item.title,
      aliases: ['Dashboard', 'dashboard', '仪表盘', '参考案例', '案例', 'cases'],
      tags: item.tags ?? [],
    }),
  }));

  const demoGroups = sections
    .map((section) => {
      const items = targets
        .filter((entry) => entry.section === section.id)
        .map((entry) => ({
          id: `${entry.section}/${entry.target}`,
          section: entry.section,
          target: entry.target,
          label: entry.label,
          meta: entry.meta,
          keywords: buildDocSearchKeywords({
            id: entry.target,
            label: entry.label,
            meta: entry.meta,
            aliases: entry.keywords ?? [],
          }),
        }));
      return {
        heading: `${section.index} ${section.label}`,
        items: section.id === 'templates' ? [...items, ...caseItems] : items,
      };
    })
    .filter((group) => group.items.length > 0);

  return [{ heading: '板块', items: sectionItems }, ...demoGroups];
}
