#!/usr/bin/env node
/**
 * 实验室资产元数据与本机收藏纯逻辑测试。
 *
 * 运行：node --test scripts/lab-collection.test.mjs
 * 只使用内置 node:test / node:assert，不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { PALETTE_FIXTURES } from '../src/design-system/fixtures/palette.fixtures.js';
import { LAB_ENTRIES } from '../src/design-system/fixtures/home.fixtures.js';
import {
  LAB_ASSET_IDS,
  LAB_EXPERIMENTS,
  LAB_PALETTES,
} from '../src/design-system/fixtures/lab.fixtures.js';
import {
  LAB_COLLECTION_STORAGE_KEY,
  filterLabItems,
  getNextFocusId,
  loadLabCollection,
  saveLabCollection,
  toggleLabCollection,
} from '../src/playground/labCollection.js';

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

test('实验室可收藏资产包含 2 个实验与 4 个渐变，且与真实数据源同源', () => {
  assert.equal(LAB_EXPERIMENTS.length, LAB_ENTRIES.length);
  assert.equal(LAB_PALETTES.length, PALETTE_FIXTURES.length);
  assert.equal(LAB_ASSET_IDS.length, 6);
  assert.equal(new Set(LAB_ASSET_IDS).size, 6);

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
