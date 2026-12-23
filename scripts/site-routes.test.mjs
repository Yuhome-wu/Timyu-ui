#!/usr/bin/env node
/**
 * 站点路由与站点入口搜索测试：首页 / 实验室 / 作品三处新增入口，以及 12 个原有板块与子目标。
 *
 * 运行：node --test scripts/site-routes.test.mjs
 * 只使用内置 node:test / node:assert，不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ROUTE_ID,
  DOC_SECTIONS,
  SITE_ROUTES,
  getRouteLabel,
  getSectionTitle,
  isKnownHash,
  isKnownRoute,
  readRouteFromHash,
} from '../src/playground/docSections.js';
import {
  DOC_SEARCH_SITE_TARGETS,
  buildDocSearchGroups,
  buildDocSearchQuickAccess,
  filterDocSearchItems,
  getDocTarget,
} from '../src/design-system/fixtures/docsSearch.fixtures.js';
import { CASE_SHOWCASE_DATA } from '../src/design-system/fixtures/caseShowcase.fixtures.js';

const SITE_IDS = SITE_ROUTES.map((route) => route.id);

/** 案例直接用真实数据（纯数据模块，不引入封面资源）。 */
const CASES = CASE_SHOWCASE_DATA;

const ITEMS = buildDocSearchGroups({ sections: DOC_SECTIONS, cases: CASES }).flatMap(
  (group) => group.items
);
const topIds = (query) => filterDocSearchItems(ITEMS, query).map((item) => item.id);

test('根路径、空 Hash 与未知板块都回落到首页', () => {
  assert.equal(DEFAULT_ROUTE_ID, 'home');
  for (const hash of ['', '#', '#/', '#nope', '#nope/sub']) {
    assert.deepEqual(readRouteFromHash(hash), { section: 'home', target: '' }, hash);
  }
  assert.deepEqual(readRouteFromHash('#home'), { section: 'home', target: '' });
});

test('首页与实验室是站点入口，不挤进 DOC_SECTIONS 的 13 项', () => {
  assert.deepEqual(SITE_IDS, ['home', 'lab']);
  assert.equal(DOC_SECTIONS.length, 13);
  for (const id of SITE_IDS) {
    assert.ok(!DOC_SECTIONS.some((section) => section.id === id), id);
    assert.ok(isKnownRoute(id), id);
  }
  assert.equal(isKnownRoute('nope'), false);
});

test('原有 12 个板块、实验室三个工坊与子目标全部仍可路由', () => {
  for (const { id } of DOC_SECTIONS) {
    assert.deepEqual(readRouteFromHash(`#${id}`), { section: id, target: '' }, id);
  }
  assert.deepEqual(readRouteFromHash('#lab'), { section: 'lab', target: '' });
  assert.deepEqual(readRouteFromHash('#backgrounds'), { section: 'backgrounds', target: '' });
  assert.deepEqual(readRouteFromHash('#morphicons'), { section: 'morphicons', target: '' });
  assert.deepEqual(readRouteFromHash('#glasswork'), { section: 'glasswork', target: '' });
  assert.deepEqual(readRouteFromHash('#templates'), { section: 'templates', target: '' });
  // 子目标原样保留，由集成方负责定位与聚焦
  assert.deepEqual(readRouteFromHash('#patterns/SearchableSelect'), {
    section: 'patterns',
    target: 'SearchableSelect',
  });
  assert.deepEqual(readRouteFromHash('#motion/MagicCard'), { section: 'motion', target: 'MagicCard' });
});

test('液态玻璃工坊追加为第 13 项，与旧工坊平级且只有一个入口', () => {
  assert.equal(isKnownRoute('glasswork'), true);
  assert.equal(isKnownHash('#glasswork'), true);
  assert.equal(getRouteLabel('glasswork'), '液态玻璃');
  assert.equal(getSectionTitle('glasswork'), '13. 液态玻璃');
  const section = DOC_SECTIONS.find((entry) => entry.id === 'glasswork');
  assert.ok(section, '缺少 glasswork 板块元数据');
  assert.equal(section.group, '专项工坊');
  assert.equal(section.index, '13');
  assert.equal(section.label, '液态玻璃');
  assert.ok(section.keywords.includes('Glasswork'));
  assert.ok(section.keywords.includes('折射'));
  assert.equal(
    DOC_SEARCH_SITE_TARGETS.some((entry) => entry.section === 'glasswork'),
    false,
    '液态玻璃不应在站点入口里重复建条目'
  );
});

test('isKnownHash 只对显式有效 Hash 返回 true', () => {
  assert.equal(isKnownHash('#home'), true);
  assert.equal(isKnownHash('#lab'), true);
  assert.equal(isKnownHash('#colors'), true);
  assert.equal(isKnownHash('#glasswork'), true);
  assert.equal(isKnownHash(''), false);
  assert.equal(isKnownHash('#'), false);
  assert.equal(isKnownHash('#nope'), false);
});

