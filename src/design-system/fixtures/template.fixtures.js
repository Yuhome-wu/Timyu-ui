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
    title: '数据仪表盘（简体中文高保真复现）',
    status: '已验收 · 冻结基线',
    cover: dashboard20261207Cover,
    summary:
      '首个完整落地的参考案例：1280px 无侧边栏紧凑三行栅格，完整覆盖 Light 46 项令牌镜像、交互式图表、全局命令搜索与指针轻提示。',
    directory: '1ui-TimYu/2026.12.7',
    previewUrl: './cases/2026.12.7/index.html',
    runHint: '已内置于 ./cases/2026.12.7/index.html，点击即可直接预览',
    tags: [
      'Light Canonical',
      'MagicCard',
      'BorderBeam',
      'SearchableSelect',
      'CommandCombobox',
      'ECharts SVG',
      'CursorFeedbackToast',
    ],
  },
];
