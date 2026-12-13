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
    summary: '按钮、输入框、选择器与勾选开关放在一起，对比语义层级和禁用态。',
    boundary: '同一区域出现多个同等强调的按钮时，先合并动作，再决定用哪个变体。',
    states: '打开禁用开关后，所有控件停止响应指针和键盘，已选项与输入内容保持不变。',
  },
  MorphingDialog: {
    summary: '共享 layoutId 的弹窗、气泡、抽屉、操作菜单和工具提示。',
    boundary: '需要从屏幕边缘展开较长内容时用抽屉。简短确认用对话框，补充说明用气泡。',
    states: '模态对话框和抽屉打开时背景变暗。按 Esc 关闭后，焦点回到触发按钮。工具按钮可以按下和取消选中，切换抽屉方向时内容重新挂载。',
  },
  Slider: {
    summary: '滑块、进度、骨架屏、标签页、卡片和全局通知的组合。',
    boundary: '要让用户直接输入精确数值时用输入框，滑块更适合粗调一个范围。',
    states: '拖动滑块或用方向键调整时，进度条和当前值同步更新。标签页切换后内容立即替换，通知按钮会在右上角堆叠出现。',
  },
  Table: {
    summary: '限高滚动容器里的语义化数据表格。',
    boundary: '需要排序、筛选或编辑时得另外接交互，这里只负责只读展示。',
    states: '滚动区域可以用键盘滚动。状态标签是静态文本，不参与筛选，表格没有排序或编辑行为。',
  },
  Command: {
    summary: '内联的命令检索列表和单选日历并排展示。',
    boundary: '这里只做过滤和展示，选中候选不会执行命令，也不会跳转。',
    states: '输入无匹配时显示空结果提示。选中候选只改变高亮，不会触发其他动作。日历选中后右上角日期标签立即更新。',
  },
  IconifyIcon: {
    summary: 'Lucide 和 Iconify 图标在同一尺寸体系下并排展示。',
    boundary: '用图标承载动作时，换成真正的按钮，图标本身只做装饰。',
    states: '这里是静态图标网格，没有悬停高亮、点击结果，也不会进入 Tab 顺序。',
  },

  // 07 组合组件
  StatKpiCard: {
    summary: '单个 KPI 摘要卡片，左侧可切换四种变体。',
    boundary: '只对比一列数值时优先用指标列表，需要突出各项趋势时再并排放置卡片。',
    states: '点选左侧变体后卡片内容随之切换。打开滚动数字后数值入场递增，减少动态时直接显示终值。内部聚光只在卡片范围内跟随指针。',
  },
  MetricListRow: {
    summary: '卡片标题和指标行组成的标准列表卡片。',
    boundary: '行内操作用右上角菜单收拢，行本身保持只读，避免每行堆一排按钮。',
    states: '切换紧凑和宽松会立即改变行高。刷新和导出只显示操作提示，列表数据不变，也不会下载文件。',
  },
  NotificationPopover: {
    summary: '顶部通知入口和指针锚定的轻提示。',
    boundary: '通知条目里的操作由应用自行处理，这里只负责已读状态和展示。',
    states: '点单条通知会标记已读并给出提示，全部已读会清空未读数。开启弹性入场后列表逐条入场，轻提示出现在指针附近且不抢焦点。',
  },
  SearchableSelect: {
    summary: '可输入过滤的单选下拉框。',
    boundary: '要保存用户自填内容时，改用文本输入框。',
    states: '输入就过滤，无匹配时显示空结果。选中后输入框回填选项名，下方当前值同步更新。',
  },
  CommandCombobox: {
    summary: '就地输入、结果锚定在下方的命令搜索。',
    boundary: '结果是固定的板块列表，不接远程搜索，也不会替应用执行其他命令。',
    states: '输入为空时展示分组建议，输入后实时过滤。选中结果后收起并跳到对应板块，当前页面随之切换。',
  },
  FloatingSidebar: {
    summary: '嵌入式浮动侧边栏，带滑行浮标和折叠开关。',
    boundary: '这里演示的是 embedded 模式，只做局部导航，不会整栏抬起或脱离文档流。',
    states: '指针经过时浮标滑行，折叠开关收起文字只留图标，再次展开恢复。当前项用选中态表达，切换后右侧视图名称同步更新。',
  },

  // 08 图表规范
  EChartCard: {
    summary: 'ECharts SVG 渲染的图表卡片，可切换三种图形。',
    boundary: '需要导出或联动筛选时，得另接应用层逻辑，卡片本身不含这些能力。',
    states: '切换面积图、双向柱图或环形图会重新绘制。打开减少动态会关闭入场动画，容器变宽变窄时图表自动重排。',
  },

  // 09 交互与动画
  MagicCard: {
    summary: 'Magic UI 动效套件，集中展示数字滚动、入场、聚光和主题切换。',
    boundary: '装饰动效不承担操作反馈，主流程里的按钮和表单仍要能静态看懂。',
    states: '重播入场会重新播放模糊入场和数字滚动。打开减少动态预览后位移、流光和放大都会停下，主题按钮会扩散切换并记住选择。',
  },
  AnimatedList: {
    summary: '新增条目逐个弹性入场的列表。',
    boundary: '只给新增条目做入场，历史内容保持静态，否则整段列表会反复跳动。',
    states: '首次进入是静态列表，点重播入场后才依次出现。打开减少动态预览后入场几乎瞬时完成。',
  },
  LayoutMotion: {
    summary: '共享 layoutId 的指示胶囊和悬停、按压反馈。',
    boundary: '标签多到一屏放不下时改用下拉或横向滚动，共享胶囊只适合少量互斥选项。',
    states: '切换标签时胶囊滑到新位置。按钮悬停轻微上浮，按下有缩小反馈，减少动态预览时位置直接切换。',
  },
  TiltedCard: {
    summary: '带镜面高光和分层视差的 3D 倾斜卡片。',
    boundary: '只把卡片当展示面，需要长时间阅读的内容放在卡片外面。',
    states: '指针移动时卡片跟着倾斜，点击翻到背面，再点翻回。减少动态预览时倾斜和缩放关闭，翻面保留。',
  },
  JellyRadio: {
    summary: '带果冻挤压和相邻轻推的紧凑单选组。',
    boundary: '选项里可以同时选多个时，换成多选控件，不要借用单选组。',
    states: '切换选项时果冻挤压并轻推邻项，悬停时轻度放大。减少动态预览后挤压和轻推关闭，只剩选中态。',
  },
  JellyDock: {
    summary: '果冻程序坞的单选示例，一次只激活一个入口。',
    boundary: '站点顶栏只复用放大回弹反馈和原生链接语义，不套用这里的单选状态。',
    states: '指针靠近图标时放大并轻推邻项，点击选中后产生形变反馈。减少动态预览后放大关闭，选中态仍会更新。',
  },
  BounceCards: {
    summary: '扇形弹入、可以点开翻面的卡片组。',
    boundary: '正反面都要有实际内容，翻过来只看到占位就不要做翻转。',
    states: '默认不播放，点开始演示后卡片扇形弹入。悬停会扶正并推开邻卡，点击翻面，重播弹入会重新入场。',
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
