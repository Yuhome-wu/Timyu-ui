/**
 * My Design System V1.0 - Real Reference Cases Showcase Fixtures
 *
 * 文字、复盘与筛选结论在 caseShowcase.fixtures.js；这里只绑定封面资源。
 * 以后每完成一个新参考案例，先在 caseShowcase.fixtures.js 追加一条记录，
 * 再在 CASE_COVERS 里登记封面即可自动上墙。
 */

import dashboardCover from '../../assets/cases/2026-12-07-dashboard.png';
import crystalCover from '../../assets/cases/2026-12-08-crystal.jpg';
import { CASE_SHOWCASE_DATA } from './caseShowcase.fixtures.js';

const CASE_COVERS = {
  '2026.12.7': dashboardCover,
  '2026.12.8': crystalCover,
};

/**
 * @type {Array<import('./caseShowcase.fixtures.js').CaseShowcaseData & { cover: string }>}
 */
export const CASE_SHOWCASE_LIST = CASE_SHOWCASE_DATA.map((item) => ({
  ...item,
  cover: CASE_COVERS[item.id] ?? '',
}));
