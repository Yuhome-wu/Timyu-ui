import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { getKubaiAccent } from '../src/lib/kubai/palette.js';

const require = createRequire(import.meta.url);
const tokens = readFileSync(new URL('../src/design-system/tokens/tokens.css', import.meta.url), 'utf8');

test('shared semantic colors preserve folder, bell and lock families', () => {
  for (const name of ['folder', 'folder-check', 'folder-lock', 'folder-off']) {
    assert.equal(getKubaiAccent(name), 'var(--ds-border-focus)');
  }
  for (const name of ['bell', 'bell-ring', 'bell-alert', 'bell-off']) {
    assert.equal(getKubaiAccent(name), 'var(--ds-accent-gold)');
  }
  for (const name of ['lock', 'lock-open', 'lock-keyhole', 'lock-off']) {
    assert.equal(getKubaiAccent(name), 'var(--ds-accent-orange)');
  }
});

test('unclassified names keep stable colors regardless of list order', () => {
  const names = ['abacus', 'accordion', 'action-camera', 'binder'];
  const colors = names.map(getKubaiAccent);
  assert.ok(new Set(colors).size >= 3);
  assert.deepEqual(names.toReversed().map(getKubaiAccent), colors.toReversed());
  assert.equal(getKubaiAccent('action-camera-check'), getKubaiAccent('action-camera'));
});

for (const style of ['layered', 'duotone', 'line']) {
  const path = style === 'layered' ? '' : style + '/';
  const icons = require(`kubai-icons/${path}icons.json`);
  test(`${style} uses existing tokens and preserves badge and off colors`, () => {
    const colors = new Set();
    for (const { name, base } of icons) {
      const color = getKubaiAccent(name);
      if (base) assert.equal(color, getKubaiAccent(base), name);
      if (name.endsWith('-off')) assert.equal(color, getKubaiAccent(name.slice(0, -4)), name);
      colors.add(color);
    }
    assert.ok(colors.size >= 7);
    for (const color of colors) {
      assert.match(color, /^var\(--ds-[a-z-]+\)$/);
      assert.ok(tokens.includes(color.slice(4, -1) + ':'), color);
    }
  });
}
