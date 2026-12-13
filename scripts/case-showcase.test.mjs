#!/usr/bin/env node
/**
 * 作品案例数据、搜索落点与复盘路由的聚焦测试。
 *
 * 运行：node --test scripts/case-showcase.test.mjs
 * 直接用真实数据（纯数据模块，不引入封面资源），不读实现源码字符串。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CASE_SHOWCASE_DATA,
  getCaseShowcaseData,
} from '../src/design-system/fixtures/caseShowcase.fixtures.js';
import {
  buildDocSearchGroups,
  filterDocSearchItems,
  getDocTarget,
} from '../src/design-system/fixtures/docsSearch.fixtures.js';
import { DOC_SECTIONS, readRouteFromHash } from '../src/playground/docSections.js';

const ITEMS = buildDocSearchGroups({ sections: DOC_SECTIONS, cases: CASE_SHOWCASE_DATA }).flatMap(
  (group) => group.items
);
const CASE_ITEMS = ITEMS.filter((item) => item.id.startsWith('case-'));
const topId = (query) => filterDocSearchItems(ITEMS, query)[0]?.id;
const ids = (query) => filterDocSearchItems(ITEMS, query).map((item) => item.id);
const byCaseId = (id) => CASE_ITEMS.find((item) => item.id === `case-${id}`);

test('作品字段齐全：id / 日期 / 标题 / 类型 / 文案都是字符串', () => {
  assert.ok(CASE_SHOWCASE_DATA.length >= 2);
  assert.equal(new Set(CASE_SHOWCASE_DATA.map((item) => item.id)).size, CASE_SHOWCASE_DATA.length);
  for (const item of CASE_SHOWCASE_DATA) {
    for (const key of ['id', 'date', 'title', 'intro', 'source', 'license']) {
      assert.equal(typeof item[key], 'string', `${item.id}.${key}`);
      assert.ok(item[key].trim(), `${item.id}.${key} 为空`);
    }
    assert.match(item.date, /^\d{4}\.\d{1,2}\.\d{1,2}$/, item.id);
    assert.ok(['参考复现', '交互实验'].includes(item.kind), `${item.id}.kind`);
  }
  // 首页精选仍取首项仪表盘
  assert.equal(CASE_SHOWCASE_DATA[0].id, '2026.12.7');
});

test('复盘三问与资产结论都写了内容，资产只用三种口径', () => {
  const verdicts = new Set(['复用', '实验', '仅限案例']);
  for (const item of CASE_SHOWCASE_DATA) {
    for (const key of ['challenge', 'decision', 'limit']) {
      assert.equal(typeof item.review[key], 'string', `${item.id}.review.${key}`);
      assert.ok(item.review[key].trim(), `${item.id}.review.${key} 为空`);
    }
    assert.ok(item.assets.length > 0, `${item.id} 缺少资产结论`);
    for (const asset of item.assets) {
      assert.ok(asset.name.trim(), item.id);
      assert.ok(verdicts.has(asset.verdict), `${asset.name} → ${asset.verdict}`);
      assert.ok(asset.reason.trim(), `${asset.name} 缺少判断依据`);
    }
  }
});

test('关联组件真实可达，展示名称能在目标条目的名称或英文名里对上', () => {
  for (const item of CASE_SHOWCASE_DATA) {
    assert.ok(Array.isArray(item.relatedComponents), item.id);
    for (const related of item.relatedComponents) {
      const entry = getDocTarget(related.section, related.target);
      assert.ok(entry, `${item.id} → ${related.section}/${related.target} 不存在`);
      assert.ok(related.label.trim(), item.id);
      // 链接文案必须能在真实目标条目的名称或英文名单里找到（如 BorderBeam 在 MagicCard 条目）
      assert.ok(
        `${entry.label} · ${entry.meta}`.includes(related.label),
        `${related.label} 不在 ${related.section}/${related.target} 的名称或英文名里`
      );
    }
  }
  // 仪表盘五项关联都在，且各自指向不同的展示位置
  const dashboard = getCaseShowcaseData('2026.12.7');
  assert.equal(dashboard.relatedComponents.length, 5);
  assert.equal(
    new Set(
      dashboard.relatedComponents.map(
        (related) => `${related.section}/${related.target}/${related.label}`
      )
    ).size,
    5
  );
  // 首页精选的三个关联链接所依赖的标签仍在首项里
  for (const label of ['SearchableSelect', 'CommandCombobox', 'MagicCard']) {
    assert.ok(
      dashboard.relatedComponents.some((related) => related.label === label),
      `首页关联链接 ${label} 丢失`
    );
  }
  // 晶球没有可复用的组件关系，保持为空而不是捏造
  assert.deepEqual(getCaseShowcaseData('2026.12.8').relatedComponents, []);
});

test('仪表盘保留独立预览地址，晶球标记为晶球实验', () => {
  const dashboard = getCaseShowcaseData('2026.12.7');
  const crystal = getCaseShowcaseData('2026.12.8');
  assert.equal(typeof dashboard.previewUrl, 'string');
  assert.match(dashboard.previewUrl, /\.html$/, dashboard.previewUrl);
  assert.equal(crystal.previewUrl, undefined);
  assert.equal(crystal.experiment, 'crystal');
});

test('每件作品的搜索落点就是它自己的 id', () => {
  assert.equal(CASE_ITEMS.length, CASE_SHOWCASE_DATA.length);
  for (const item of CASE_SHOWCASE_DATA) {
    const entry = byCaseId(item.id);
    assert.ok(entry, `缺少作品搜索条目：${item.id}`);
    assert.equal(entry.section, 'templates');
    assert.equal(entry.target, item.id);
    assert.equal(entry.label, item.title);
  }
});

test('Dashboard、晶球与 WebGL 各自只命中对应作品', () => {
  for (const query of ['Dashboard', 'dashboard', '仪表盘']) {
    assert.equal(topId(query), 'case-2026.12.7', query);
    assert.ok(!ids(query).includes('case-2026.12.8'), `${query} 误中晶球`);
  }
  for (const query of ['CrystalizedBall', 'Crystalized Ball', '晶球', '等离子晶球', 'WebGL']) {
    assert.equal(topId(query), 'case-2026.12.8', query);
    assert.ok(!ids(query).includes('case-2026.12.7'), `${query} 误中仪表盘`);
  }
  // 共用叫法两件作品都能搜到，但仍以作品页顶部为第一落点
  const common = ids('参考案例').filter((id) => id.startsWith('case-'));
  for (const item of CASE_SHOWCASE_DATA) {
    assert.ok(common.includes(`case-${item.id}`), `${item.id} 缺少共用叫法入口`);
  }
});

test('搜索「作品」首项是作品页，行分类为站点而不是专项工坊', () => {
  const [first] = filterDocSearchItems(ITEMS, '作品');
  assert.equal(first.id, 'section-templates');
  assert.equal(first.category, '站点');
  // 其余四个专项工坊板块仍归原分类
  for (const id of ['section-charts', 'section-motion', 'section-backgrounds', 'section-morphicons']) {
    assert.equal(ITEMS.find((item) => item.id === id).category, '专项工坊', id);
  }
});

test('案例标签只作低优先级，搜索组件名仍由组件示例首位命中', () => {
  assert.equal(topId('SearchableSelect'), 'patterns/SearchableSelect');
  assert.equal(topId('MagicCard'), 'motion/MagicCard');
  assert.equal(topId('BorderBeam'), 'motion/MagicCard');
  assert.equal(topId('CursorFeedbackToast'), 'patterns/NotificationPopover');
  assert.ok(byCaseId('2026.12.7').keywords.includes('tag:MagicCard'));
  assert.ok(byCaseId('2026.12.7').keywords.includes('tag:CursorFeedbackToast'));
  assert.ok(!byCaseId('2026.12.8').keywords.some((token) => token.includes('Dashboard')));
});

test('复盘地址按作品 id 解析，未知 id 与空 id 回落列表', () => {
  for (const item of CASE_SHOWCASE_DATA) {
    const hash = `#templates/${item.id}`;
    assert.deepEqual(readRouteFromHash(hash), { section: 'templates', target: item.id }, hash);
    const { target } = readRouteFromHash(hash);
    assert.equal(getCaseShowcaseData(target)?.title, item.title);
  }
  assert.deepEqual(readRouteFromHash('#templates'), { section: 'templates', target: '' });
  assert.equal(getCaseShowcaseData(''), null);
  assert.equal(getCaseShowcaseData('unknown-id'), null);
  // 未知 id 的 Hash 原样保留，由页面回退成列表
  assert.deepEqual(readRouteFromHash('#templates/nope'), { section: 'templates', target: 'nope' });
  assert.equal(getCaseShowcaseData('nope'), null);
});
