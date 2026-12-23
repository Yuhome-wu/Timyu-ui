#!/usr/bin/env node
/**
 * 实验室资产元数据与本机收藏纯逻辑测试。
 *
 * 运行：node --test scripts/lab-collection.test.mjs
 * 只使用内置 node:test / node:assert，不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETTE_FIXTURES } from '../src/design-system/fixtures/palette.fixtures.js';
import { LAB_ENTRIES } from '../src/design-system/fixtures/home.fixtures.js';
import {
  LAB_ASSET_IDS,
  LAB_EXPERIMENTS,
  LAB_PALETTES,
} from '../src/design-system/fixtures/lab.fixtures.js';
import { isKnownRoute, readRouteFromHash } from '../src/playground/docSections.js';
import {
  LAB_COLLECTION_STORAGE_KEY,
  filterLabItems,
  getNextFocusId,
  loadLabCollection,
  saveLabCollection,
  toggleLabCollection,
} from '../src/playground/labCollection.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readSource = (relative) => fs.readFileSync(path.join(ROOT, relative), 'utf8');

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
  };
}

test('实验室可收藏资产包含 3 个实验与 4 个渐变，且与真实数据源同源', () => {
  assert.equal(LAB_EXPERIMENTS.length, LAB_ENTRIES.length);
  assert.equal(LAB_ENTRIES.length, 3);
  assert.equal(LAB_PALETTES.length, PALETTE_FIXTURES.length);
  assert.equal(LAB_ASSET_IDS.length, 7);
  assert.equal(new Set(LAB_ASSET_IDS).size, 7);
  assert.deepEqual(
    LAB_EXPERIMENTS.map((item) => item.id),
    ['backgrounds', 'morphicons', 'glasswork']
  );
  assert.deepEqual(
    LAB_ASSET_IDS,
    [
      'backgrounds',
      'morphicons',
      'glasswork',
      'mist-peach',
      'mint-sky',
      'aqua-blush',
      'apricot-ice',
    ]
  );

  for (let i = 0; i < PALETTE_FIXTURES.length; i += 1) {
    const raw = PALETTE_FIXTURES[i];
    const item = LAB_PALETTES[i];
    assert.equal(item.id, raw.id);
    assert.equal(item.cssVar, raw.cssVar);
    assert.equal(item.css, raw.css);
    assert.equal(item.declaration, `background: ${raw.css};`);
    assert.match(item.from, /^#[0-9a-f]{6}$/i);
    assert.match(item.to, /^#[0-9a-f]{6}$/i);
  }
});

test('实验室入口新增液态玻璃，旧入口保留且每个入口路由有效', () => {
  assert.deepEqual(
    LAB_ENTRIES.map((entry) => entry.id),
    ['backgrounds', 'morphicons', 'glasswork']
  );
  assert.equal(new Set(LAB_ENTRIES.map((entry) => entry.id)).size, LAB_ENTRIES.length);
  for (const entry of LAB_ENTRIES) {
    assert.ok(isKnownRoute(entry.section), `${entry.id} → ${entry.section}`);
    assert.deepEqual(readRouteFromHash(`#${entry.section}`), {
      section: entry.section,
      target: '',
    });
  }
  const glassworkEntry = LAB_ENTRIES.find((entry) => entry.id === 'glasswork');
  assert.ok(glassworkEntry);
  assert.equal(glassworkEntry.section, 'glasswork');
  assert.equal(glassworkEntry.label, '液态玻璃');
  assert.match(glassworkEntry.note, /Glasswork/);
  const glassworkExperiment = LAB_EXPERIMENTS.find((item) => item.id === 'glasswork');
  assert.ok(glassworkExperiment);
  assert.equal(glassworkExperiment.section, 'glasswork');
  assert.equal(glassworkExperiment.meta, 'Glasswork · Liquid Glass');
  assert.equal(glassworkExperiment.actionLabel, '进入工坊');
});

test('新增液态玻璃不破坏旧收藏记录', () => {
  const legacyIds = ['backgrounds', 'morphicons', 'mist-peach'];
  const storage = createMemoryStorage({
    [LAB_COLLECTION_STORAGE_KEY]: JSON.stringify(legacyIds),
  });
  assert.deepEqual(loadLabCollection(LAB_ASSET_IDS, storage), {
    ids: legacyIds,
    available: true,
    corrupted: false,
  });

  const nextIds = toggleLabCollection(legacyIds, 'glasswork');
  assert.deepEqual(nextIds, [...legacyIds, 'glasswork']);
  assert.equal(saveLabCollection(nextIds, storage), true);
  assert.deepEqual(loadLabCollection(LAB_ASSET_IDS, storage).ids, nextIds);
  assert.deepEqual(
    filterLabItems(LAB_EXPERIMENTS, new Set(['glasswork']), 'saved').map((item) => item.id),
    ['glasswork']
  );
});

test('液态玻璃入口使用静态原创预览，不预加载引擎或引用 Apple 媒体', () => {
  const labSource = readSource('src/playground/sections/LabSection.jsx');
  assert.match(labSource, /function GlassworkArtworkPreview\(\)/);
  for (const forbidden of [
    '<iframe',
    '<img',
    'public/glasswork',
    'glasswork/playground.js',
    'wallpapers.js',
    'media/',
    'tahoe',
    'sonoma',
    'bigsur',
    'monterey',
    'ventura',
  ]) {
    assert.equal(
      labSource.toLowerCase().includes(forbidden.toLowerCase()),
      false,
      `实验室入口不应包含 ${forbidden}`
    );
  }
});

test('读取边界一次校验与去重：处理空值、合法值、重复与坏数据', () => {
  assert.deepEqual(loadLabCollection(LAB_ASSET_IDS, createMemoryStorage()), {
    ids: [],
    available: true,
    corrupted: false,
  });

  const mixed = createMemoryStorage({
    [LAB_COLLECTION_STORAGE_KEY]: JSON.stringify([
      'backgrounds',
      'backgrounds',
      'ghost-id',
      123,
      'mist-peach',
    ]),
  });
  assert.deepEqual(loadLabCollection(LAB_ASSET_IDS, mixed), {
    ids: ['backgrounds', 'mist-peach'],
    available: true,
    corrupted: false,
  });

  for (const broken of ['{bad-json', '{"id":"backgrounds"}', '["unknown-only"]']) {
    const store = createMemoryStorage({ [LAB_COLLECTION_STORAGE_KEY]: broken });
    assert.deepEqual(loadLabCollection(LAB_ASSET_IDS, store), {
      ids: [],
      available: true,
      corrupted: true,
    });
  }
});

test('收藏切换、视图筛选与焦点恢复目标计算', () => {
  const added = toggleLabCollection([], 'backgrounds');
  assert.deepEqual(added, ['backgrounds']);
  const added2 = toggleLabCollection(added, 'mist-peach');
  assert.deepEqual(added2, ['backgrounds', 'mist-peach']);
  assert.deepEqual(toggleLabCollection(added2, 'backgrounds'), ['mist-peach']);

  assert.equal(filterLabItems(LAB_PALETTES, [], 'all').length, 4);
  assert.deepEqual(filterLabItems(LAB_PALETTES, [], 'saved'), []);
  assert.deepEqual(
    filterLabItems(LAB_PALETTES, ['mint-sky', 'apricot-ice'], 'saved').map((item) => item.id),
    ['mint-sky', 'apricot-ice']
  );

  assert.equal(getNextFocusId(['backgrounds', 'mist-peach'], 'mist-peach'), 'backgrounds');
  assert.equal(getNextFocusId(['backgrounds', 'mist-peach'], 'backgrounds'), 'mist-peach');
  assert.equal(getNextFocusId(['mist-peach'], 'mist-peach'), null);
});

test('本机存储读写：仅操作专属键，不可用存储安全降级', () => {
  const storage = createMemoryStorage({ 'timyu-docs-sidebar-collapsed': 'true' });

  assert.equal(saveLabCollection(['backgrounds', 'mist-peach'], storage), true);
  assert.equal(storage.getItem('timyu-docs-sidebar-collapsed'), 'true');
  assert.deepEqual(loadLabCollection(LAB_ASSET_IDS, storage), {
    ids: ['backgrounds', 'mist-peach'],
    available: true,
    corrupted: false,
  });

  const brokenStorage = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };
  assert.deepEqual(loadLabCollection(LAB_ASSET_IDS, brokenStorage), {
    ids: [],
    available: false,
    corrupted: false,
  });
  assert.equal(saveLabCollection(['backgrounds'], brokenStorage), false);
});
