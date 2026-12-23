#!/usr/bin/env node
/**
 * Kubai 本机收藏纯逻辑与存储异常聚焦测试。
 *
 * 运行：node --test scripts/kubai-favorites.test.mjs
 * 只使用内置 node:test / node:assert，不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import useKubaiFavorites, {
  KUBAI_FAVORITES_MESSAGES,
  KUBAI_FAVORITES_STORAGE_KEY,
  KUBAI_FAVORITE_STYLES,
  getKubaiFavoritesError,
  isKubaiFavoriteKey,
  loadKubaiFavorites,
  normalizeKubaiFavorites,
  saveKubaiFavorites,
  toKubaiFavoriteKey,
  toggleKubaiFavorite,
} from '../src/lib/kubai/useKubaiFavorites.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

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

test('收藏键协议为 styleType:name，非法输入不生成键', () => {
  assert.equal(KUBAI_FAVORITES_STORAGE_KEY, 'timyu-kubai-favorites');
  assert.notEqual(KUBAI_FAVORITES_STORAGE_KEY, 'timyu-lab-collection');
  assert.deepEqual(KUBAI_FAVORITE_STYLES, ['layered', 'duotone', 'line']);

  assert.equal(toKubaiFavoriteKey('layered', 'folder'), 'layered:folder');
  assert.equal(toKubaiFavoriteKey('line', 'calendar-check'), 'line:calendar-check');
  assert.equal(toKubaiFavoriteKey('duotone', 'a-arrow-up'), 'duotone:a-arrow-up');

  assert.equal(toKubaiFavoriteKey('layered', 'Folder'), '');
  assert.equal(toKubaiFavoriteKey('layered', '../folder'), '');
  assert.equal(toKubaiFavoriteKey('layered', 'folder-plus'), 'layered:folder-plus');
  assert.equal(toKubaiFavoriteKey('solid', 'folder'), '');
  assert.equal(toKubaiFavoriteKey('layered', ''), '');

  assert.equal(isKubaiFavoriteKey('layered:folder'), true);
  assert.equal(isKubaiFavoriteKey('line:a-arrow-up'), true);
  assert.equal(isKubaiFavoriteKey('layered:folder:extra'), false);
  assert.equal(isKubaiFavoriteKey(':folder'), false);
  assert.equal(isKubaiFavoriteKey('layered:'), false);
  assert.equal(isKubaiFavoriteKey('solid:folder'), false);
  assert.equal(isKubaiFavoriteKey('layered:Folder'), false);
  assert.equal(isKubaiFavoriteKey(123), false);
  assert.equal(isKubaiFavoriteKey(null), false);
});

test('收藏列表校验会过滤非法项并按原顺序去重', () => {
  assert.deepEqual(
    normalizeKubaiFavorites([
      'layered:folder',
      'layered:folder',
      'ghost',
      123,
      null,
      'line:folder',
      'layered:Folder',
      'duotone:calendar-check',
    ]),
    ['layered:folder', 'line:folder', 'duotone:calendar-check']
  );
  assert.deepEqual(normalizeKubaiFavorites('layered:folder'), []);
  assert.deepEqual(normalizeKubaiFavorites(null), []);
});

test('读取边界校验空值、合法值、重复、坏 JSON 与错误结构', () => {
  assert.deepEqual(loadKubaiFavorites(createMemoryStorage()), {
    favorites: [],
    available: true,
    corrupted: false,
  });

  const mixed = createMemoryStorage({
    [KUBAI_FAVORITES_STORAGE_KEY]: JSON.stringify([
      'layered:folder',
      'layered:folder',
      'unknown:icon',
      'line:folder',
      42,
    ]),
  });
  assert.deepEqual(loadKubaiFavorites(mixed), {
    favorites: ['layered:folder', 'line:folder'],
    available: true,
    corrupted: false,
  });

  for (const broken of ['{bad-json', '{"key":"layered:folder"}', '["unknown-only"]', '[123]']) {
    const store = createMemoryStorage({ [KUBAI_FAVORITES_STORAGE_KEY]: broken });
    assert.deepEqual(loadKubaiFavorites(store), {
      favorites: [],
      available: true,
      corrupted: true,
    });
  }

  assert.deepEqual(loadKubaiFavorites(null), {
    favorites: [],
    available: false,
    corrupted: false,
  });
});

test('存储异常被边界捕获：读取抛错不可用、写入失败返回 false', () => {
  const brokenStorage = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };
  assert.deepEqual(loadKubaiFavorites(brokenStorage), {
    favorites: [],
    available: false,
    corrupted: false,
  });
  assert.equal(saveKubaiFavorites(['layered:folder'], brokenStorage), false);
  assert.equal(saveKubaiFavorites(['layered:folder'], null), false);
  assert.equal(saveKubaiFavorites('not-an-array'), false);
});

test('写入仅操作专属键并规范化内容，读取后可恢复', () => {
  const storage = createMemoryStorage({ 'timyu-lab-collection': '["backgrounds"]' });
  assert.equal(
    saveKubaiFavorites(['layered:folder', 'bad', 'layered:folder', 'line:folder'], storage),
    true
  );
  assert.equal(storage.getItem('timyu-lab-collection'), '["backgrounds"]');
  assert.deepEqual(loadKubaiFavorites(storage), {
    favorites: ['layered:folder', 'line:folder'],
    available: true,
    corrupted: false,
  });
});

test('切换收藏支持加入、取消与非法输入保护', () => {
  assert.deepEqual(toggleKubaiFavorite([], 'layered', 'folder'), ['layered:folder']);
  assert.deepEqual(toggleKubaiFavorite(['layered:folder'], 'line', 'folder'), [
    'layered:folder',
    'line:folder',
  ]);
  assert.deepEqual(toggleKubaiFavorite(['layered:folder', 'line:folder'], 'layered', 'folder'), [
    'line:folder',
  ]);

  const original = ['layered:folder'];
  assert.equal(toggleKubaiFavorite(original, 'solid', 'folder'), original);
  assert.equal(toggleKubaiFavorite(original, 'layered', 'Bad Name'), original);
});

test('错误文案映射为字符串或空字符串', () => {
  assert.equal(getKubaiFavoritesError({ favorites: [], available: true, corrupted: false }), '');
  assert.equal(
    getKubaiFavoritesError({ favorites: [], available: false, corrupted: false }),
    KUBAI_FAVORITES_MESSAGES.unavailable
  );
  assert.equal(
    getKubaiFavoritesError({ favorites: [], available: true, corrupted: true }),
    KUBAI_FAVORITES_MESSAGES.corrupted
  );
  assert.equal(typeof KUBAI_FAVORITES_MESSAGES.writeFailed, 'string');
});

test('Hook 默认导出契约与独立校验/异常处理实现完整', () => {
  assert.equal(typeof useKubaiFavorites, 'function');
  const source = fs.readFileSync(
    path.join(ROOT, 'src/lib/kubai/useKubaiFavorites.js'),
    'utf8'
  );
  assert.ok(source.includes("export default function useKubaiFavorites()"));
  assert.ok(source.includes('favorites: state.favorites'));
  assert.ok(source.includes('toggleFavorite'));
  assert.ok(source.includes('error: state.error'));
  assert.ok(source.includes('try {'));
  assert.ok(source.includes('catch {'));
  assert.ok(source.includes('timyu-kubai-favorites'));
});
