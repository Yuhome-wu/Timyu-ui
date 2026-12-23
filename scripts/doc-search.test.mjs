#!/usr/bin/env node
/**
 * 文档搜索聚焦测试：分层精确匹配与稳定映射。
 *
 * 运行：node --test scripts/doc-search.test.mjs
 * 只使用内置 node:test / node:assert，不引入依赖，也不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DOC_SEARCH_TARGETS,
  buildDocSearchGroups,
  buildDocSearchQuickAccess,
  filterDocSearchItems,
  scoreDocSearchEntry,
} from '../src/design-system/fixtures/docsSearch.fixtures.js';
import { DOC_SECTIONS } from '../src/playground/docSections.js';
import { CASE_SHOWCASE_DATA } from '../src/design-system/fixtures/caseShowcase.fixtures.js';

/** 板块元数据直接取自 docSections.js，避免标题改名后测试与实现脱节。 */
const SECTIONS = DOC_SECTIONS.map(({ id, index, label }) => ({ id, index, label }));

/** 案例直接用真实数据（纯数据模块，不引入封面资源）。 */
const CASES = CASE_SHOWCASE_DATA;

const GROUPS = buildDocSearchGroups({ sections: SECTIONS, targets: DOC_SEARCH_TARGETS, cases: CASES });
const ITEMS = GROUPS.flatMap((group) => group.items);

/**
 * 复刻 cmdk 的过滤 + 排序：score > 0 保留，按分数倒序（同分保持原顺序）。
 * @param {string} query
 */
function search(query) {
  return ITEMS.map((item, index) => ({
    item,
    index,
    score: scoreDocSearchEntry(item.id, query, item.keywords),
  }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);
}

const topId = (query) => search(query)[0]?.item.id;

test('条目 id 唯一且与 docId 对齐', () => {
  const ids = ITEMS.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const target of DOC_SEARCH_TARGETS) {
    assert.ok(ids.includes(`${target.section}/${target.target}`), `缺少 ${target.section}/${target.target}`);
  }
});

test('Button 命中基础组件演示，而不是 Background Studio', () => {
  assert.equal(topId('Button'), 'primitives/Button');
  assert.equal(topId('button'), 'primitives/Button');
  assert.notEqual(topId('Button'), 'section-backgrounds');
});

test('Slider 稳定命中滑块演示，不跨字符误中浮层', () => {
  assert.equal(topId('Slider'), 'primitives/Slider');
  const ids = search('Slider').map((entry) => entry.item.id);
  assert.ok(!ids.includes('primitives/MorphingDialog'));
  // 乱序子串不应命中（不做跨字符模糊）
  assert.deepEqual(search('slidr'), []);
});

test('Select 先精确命中元数据中的独立英文名，再命中 SearchableSelect', () => {
  const ids = search('Select').map((entry) => entry.item.id);
  assert.equal(ids[0], 'primitives/Button');
  assert.ok(ids.includes('patterns/SearchableSelect'));
});

test('Command 命中命令检索演示，CommandCombobox 排在后面', () => {
  const ids = search('Command').map((entry) => entry.item.id);
  assert.equal(ids[0], 'primitives/Command');
  assert.ok(ids.indexOf('patterns/CommandCombobox') > 0);
});

test('SearchableSelect 与带空格写法都能命中', () => {
  assert.equal(topId('SearchableSelect'), 'patterns/SearchableSelect');
  assert.equal(topId('searchable select'), 'patterns/SearchableSelect');
});

test('Dashboard 命中参考案例', () => {
  assert.equal(topId('Dashboard'), 'case-2026.12.7');
  assert.equal(topId('dashboard'), 'case-2026.12.7');
});

test('中文板块名正常命中', () => {
  assert.equal(topId('设计概览'), 'section-principles');
  assert.equal(topId('图表规范'), 'section-charts');
});

test('Glasswork、液态玻璃与折射只命中液态玻璃工坊', () => {
  for (const query of ['Glasswork', 'glasswork', '液态玻璃', '折射']) {
    assert.equal(topId(query), 'section-glasswork', query);
    assert.deepEqual(
      search(query).map((entry) => entry.item.id),
      ['section-glasswork'],
      query
    );
  }
  const item = ITEMS.find((entry) => entry.id === 'section-glasswork');
  assert.ok(item, '缺少液态玻璃工坊搜索条目');
  assert.equal(item.section, 'glasswork');
  assert.equal(item.target, '');
  assert.equal(item.category, '工坊与案例');
  assert.ok(item.keywords.includes('id:glasswork'));
  assert.ok(item.keywords.includes('zh:液态玻璃'));
  assert.ok(item.keywords.includes('alias:折射'));
});

