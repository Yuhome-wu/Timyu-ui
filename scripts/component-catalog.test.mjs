#!/usr/bin/env node
/**
 * 组件总览聚焦测试：20 组示例与板块的合法配对、分类派生与检索边界。
 *
 * 运行：node --test scripts/component-catalog.test.mjs
 * 只使用内置 node:test / node:assert，不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPONENT_CATALOG_GROUPS,
  COMPONENT_CATALOG_ITEMS,
  DOC_SEARCH_TARGETS,
  filterComponentCatalogItems,
  getDocTarget,
} from '../src/design-system/fixtures/docsSearch.fixtures.js';

const CATALOG_SECTIONS = COMPONENT_CATALOG_GROUPS.map((group) => group.section);
const ids = (items) => items.map((item) => `${item.section}/${item.target}`);

test('总览条目全部由 DOC_SEARCH_TARGETS 派生，一不多一不少', () => {
  assert.equal(COMPONENT_CATALOG_ITEMS.length, 20);
  assert.deepEqual(
    ids(COMPONENT_CATALOG_ITEMS),
    ids(DOC_SEARCH_TARGETS.filter((entry) => CATALOG_SECTIONS.includes(entry.section)))
  );
  // 名称、英文名、别名都沿用搜索索引的同一条记录
  for (const item of COMPONENT_CATALOG_ITEMS) {
    const source = DOC_SEARCH_TARGETS.find(
      (entry) => entry.section === item.section && entry.target === item.target
    );
    assert.ok(source, `没找到来源条目：${item.section}/${item.target}`);
    assert.equal(item.label, source.label);
    assert.equal(item.meta, source.meta);
    assert.deepEqual(item.keywords, source.keywords);
  }
});

test('20 组示例带 4 个分类，数量与分组一致', () => {
  assert.deepEqual(
    COMPONENT_CATALOG_GROUPS.map((group) => group.label),
    ['基础组件', '组合组件', '图表', '动效']
  );
  const perSection = new Map(COMPONENT_CATALOG_GROUPS.map((group) => [group.section, 0]));
  for (const item of COMPONENT_CATALOG_ITEMS) perSection.set(item.section, perSection.get(item.section) + 1);
  assert.deepEqual([...perSection.values()], [6, 6, 1, 7]);
  for (const item of COMPONENT_CATALOG_ITEMS) {
    assert.ok(CATALOG_SECTIONS.includes(item.section), item.target);
    assert.ok(item.group && item.group === COMPONENT_CATALOG_GROUPS.find((g) => g.section === item.section).label);
  }
});

test('一组示例包含多个控件：条目数不等于独立控件数', () => {
  const names = new Set(
    COMPONENT_CATALOG_ITEMS.flatMap((item) =>
      item.meta
        .split('·')
        .map((part) => part.trim())
        .filter((part) => part && /^[\x20-\x7e]+$/.test(part))
    )
  );
  assert.ok(names.size > COMPONENT_CATALOG_ITEMS.length, `英文名去重后仅 ${names.size} 个`);
});

test('每条配对都在搜索索引里，未知与跨组一律判为非法', () => {
  for (const item of COMPONENT_CATALOG_ITEMS) {
    assert.ok(getDocTarget(item.section, item.target), `${item.section}/${item.target}`);
  }
  assert.equal(getDocTarget('primitives', 'SearchableSelect'), null);
  assert.equal(getDocTarget('components', 'Button'), null);
  assert.equal(getDocTarget('primitives', 'Button '), null);
  assert.equal(getDocTarget('primitives', 'Nope'), null);
  assert.equal(getDocTarget('', ''), null);
});

test('检索边界：空输入原样返回，空白与无匹配都安全', () => {
  assert.deepEqual(filterComponentCatalogItems(COMPONENT_CATALOG_ITEMS, ''), COMPONENT_CATALOG_ITEMS);
  assert.equal(filterComponentCatalogItems(COMPONENT_CATALOG_ITEMS, '   ').length, 20);
  assert.deepEqual(filterComponentCatalogItems(COMPONENT_CATALOG_ITEMS, 'zzzqqq'), []);
  // 不支持的字段直接落到默认入参，避免空数组时把全部条目当成命中
  assert.equal(filterComponentCatalogItems(undefined, 'Jelly').length > 0, true);
});

test('中英文名、别名与关键词都能命中对应组', () => {
  assert.equal(filterComponentCatalogItems(COMPONENT_CATALOG_ITEMS, 'JellyRadio')[0].target, 'JellyRadio');
  assert.equal(filterComponentCatalogItems(COMPONENT_CATALOG_ITEMS, 'btn')[0].target, 'Button');
  assert.equal(filterComponentCatalogItems(COMPONENT_CATALOG_ITEMS, '弹窗')[0].target, 'MorphingDialog');
  assert.equal(
    filterComponentCatalogItems(COMPONENT_CATALOG_ITEMS, 'searchable select')[0].target,
    'SearchableSelect'
  );
  // 中文主名同样可搜
  assert.equal(filterComponentCatalogItems(COMPONENT_CATALOG_ITEMS, '果冻程序坞')[0].target, 'JellyDock');
  // 只在总览范围内的 4 个板块里检索，不会命中其他板块的条目
  for (const item of filterComponentCatalogItems(COMPONENT_CATALOG_ITEMS, '图表')) {
    assert.ok(CATALOG_SECTIONS.includes(item.section));
  }
});

test('分类过滤与检索叠加后仍取自真实条目', () => {
  const motion = COMPONENT_CATALOG_ITEMS.filter((item) => item.section === 'motion');
  assert.equal(motion.length, 7);
  const searched = filterComponentCatalogItems(motion, '卡片');
  assert.ok(searched.length > 0);
  for (const item of searched) assert.equal(item.section, 'motion');
  // 图表只有 1 组，分类过滤后不会串到其他分组
  const charts = COMPONENT_CATALOG_ITEMS.filter((item) => item.section === 'charts');
  assert.deepEqual(ids(charts), ['charts/EChartCard']);
  assert.deepEqual(filterComponentCatalogItems(charts, '动效'), []);
});
