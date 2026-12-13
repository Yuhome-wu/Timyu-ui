#!/usr/bin/env node
/**
 * 偏好存储辅助的聚焦测试：存储被策略禁用（读取时 getter 抛 SecurityError）与配额已满时，
 * 读写都只降级返回 null / false，不把异常抛给页面；可用时照常读写。
 *
 * 运行：node --test scripts/preference-storage.test.mjs
 * 只使用内置 node:test / node:assert，不引入依赖，也不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readPreference, writePreference } from '../src/lib/preferenceStorage.js';

const ORIGINAL_STORAGE = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

/**
 * 临时替换 globalThis.localStorage，结束后恢复原描述符。
 *
 * @param {PropertyDescriptor} descriptor
 * @param {() => void} run
 */
function withLocalStorage(descriptor, run) {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...descriptor });
  try {
    run();
  } finally {
    if (ORIGINAL_STORAGE) Object.defineProperty(globalThis, 'localStorage', ORIGINAL_STORAGE);
    else delete globalThis.localStorage;
  }
}

/** 内存版存储，setItem 可选地抛配额错误。 */
function createMemoryStorage({ failOnWrite = false } = {}) {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      if (failOnWrite) throw new DOMException('Quota exceeded', 'QuotaExceededError');
      data.set(key, String(value));
    },
    data,
  };
}

test('存储被禁用（getter 抛 SecurityError）时读取返回 null、写入返回 false', () => {
  const descriptor = {
    get() {
      throw new DOMException('Access is denied for this document', 'SecurityError');
    },
  };
  withLocalStorage(descriptor, () => {
    assert.equal(readPreference('theme'), null);
    assert.equal(readPreference('timyu-docs-sidebar-collapsed'), null);
    assert.equal(writePreference('theme', 'dark'), false);
  });
});

test('配额已满时写入失败但不抛错，旧值仍可读出', () => {
  const storage = createMemoryStorage();
  storage.data.set('theme', 'light');
  const failing = { ...storage, setItem: createMemoryStorage({ failOnWrite: true }).setItem };
  withLocalStorage({ value: failing }, () => {
    assert.equal(writePreference('theme', 'dark'), false);
    assert.equal(readPreference('theme'), 'light');
  });
});

test('存储可用时正常读写，刷新可恢复旧值', () => {
  const storage = createMemoryStorage();
  withLocalStorage({ value: storage }, () => {
    assert.equal(readPreference('theme'), null);
    assert.equal(writePreference('theme', 'dark'), true);
    assert.equal(readPreference('theme'), 'dark');
    assert.equal(writePreference('timyu-docs-sidebar-collapsed', '1'), true);
    assert.equal(readPreference('timyu-docs-sidebar-collapsed'), '1');
  });
});

test('没有 localStorage 的环境（如 node 默认）同样只降级不抛错', () => {
  withLocalStorage({ value: undefined }, () => {
    assert.equal(readPreference('theme'), null);
    assert.equal(writePreference('theme', 'dark'), false);
  });
});
