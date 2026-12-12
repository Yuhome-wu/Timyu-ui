/**
 * My Design System V1.0 - Real Reference Cases Showcase Fixtures
 *
 * 以后每完成一个新参考案例，往 CASE_SHOWCASE_LIST 里追加一条记录即可自动展示。
 */

import dashboard20261207Cover from '../../assets/cases/2026-12-07-dashboard.png';

export const CASE_SHOWCASE_LIST = [
  {
    id: '2026.12.7',
    date: '2026.12.7',
    title: '数据仪表盘',
    status: '已验收 · 冻结基线',
    cover: dashboard20261207Cover,
    intro:
      '把营收、客户和订单放在同一张工作台。上方展示关键指标，下方并排呈现趋势图、客户分布和业务明细。',
    summary:
      '1280px 无侧边栏的紧凑三行栅格：顶部筛选与 KPI、中部手绘内联 SVG 图表、底部明细列表，全站沿用 Light 46 项令牌镜像，配全局命令搜索与指针轻提示。',
    directory: '1ui-TimYu/2026.12.7',
    previewUrl: './cases/2026.12.7/index.html',
    runHint: '已内置于 ./cases/2026.12.7/index.html，点击即可直接预览',
    tags: [
      'Light Canonical',
      'MagicCard',
      'BorderBeam',
      'SearchableSelect',
      'CommandCombobox',
      'CursorFeedbackToast',
    ],
    relatedComponents: [
      { label: 'MagicCard', section: 'motion', target: 'MagicCard' },
      { label: 'BorderBeam', section: 'motion', target: 'MagicCard' },
      { label: 'SearchableSelect', section: 'patterns', target: 'SearchableSelect' },
      { label: 'CommandCombobox', section: 'patterns', target: 'CommandCombobox' },
      { label: 'CursorFeedbackToast', section: 'patterns', target: 'NotificationPopover' },
    ],
  },
];
