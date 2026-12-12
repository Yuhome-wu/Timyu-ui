/**
 * My Design System V1.0 - Component Demo Fixtures
 *
 * All demo labels and sample values live here rather than inside reusable components
 * under `src/design-system/patterns/`.
 */

export const OVERLAY_FIXTURES = {
  dialog: {
    title: '发布检查清单',
    status: '待确认',
    description: '确认发布范围与检查状态后，即可完成本次评审。',
    details: [
      { label: '版本', value: 'v1.1.0' },
      { label: '范围', value: '组件文档与示例' },
      { label: '检查', value: '构建与令牌校验通过' },
    ],
  },
  note: {
    label: '添加备注',
    placeholder: '填写一条简短备注',
    saved: '备注已保存',
  },
  drawer: {
    entries: [
      { direction: 'bottom', label: '底部手势抽屉', icon: 'lucide:panel-bottom', gesture: '向下拖动把手关闭。' },
      { direction: 'right', label: '右侧抽屉', icon: 'lucide:panel-right', gesture: '向右拖动把手关闭。' },
    ],
    filters: ['仅显示未完成', '包含近期变更'],
  },
  menu: [
    { label: '编辑', icon: 'lucide:pencil', hint: '⌘E' },
    { label: '复制', icon: 'lucide:copy', hint: '⌘D' },
    { label: '移除', icon: 'lucide:trash-2', hint: '⌫', variant: 'destructive' },
  ],
  toolbar: [
    { label: '固定', icon: 'lucide:pin' },
    { label: '收藏', icon: 'lucide:bookmark' },
  ],
};

export const KPI_FIXTURES = [
  {
    id: 'active-workspaces',
    tone: 'coral',
    iconName: 'lucide:layers',
    value: 14.8,
    suffix: 'k',
    decimalPlaces: 1,
    label: '活跃工作区',
    period: '近 30 天',
    trend: { text: '+18%', direction: 'up' },
  },
  {
    id: 'api-throughput',
    tone: 'teal',
    iconName: 'lucide:activity',
    value: 98.4,
    suffix: '%',
    decimalPlaces: 1,
    label: '服务可用率',
    period: '近 7 天',
    trend: { text: '+0.6%', direction: 'up' },
  },
  {
    id: 'avg-latency',
    tone: 'blue',
    iconName: 'lucide:gauge',
    value: 124,
    suffix: 'ms',
    decimalPlaces: 0,
    label: 'P95 响应耗时',
    period: '近 24 小时',
    trend: { text: '-12%', direction: 'down' },
  },
  {
    id: 'scheduled-jobs',
    tone: 'gold',
    iconName: 'lucide:clock-3',
    value: 640,
    suffix: '',
    decimalPlaces: 0,
    label: '定时任务完成数',
    period: '本周',
    trend: { text: '+9%', direction: 'up' },
  },
];

export const METRIC_LIST_FIXTURES = [
  {
    id: 'channel-api',
    tone: 'teal',
    iconName: 'lucide:webhook',
    title: 'API 网关调用',
    subtitle: '核心业务接口',
    secondaryValue: '12,480 次',
    value: '99.2%',
  },
  {
    id: 'channel-queue',
    tone: 'coral',
    iconName: 'lucide:inbox',
    title: '异步队列消费',
    subtitle: '订单与通知事件',
    secondaryValue: '5,310 次',
    value: '97.8%',
  },
  {
    id: 'channel-sync',
    tone: 'blue',
    iconName: 'lucide:database',
    title: '增量数据同步',
    subtitle: '分析仓每小时同步',
    secondaryValue: '842 批次',
    value: '98.5%',
  },
  {
    id: 'channel-alert',
    tone: 'gold',
    iconName: 'lucide:bell-ring',
    title: '阈值告警触发',
    subtitle: '需关注异常指标',
    secondaryValue: '18 条',
    value: '1.4%',
  },
];

export const NOTIFICATION_FIXTURES = [
  {
    id: 'n-1',
    title: '构建流水线部署完成',
    description: '前端静态资源包 v1.0.0 已通过自动化校验。',
    time: '刚刚',
    color: 'var(--ds-accent-teal)',
  },
  {
    id: 'n-2',
    title: '设计令牌一致性检查通过',
    description: '46 项核心 Token 与样式镜像完全对齐。',
    time: '5 分钟前',
    color: 'var(--ds-accent-coral)',
  },
  {
    id: 'n-3',
    title: '图表渲染引擎巡检提醒',
    description: '已启用 SVG 矢量输出及减少动态兼容策略。',
    time: '18 分钟前',
    color: 'var(--ds-accent-gold)',
  },
];

