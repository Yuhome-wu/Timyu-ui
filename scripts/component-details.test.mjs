#!/usr/bin/env node
/**
 * 组件详情聚焦测试：20 组示例的板块归属、docId 对应关系与跨板块行为。
 *
 * 运行：node --test scripts/component-details.test.mjs
 * 只使用内置 node:test / node:assert，不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPONENT_GUIDES,
  getComponentGuide,
  getComponentTargets,
} from '../src/design-system/fixtures/componentGuides.fixtures.js';
import { DOC_SEARCH_TARGETS, getDocTarget } from '../src/design-system/fixtures/docsSearch.fixtures.js';

const SECTION_IDS = ['primitives', 'patterns', 'charts', 'motion'];
const TARGETS = DOC_SEARCH_TARGETS.filter((entry) => SECTION_IDS.includes(entry.section));

test('四个板块共 20 组示例，docId 组内唯一', () => {
  assert.equal(TARGETS.length, 20);
  assert.deepEqual(
    SECTION_IDS.map((id) => TARGETS.filter((entry) => entry.section === id).length),
    [6, 6, 1, 7]
  );
  for (const section of SECTION_IDS) {
    const ids = getComponentTargets(section).map((entry) => entry.target);
    assert.equal(new Set(ids).size, ids.length, `${section} 存在重复 docId`);
    assert.deepEqual(
      ids,
      DOC_SEARCH_TARGETS.filter((entry) => entry.section === section).map((entry) => entry.target),
      `${section} 的详情顺序必须与搜索索引一致`
    );
  }
});

test('每组都有一句摘要、使用边界与实际交互状态', () => {
  assert.deepEqual(
    Object.keys(COMPONENT_GUIDES).sort(),
    TARGETS.map((entry) => entry.target).sort()
  );
  for (const entry of TARGETS) {
    const guide = getComponentGuide(entry.target);
    assert.ok(guide, `${entry.target} 缺少详情说明`);
    assert.ok(guide.summary.trim(), `${entry.target} 缺少摘要`);
    assert.ok(guide.boundary.trim(), `${entry.target} 缺少使用边界`);
    assert.ok(guide.states.trim(), `${entry.target} 缺少交互状态`);
    for (const text of [guide.summary, guide.boundary, guide.states]) {
      assert.ok(text.length <= 120, `${entry.target} 说明过长（${text.length} 字）`);
      assert.ok(!text.includes('；'), `${entry.target} 说明里不要用分号`);
      assert.ok(!text.includes('TODO'), `${entry.target} 仍有占位文案`);
    }
  }
});

test('每个 docId 都能对回所属板块的搜索索引', () => {
  for (const entry of TARGETS) {
    const hit = getDocTarget(entry.section, entry.target);
    assert.ok(hit, `${entry.section}/${entry.target} 无法命中索引`);
    assert.equal(hit.target, entry.target);
    assert.equal(hit.label, entry.label);
    assert.equal(hit.meta, entry.meta);
  }
});

test('跨板块、空值和不存在的 docId 都不会被当作详情', () => {
  assert.equal(getDocTarget('primitives', 'JellyDock'), null);
  assert.equal(getDocTarget('patterns', 'Button'), null);
  assert.equal(getDocTarget('charts', 'MagicCard'), null);
  assert.equal(getDocTarget('motion', 'EChartCard'), null);
  for (const section of SECTION_IDS) {
    assert.equal(getDocTarget(section, ''), null);
    assert.equal(getDocTarget(section, 'Nope'), null);
  }
});

test('相关组件取自同板块索引，且不包含当前项', () => {
  for (const entry of TARGETS) {
    const related = getComponentTargets(entry.section).filter((item) => item.target !== entry.target);
    assert.ok(!related.some((item) => item.target === entry.target));
    assert.ok(related.every((item) => item.section === entry.section));
    assert.ok(related.every((item) => getComponentGuide(item.target)));
  }
});