test('路由标签与板块标题保持同源', () => {
  assert.equal(getRouteLabel('home'), '首页');
  assert.equal(getRouteLabel('lab'), '实验室');
  assert.equal(getRouteLabel('principles'), '设计概览');
  assert.equal(getRouteLabel('glasswork'), '液态玻璃');
  assert.equal(getSectionTitle('principles'), '01. 设计概览');
  assert.equal(getSectionTitle('templates'), '12. 作品');
  assert.equal(getRouteLabel('nope'), '');
});

test('过滤后的站点入口只有首页、实验室与组件总览，工坊不再重复建条目', () => {
  assert.deepEqual(
    DOC_SEARCH_SITE_TARGETS.map((entry) => entry.section),
    ['home', 'lab', 'components']
  );
  // 背景、图标与液态玻璃工坊各只有一条入口（板块条目本身）
  for (const section of ['backgrounds', 'morphicons', 'glasswork']) {
    const hits = ITEMS.filter((item) => item.section === section);
    assert.equal(hits.length, 1, `${section} 出现 ${hits.length} 条重复入口`);
    assert.equal(hits[0].id, `section-${section}`);
  }
});

test('顶栏四个叫法各自首条命中对应页面', () => {
  assert.equal(topIds('首页')[0], 'site-home');
  assert.equal(topIds('设计系统')[0], 'section-principles');
  assert.equal(topIds('实验室')[0], 'site-lab');
  assert.equal(topIds('作品')[0], 'section-templates');
});

test('作品首条是作品页顶部，案例只作为二级结果', () => {
  const ids = topIds('作品');
  assert.equal(ids[0], 'section-templates');
  if (ids.includes('case-2026.12.7')) {
    assert.ok(ids.indexOf('case-2026.12.7') > 0, '案例不能排在作品页前');
  }
});

test('实验室三个工坊词首条回到原板块', () => {
  assert.equal(topIds('动态背景')[0], 'section-backgrounds');
  assert.equal(topIds('动态图标')[0], 'section-morphicons');
  // 与首页「最近更新」用的是同一个目标，不再多第二条入口
  assert.deepEqual(topIds('动态背景'), ['section-backgrounds']);
  assert.deepEqual(topIds('动态图标'), ['section-morphicons']);
  for (const query of ['Glasswork', '液态玻璃', '折射']) {
    assert.equal(topIds(query)[0], 'section-glasswork', query);
    assert.deepEqual(topIds(query), ['section-glasswork'], query);
  }
});

test('新增入口不改变原有内容的首位命中', () => {
  assert.equal(topIds('Button')[0], 'primitives/Button');
  assert.equal(topIds('SearchableSelect')[0], 'patterns/SearchableSelect');
  assert.equal(topIds('Dashboard')[0], 'case-2026.12.7');
  assert.equal(topIds('设计概览')[0], 'section-principles');
  assert.equal(topIds('设计系统')[0], 'section-principles');
});

test('空输入的精选 6 行不被站点入口占据', () => {
  const quick = buildDocSearchQuickAccess(ITEMS);
  assert.equal(quick.flatMap((group) => group.items).length, 6);
  for (const item of quick.flatMap((group) => group.items)) {
    assert.ok(!item.id.startsWith('site-'), `精选里出现站点入口：${item.id}`);
  }
});

test('组件总览是独立路由：原 12 项顺序不变，glasswork 追加为第 13 项', () => {
  assert.equal(DOC_SECTIONS.length, 13);
  assert.deepEqual(
    DOC_SECTIONS.map((section) => section.id),
    [
      'principles',
      'colors',
      'typography',
      'spacing',
      'layout',
      'primitives',
      'patterns',
      'charts',
      'motion',
      'backgrounds',
      'morphicons',
      'templates',
      'glasswork',
    ]
  );
  assert.equal(DOC_SECTIONS.find((section) => section.id === 'templates').index, '12');
  assert.equal(DOC_SECTIONS.find((section) => section.id === 'glasswork').index, '13');
  assert.deepEqual(readRouteFromHash('#components'), { section: 'components', target: '' });
  assert.equal(isKnownRoute('components'), true);
  assert.equal(isKnownHash('#components'), true);
  assert.equal(getRouteLabel('components'), '组件总览');
  // 总览没有章节序号，标题仍取自自己的入口文案
  assert.equal(getSectionTitle('components'), '');
});

test('组件总览不接受示例子目标：跨组或未知目标都不进详情', () => {
  // 原样保留的 Hash 由集成方判定，合法配对只认搜索索引里的「板块 + 目标」
  assert.deepEqual(readRouteFromHash('#components/Button'), {
    section: 'components',
    target: 'Button',
  });
  assert.equal(getDocTarget('components', 'Button'), null);
  assert.equal(getDocTarget('primitives', 'Button')?.target, 'Button');
  assert.equal(getDocTarget('motion', 'Button'), null);
  assert.equal(getDocTarget('primitives', 'Nope'), null);
  assert.equal(getDocTarget('primitives', ''), null);
});

test('Ctrl K 能搜到组件总览，且首条直达 #components', () => {
  const ids = topIds('组件总览');
  assert.equal(ids[0], 'site-components');
  const entry = ITEMS.find((item) => item.id === 'site-components');
  assert.equal(entry.section, 'components');
  assert.equal(entry.target, '');
  assert.equal(topIds('components')[0], 'site-components');
});
