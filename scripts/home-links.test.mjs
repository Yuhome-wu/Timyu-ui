#!/usr/bin/env node
/**
 * 首页「最近更新」链接可达性测试：每条跳转必须落在真实路由与真实示例卡上，
 * 避免首页指向空板块或虚构条目。
 *
 * 运行：node --test scripts/home-links.test.mjs
 * 只使用内置 node:test / node:assert，不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { HOME_RECENT_UPDATES } from '../src/design-system/fixtures/home.fixtures.js';
import { DOC_SEARCH_TARGETS } from '../src/design-system/fixtures/docsSearch.fixtures.js';
import { isKnownRoute, readRouteFromHash } from '../src/playground/docSections.js';

const targetIds = new Set(DOC_SEARCH_TARGETS.map((item) => `${item.section}/${item.target}`));

test('最近更新至少有一条真实记录，且字段齐全', () => {
  assert.ok(HOME_RECENT_UPDATES.length > 0);
  for (const entry of HOME_RECENT_UPDATES) {
    assert.match(entry.date, /^\d{4}\.\d{2}\.\d{2}$/, entry.id);
    assert.ok(entry.label.trim(), entry.id);
    assert.ok(entry.note.trim(), entry.id);
  }
  assert.equal(new Set(HOME_RECENT_UPDATES.map((entry) => entry.id)).size, HOME_RECENT_UPDATES.length);
});

test('每条更新的板块与子目标都是可达路由', () => {
  for (const entry of HOME_RECENT_UPDATES) {
    assert.ok(isKnownRoute(entry.section), `${entry.id} → ${entry.section}`);
    const hash = `#${entry.section}${entry.target ? `/${entry.target}` : ''}`;
    assert.deepEqual(readRouteFromHash(hash), {
      section: entry.section,
      target: entry.target ?? '',
    });
    if (entry.target) {
      assert.ok(targetIds.has(`${entry.section}/${entry.target}`), `${entry.id} 目标缺失：${hash}`);
    }
  }
});

test('日期非递增：新条目在前，同日可并列', () => {
  const stamps = HOME_RECENT_UPDATES.map((entry) => entry.date.replace(/[^0-9]/g, ''));
  for (let index = 1; index < stamps.length; index += 1) {
    assert.ok(
      stamps[index - 1] >= stamps[index],
      `${HOME_RECENT_UPDATES[index - 1].date} 早于其后的 ${HOME_RECENT_UPDATES[index].date}`
    );
  }
});
