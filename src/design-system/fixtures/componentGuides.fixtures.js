import { DOC_SEARCH_TARGETS } from './docsSearch.fixtures.js';

/**
 * 组件详情补充说明（纯数据）。
 *
 * 名称与英文标识的唯一来源仍是搜索索引 `DOC_SEARCH_TARGETS`，这里只补充搜索索引不承担的
 * 三项：一句中文摘要、使用边界、可实际触发的交互状态。键为示例卡 `docId`。
 * 内容只描述真实演示行为，不复述示例卡已有的 usage / a11y。
 *
 * @typedef {Object} ComponentGuide
 * @property {string} summary 详情页副标题：一句话说明这组示例做什么
 * @property {string} boundary 使用边界：换成什么做法更合适
 * @property {string} states 交互状态：演示里实际能触发的反馈
 */

/** @type {Record<string, ComponentGuide>} */
export const COMPONENT_GUIDES = {
  // 06 基础组件
  Button: {
    summary: '对比按钮、输入框和选择控件。',
    boundary: '页面跳转用链接。',
    states: '禁用后保留已有输入和选择。',
  },
  MorphingDialog: {
    summary: '弹窗、气泡、抽屉和菜单。',
    boundary: '长内容可用抽屉，简短提示用气泡。',
    states: '保存后显示备注，切换方向可从底部或右侧打开抽屉。',
  },
  Slider: {
    summary: '数值调节、加载占位和通知。',
    boundary: '精确数值用输入框。',
    states: '拖动滑块，进度和百分比同步更新。',
  },
  Table: {
    summary: '可滚动的只读表格。',
    boundary: '简单排行可用指标列表。',
    states: '内容超出高度时可在表内滚动。',
  },
  Command: {
    summary: '筛选列表和单选日历。',
    boundary: '选中后需要跳转时用 CommandCombobox。',
    states: '选中只改变高亮，选择日期会更新日期标签。',
  },
  IconifyIcon: {
    summary: '对比 Lucide 和 Iconify 图标。',
    boundary: '可操作的图标应放在按钮或链接里。',
    states: '静态图标不参与键盘导航。',
  },

  // 07 组合组件
  StatKpiCard: {
    summary: '突出一项关键指标及其趋势。',
    boundary: '多项数值对比可用指标列表。',
    states: '切换指标可预览数字滚动和指针聚光。',
  },
  MetricListRow: {
    summary: '按行展示多项指标。',
    boundary: '多列对照用表格。',
    states: '可切换行距。刷新与导出仅作演示，不会下载文件。',
  },
  NotificationPopover: {
    summary: '通知中心和操作反馈。',
    boundary: '需要稍后查阅的信息放入通知中心。',
    states: '单条通知可标记已读，也可一次切换全部状态。',
  },
  SearchableSelect: {
    summary: '从已有选项中搜索并单选。',
    boundary: '自由填写用输入框。',
    states: '选中后回填名称，无匹配时显示空结果。',
  },
  CommandCombobox: {
    summary: '搜索并跳转到站内页面。',
    boundary: '表单选值用 SearchableSelect。',
    states: '选择后收起列表，焦点移到目标标题。',
  },
  FloatingSidebar: {
    summary: '可收起的分组导航。',
    boundary: '少量入口可用顶部导航。',
    states: '选择后更新当前页面名称，折叠后只显示图标。',
  },

  // 08 图表规范
  EChartCard: {
    summary: '随容器宽度调整的 SVG 图表。',
    boundary: '只看单个数值可用指标卡。',
    states: '可切换面积图、双向柱图和环形图。',
  },

  // 09 交互与动画
  MagicCard: {
    summary: '预览数字、聚光与按钮动效。',
    boundary: '常规内容用普通卡片。',
    states: '重播可查看数字递增，百分比按钮可调整进度环。',
  },
  AnimatedList: {
    summary: '逐条显示新消息。',
    boundary: '固定数据用普通列表。',
    states: '点击「重播入场」依次显示消息。',
  },
  LayoutMotion: {
    summary: '切换选项时移动选中标记。',
    boundary: '切换整个内容面板用 Tabs。',
    states: '悬停时按钮上浮，按下时轻微收缩。',
  },
  TiltedCard: {
    summary: '随指针倾斜的双面卡片。',
    boundary: '长文和表单用普通卡片。',
    states: '减少动态时仍可翻面。',
  },
  JellyRadio: {
    summary: '带弹性反馈的单选组。',
    boundary: '多选用复选框。',
    states: '可切换尺寸，选中时相邻选项会轻微移动。',
  },
  JellyDock: {
    summary: '指针靠近时图标放大的程序坞。',
    boundary: '分组导航用侧栏。',
    states: '选择图标后更新当前项。',
  },
  BounceCards: {
    summary: '扇形展开的双面卡组。',
    boundary: '只展示一张图时可用单张卡片。',
    states: '点击「开始演示」展开卡组，再选一张翻面。',
  },
};

/**
 * 某板块下的示例目标，顺序与搜索索引一致（索引本身即展示顺序）。
 *
 * @param {string} section 板块 id
 * @returns {import('./docsSearch.fixtures.js').DocSearchTarget[]}
 */
export function getComponentTargets(section) {
  return DOC_SEARCH_TARGETS.filter((entry) => entry.section === section);
}

/**
 * 详情页补充说明，缺失时返回 null，由调用方降级为只显示原有说明。
 *
 * @param {string} docId 示例卡 docId
 * @returns {ComponentGuide | null}
 */
export function getComponentGuide(docId) {
  return COMPONENT_GUIDES[docId] ?? null;
}