test('案例 tags 只作低优先级，不抢占真实组件名', () => {
  assert.equal(topId('MagicCard'), 'motion/MagicCard');
  assert.equal(topId('SearchableSelect'), 'patterns/SearchableSelect');
  const caseItem = ITEMS.find((item) => item.id === 'case-2026.12.7');
  assert.ok(caseItem.keywords.includes('tag:MagicCard'));
  assert.ok(caseItem.keywords.includes('alias:Dashboard'));
});

test('案例不索引目录路径和启动命令', () => {
  const caseItem = ITEMS.find((item) => item.id === 'case-2026.12.7');
  for (const token of caseItem.keywords) {
    assert.ok(!token.includes('cases/2026'), `不应索引路径：${token}`);
    assert.ok(!token.includes('index.html'), `不应索引路径：${token}`);
    assert.ok(!/lucide|npm run|vite|preview/i.test(token), `不应索引启动说明：${token}`);
  }
});

test('英文 meta 与中文名称都进入关键词', () => {
  const buttonItem = ITEMS.find((item) => item.id === 'primitives/Button');
  assert.ok(buttonItem.keywords.includes('en:Select'));
  assert.ok(buttonItem.keywords.includes('zh:按钮与表单控件'));
  assert.ok(buttonItem.keywords.includes('id:Button'));
});

test('空输入展示全部条目，无匹配时返回空列表', () => {
  assert.equal(search('').length, ITEMS.length);
  assert.equal(search('   ').length, ITEMS.length);
  assert.deepEqual(search('zzzqqq'), []);
});

test('面板排序与 cmdk sort 一致：分值倒序、同分保持原序', () => {
  for (const query of ['', 'Button', 'Select', 'Command', '设计概览', 'zzzqqq']) {
    assert.deepEqual(
      filterDocSearchItems(ITEMS, query).map((item) => item.id),
      search(query).map((entry) => entry.item.id)
    );
  }
  assert.equal(filterDocSearchItems(ITEMS, 'Button')[0].id, 'primitives/Button');
});

test('行标签去编号，并带简短语义分类，不再按分类绑色板', () => {
  for (const item of ITEMS) {
    assert.ok(!/^\d{2}\s/.test(item.label), `行标签仍带编号：${item.label}`);
    assert.ok(!item.label.includes('#'));
    assert.ok(item.category && item.category.length <= 6, `分类不简短：${item.category}`);
    // 选中底统一走 --ds-gradient-mint-sky，条目不再携带任何渐变色板信息
    assert.equal('tint' in item, false, `条目仍绑定了渐变色板：${item.id}`);
  }
  const primitivesSection = ITEMS.find((item) => item.id === 'section-primitives');
  assert.equal(primitivesSection.label, '基础组件');
  // 测试入参没有 group，回落到板块族的语义分类
  assert.equal(primitivesSection.category, '基础组件');
  assert.equal(ITEMS.find((item) => item.id === 'primitives/Button').category, '基础组件');
  const withGroups = buildDocSearchGroups({
    sections: DOC_SECTIONS,
    targets: DOC_SEARCH_TARGETS,
    cases: CASES,
  }).flatMap((group) => group.items);
  // UI 传入真实 DOC_SECTIONS，板块行改用侧栏分组名，避免与行标签重复
  assert.equal(withGroups.find((item) => item.id === 'section-primitives').category, '组件资产');
  assert.equal(withGroups.find((item) => item.id === 'section-colors').category, '基础规范');
});

test('检索结果按分值排序，且每条都保留分类文案供行右侧提示', () => {
  const matched = filterDocSearchItems(ITEMS, 'Button');
  assert.ok(matched.length > 0);
  for (const item of matched) {
    assert.ok(typeof item.category === 'string' && item.category.length > 0);
    assert.equal('tint' in item, false);
  }
  // 排序没有被分类字段影响
  assert.deepEqual(
    matched.map((item) => item.id),
    search('Button').map((entry) => entry.item.id)
  );
});

test('空输入精选 6 行：三行快速访问 + 三个工坊与案例', () => {
  const quick = buildDocSearchQuickAccess(ITEMS);
  assert.deepEqual(
    quick.map((group) => group.heading),
    ['快速访问', '工坊与案例']
  );
  assert.deepEqual(
    quick.flatMap((group) => group.items.map((item) => item.id)),
    [
      'section-primitives',
      'section-patterns',
      'section-colors',
      'section-morphicons',
      'section-backgrounds',
      'case-2026.12.7',
    ]
  );
  assert.equal(quick.flatMap((group) => group.items).length, 6);
  assert.deepEqual(buildDocSearchQuickAccess([]), []);
});