export const COMMAND_SEARCH_FIXTURES = [
  {
    heading: '设计规范板块',
    items: [
      { id: 'colors', label: '色彩系统与语义 Token', meta: '#colors' },
      { id: 'typography', label: '字体排版与等宽数字', meta: '#typography' },
      { id: 'spacing', label: '间距节奏与组件尺寸', meta: '#spacing' },
      { id: 'layout', label: '栅格布局与断点规则', meta: '#layout' },
    ],
  },
  {
    heading: '组件与专项资产',
    items: [
      { id: 'primitives', label: '基础组件（Shadcn UI × 20）', meta: '#primitives' },
      { id: 'patterns', label: '组合组件（解耦复用 × 9）', meta: '#patterns' },
      { id: 'charts', label: '图表规范（ECharts 通用 vs SVG 归档）', meta: '#charts' },
      { id: 'motion', label: '动效与微交互（Magic UI × 8）', meta: '#motion' },
    ],
  },
];

export const SEARCHABLE_SELECT_FIXTURES = {
  label: '文档数据源',
  placeholder: '搜索数据源...',
  options: [
    { value: 'tokens', label: '设计令牌' },
    { value: 'typography', label: '字体排版' },
    { value: 'charts', label: '图表规范' },
    { value: 'patterns', label: '组合组件' },
    { value: 'motion', label: '动效交互' },
    { value: 'cases', label: '参考案例' },
  ],
};

export const TABLE_FIXTURES = [
  { name: 'StatKpiCard', category: '数据展示', status: '已入库', density: '168px 最小高' },
  { name: 'SectionCardHeading', category: '卡片结构', status: '已入库', density: '16px 标题 / 12px 副标' },
  { name: 'MetricListRow', category: '列表行', status: '已入库', density: '44px / 52px 行高' },
  { name: 'NotificationPopover', category: '浮层通知', status: '已入库', density: '320px 浮层宽' },
  { name: 'FloatingSidebar', category: '导航架构', status: '已入库', density: '254px / 72px 折叠' },
  { name: 'EChartCard', category: '数据可视化', status: '已入库', density: 'SVG 矢量渲染' },
];

export const ICONIFY_GALLERY_FIXTURES = [
  { name: 'lucide:layout-dashboard', label: '仪表盘' },
  { name: 'lucide:palette', label: '色彩令牌' },
  { name: 'lucide:type', label: '字体排版' },
  { name: 'lucide:sliders-horizontal', label: '参数调节' },
  { name: 'tabler:chart-area-line', label: '面积趋势' },
  { name: 'tabler:components', label: '组合模式' },
  { name: 'solar:bell-bing-bold-duotone', label: '消息提示' },
  { name: 'solar:shield-check-bold-duotone', label: '规范校验' },
  { name: 'mdi:sparkles', label: '微交互' },
  { name: 'mdi:responsive', label: '响应式' },
];

/**
 * BounceCards 演示卡组：四组 Pastel Aurora 渐变 + 一张中性卡，全部引用既有令牌，不含自造色值。
 * `pastel` 标记浅色渐变卡：深浅主题下都必须在浅底上使用深色文字。
 * @type {Array<{ id: string, label: string, name: string, token: string, surface: string, pastel: boolean }>}
 */
export const BOUNCE_CARD_FIXTURES = [
  { id: 'mist-peach', label: '雾紫蜜桃', name: 'Mist Peach', token: '--ds-gradient-mist-peach', surface: 'var(--ds-gradient-mist-peach)', pastel: true },
  { id: 'mint-sky', label: '薄荷晴空', name: 'Mint Sky', token: '--ds-gradient-mint-sky', surface: 'var(--ds-gradient-mint-sky)', pastel: true },
  { id: 'aqua-blush', label: '冰青樱粉', name: 'Aqua Blush', token: '--ds-gradient-aqua-blush', surface: 'var(--ds-gradient-aqua-blush)', pastel: true },
  { id: 'apricot-ice', label: '杏桃冰蓝', name: 'Apricot Ice', token: '--ds-gradient-apricot-ice', surface: 'var(--ds-gradient-apricot-ice)', pastel: true },
  { id: 'neutral', label: '中性', name: 'Neutral', token: '--ds-surface-pill', surface: 'var(--ds-surface-pill)', pastel: false },
];

export const MOTION_FEED_FIXTURES = [
  { id: 'e1', title: 'Token 镜像校验通过（46 项）', time: '刚刚', color: 'var(--ds-accent-teal)' },
  { id: 'e2', title: '生产构建完成（0 错误）', time: '2 分钟前', color: 'var(--ds-accent-coral)' },
  { id: 'e3', title: 'SVG 图表缩放适配完成', time: '6 分钟前', color: 'var(--ds-chart-ring-blue)' },
];

export const TYPE_SPECIMEN_FIXTURES = [
  { token: '--ds-font-large', sizeKey: 'large', weight: '700', lh: '1.15', sample: '92% / $42.8k', role: '核心大数字展示（已有事实）' },
  { token: '--ds-font-metric', sizeKey: 'metric', weight: '700', lh: '1.25', sample: '14.8k / 98.4%', role: 'KPI 卡片主数值（已有事实）' },
  { token: '--ds-font-heading', sizeKey: 'heading', weight: '650', lh: '1.35', sample: '运营概览与周期分析', role: '卡片主标题（已有事实）' },
  { token: '--ds-font-growth', sizeKey: 'growth', weight: '650', lh: '1.35', sample: '+14.2%', role: '增长高亮数值（已有事实）' },
  { token: '--ds-font-body', sizeKey: 'body', weight: '400 / 600', lh: '1.5', sample: '数据按规范等宽对齐，支持中英文混排自然折行。', role: '基础正文与行主标（已有事实）' },
  { token: '--ds-font-menu', sizeKey: 'menu', weight: '400', lh: '1.35', sample: '查看明细 · 导出报表', role: '下拉菜单项（已有事实）' },
  { token: '--ds-font-sm', sizeKey: 'sm', weight: '400 / 650', lh: '1.5', sample: '副标题 · 环比指标 · 列表次要信息', role: '次级说明与按钮文案（已有事实）' },
  { token: '--ds-font-xs', sizeKey: 'xs', weight: '400 / 600', lh: '1.45', sample: '近 30 天 · 10k · 页脚署名', role: '徽章、坐标轴刻度、页脚（已有事实）' },
  { token: '--ds-font-ring', sizeKey: 'ring', weight: '650', lh: '1.0', sample: '72%', role: '42px 进度环心数字（已有事实）' },
];

/**
 * Component Template Matrix (candidate templates / excluded with reasons).
 */
export const COMPONENT_ADOPTION_MATRIX = {
  templates: [
    { name: 'Button / RippleButton', note: 'Shadcn / Magic UI · 主操作按钮、支付/确认水波纹点击' },
    { name: 'Checkbox', note: 'Shadcn UI · 方案列表勾选与动态汇总计算' },
    { name: 'Command / CommandDialog', note: 'Shadcn UI · 顶部全局搜索（Ctrl/Cmd + K）' },
    { name: 'Dialog', note: 'Shadcn UI · 关键操作二次确认弹窗' },
    { name: 'DropdownMenu', note: 'Shadcn UI · 卡片右上角三点菜单与语言/账户菜单' },
    { name: 'Popover', note: 'Shadcn UI · 运行状态监控与实时通知浮层' },
    { name: 'Tooltip', note: 'Shadcn UI · 顶部工具栏图标语义提示' },
    { name: 'NumberTicker / BlurFade / AnimatedList / AnimatedCircularProgressBar / MagicCard / BorderBeam / AnimatedThemeToggler', note: 'Magic UI (8) · 全部 8 项动效组件' },
    { name: 'CursorFeedbackToast', note: 'Custom Pattern · 指针上方 14px 轻提示（1.0–1.2s 停留 + 0.45s 缓出）' },
    { name: 'EChartCard', note: 'ECharts (SVG) · 标准化矢量图表容器，内置 ResizeObserver 与降级' },
    { name: 'Input / Select / Switch / Slider', note: 'Shadcn UI · 通用表单输入与取值控件' },
    { name: 'Card / Tabs / Table / ScrollArea', note: 'Shadcn UI · 容器、分页标签、数据表与滚动区' },
    { name: 'Progress / Skeleton / Sheet / Calendar / Sonner', note: 'Shadcn UI · 进度、骨架屏、侧边抽屉、日历与页面级通知' },
    { name: 'IconifyIcon (@iconify/react)', note: 'Iconify · Lucide 之外的多风格图标库' },
  ],
  excluded: [
    { name: 'CustomerPortraitArt (手绘人物插画)', reason: '参考案例专属品牌插画（126×136 固定路径），不具备跨项目通用性' },
    { name: 'Dashboard 内联手绘 SVG 坐标集', reason: '像素级截图复现硬编码坐标（规范 B），仅归档在 docs/cases/dashboard-zh-repro/，禁止混入通用图表规范' },
    { name: 'Dashboard 业务文案与固定数值表', reason: '属于特定案例数据（dashboardData.js），通用组件严格零业务文案耦合' },
    { name: '完整暗色模式（.dark）令牌体系', reason: 'V1.0 冻结 Light Canonical 单轨规范；Dashboard 现有 .dark 保留作实验扩展，排期 V2 正式化' },
  ],
};

/** Example content for the MorphIcon Studio controls. */
export const MORPH_DEMOS = {
  tracks: ['午后电台', '雨落窗边', '夜色航线'],
  password: 'Studio-demo',
  folder: '设计资产',
  files: ['色板.svg', '图标.svg'],
};
