import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = name => readFileSync(new URL('../public/glasswork/' + name, import.meta.url), 'utf8');
const html = read('index.html');
const script = read('playground.js');

// Exercise the real scene scheduler and query parser, without starting a browser or GPU.
function boot(search = '', { webgl = true, reduced = false } = {}) {
  const frames = new Map();
  const requests = [];
  const location = new URL('https://example.test/Timyu-ui/glasswork/index.html' + search);
  let id = 0, now = 0, draws = 0;
  const gl = new Proxy({ drawArrays() { draws++; } }, { get: (obj, key) => obj[key] ?? (() => true) });
  const nodes = new Map();
  const find = name => {
    if (!nodes.has(name)) nodes.set(name, element());
    return nodes.get(name);
  };
  function element() {
    const handlers = new Map();
    const props = new Map();
    const attributes = new Map();
    return {
      dataset: {}, clientWidth: 100, clientHeight: 100, currentTime: 0,
      querySelector: find, querySelectorAll: selector => selector === '.surfaces > .glass' ? [find('.player')] : [],
      style: { setProperty: props.set.bind(props), getPropertyValue: props.get.bind(props), removeProperty: props.delete.bind(props) },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }),
      getContext: () => webgl ? gl : null,
      setAttribute: attributes.set.bind(attributes), getAttribute: attributes.get.bind(attributes),
      hasAttribute: attributes.has.bind(attributes), toggleAttribute() {}, removeAttribute: attributes.delete.bind(attributes),
      append() {}, remove() {}, insertBefore() {}, replaceChildren() {},
      setPointerCapture(pointer) { this.pointer = pointer; },
      hasPointerCapture(pointer) { return this.pointer === pointer; },
      addEventListener(type, fn) {
        if (!handlers.has(type)) handlers.set(type, []);
        handlers.get(type).push(fn);
      },
      dispatchEvent(event) { for (const fn of handlers.get(event.type) ?? []) fn(event); },
      play() { this.paused = false; return Promise.resolve(); },
      pause() { this.paused = true; }, load() {},
    };
  }
  const document = {
    ...element(), hidden: false, body: element(), documentElement: element(),
    createElement: element, createTreeWalker: () => ({ nextNode: () => null }),
  };
  const motion = { ...element(), matches: reduced };
  const context = vm.createContext({
    document, window: element(), URL, URLSearchParams, Event, location, NodeFilter: { SHOW_TEXT: 4 },
    history: { replaceState(_state, _title, url) { location.href = url.href; } },
    performance: { now: () => now }, devicePixelRatio: 1,
    getComputedStyle: el => el.style, addEventListener: document.addEventListener,
    matchMedia: query => query.includes('reduced-motion') ? motion : { matches: false },
    WebGL2RenderingContext: class {}, ResizeObserver: class { observe() {} },
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(key) { frames.delete(key); },
    setTimeout() {}, clearTimeout() {},
    fetch(url) { requests.push(url); return new Promise(() => {}); },
    isLensSupported: () => true, sampler: () => ({ capture: () => false, clear() {} }),
    createPane: () => new Promise(() => {}),
  });
  const run = code => vm.runInContext(code, context);
  for (const file of ['wallpapers.js', 'i18n.js']) run(read(file).replace(/^export /gm, ''));
  run(script.replace(/^import .*;$/gm, ''));
  function advance(count = 5) {
    for (let i = 0; i < count; i++) {
      now += 20;
      const batch = [...frames.values()];
      frames.clear();
      for (const fn of batch) fn(now);
    }
  }
  return { run, frames, requests, location, motion, find, advance, draws: () => draws,
    hide(hidden) { document.hidden = hidden; document.dispatchEvent(new Event('visibilitychange')); } };
}

test('local entry and imports, no automatic navigation or legacy media', () => {
  assert.doesNotMatch(html + script, /tahoe|ventura|sonoma|monterey|bigsur|\.\/media\/|location\.reload|\b(?:parent|top)\.(?:document|location|history)|sessionStorage/i);
  for (const [, path] of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g)) {
    assert.match(path, /^\.\//);
    assert.ok(read(path).length);
  }
  assert.doesNotMatch(read('panel.js'), /https?:\/\//);
  assert.match(html, /radial-gradient/);
});

test('paused Mesh settles without a clock loop, including after manual seeks', () => {
  const app = boot();
  const { run, advance, frames, find } = app;
  assert.equal(run('language.value'), 'zh');
  assert.equal(run('state.wallpaper'), 'mesh');
  assert.equal(run('state.paused'), true);
  advance();
  assert.ok(app.draws() > 0);
  assert.equal(frames.size, 0);
  run('actions.forward()');
  assert.equal(run('timeNow.textContent'), '0:05');
  run('actions.back()');
  assert.equal(run('timeNow.textContent'), '0:00');
  const bar = find('.p-progress');
  bar.dispatchEvent({ type: 'pointerdown', pointerId: 2, button: 0, clientX: 25 });
  assert.equal(run('timeNow.textContent'), '0:15');
  bar.dispatchEvent({ type: 'pointermove', pointerId: 2, clientX: 75 });
  assert.equal(run('progressFill.style.width'), '75.0%');
  advance();
  assert.equal(frames.size, 0);
  run('actions.play()');
  advance(60);
  assert.ok(run('scene.time') > 46);
  app.hide(true);
  advance();
  const frozen = run('scene.time');
  advance(60);
  assert.equal(run('scene.time'), frozen);
  assert.equal(frames.size, 0);
  app.hide(false);
  advance();
  assert.ok(run('scene.time') > frozen);
  run('actions.play(); actions.wallpaper()');
  advance();
  assert.equal(run('scene.mode'), 'dunes');
  assert.equal(frames.size, 0);
});

test('drag and reset stay separate from scrubbing, shortcuts skip editing and modifiers', () => {
  const { find, run, advance, frames } = boot();
  const card = find('.player');
  const down = { type: 'pointerdown', button: 0, clientX: 0, clientY: 0, preventDefault() {} };
  const move = { type: 'pointermove', clientX: 12, clientY: 80 };
  card.dispatchEvent({ ...down, target: { closest: selector => selector.includes('.p-progress') } });
  card.dispatchEvent(move);
  assert.equal(card.style.getPropertyValue('--dx'), undefined);
  const target = { closest: () => null };
  card.dispatchEvent({ ...down, target });
  card.dispatchEvent(move);
  card.dispatchEvent({ type: 'pointerup' });
  assert.equal(card.style.getPropertyValue('--dx'), '12px');
  assert.equal(card.style.getPropertyValue('--dy'), '50px');
  card.dispatchEvent({ type: 'dblclick', target });
  assert.equal(card.style.getPropertyValue('--dx'), undefined);
  run(`document.dispatchEvent({ type:'keydown', key:'w', ctrlKey:true, target:{ closest:()=>false } });
       document.dispatchEvent({ type:'keydown', key:'t', target:{ closest:()=>true } })`);
  assert.equal(run('state.wallpaper'), 'mesh');
  assert.equal(run('state.theme'), 'light');
  run("document.dispatchEvent({ type:'keydown', key:'w', target:{ closest:()=>false } })");
  assert.equal(run('state.wallpaper'), 'dunes');
  advance();
  assert.equal(frames.size, 0);
});

test('host flush synchronously publishes the latest theme before the debounce fires', () => {
  const { run, location } = boot('?wallpaper=aurora&lang=en');
  const flush = () => run("window.dispatchEvent(new Event('glasswork:flush'))");
  run('actions.theme()');
  assert.equal(location.searchParams.has('theme'), false);
  flush();
  assert.equal(location.searchParams.get('theme'), 'dark');
  assert.equal(location.searchParams.get('wallpaper'), 'aurora');
  assert.equal(location.searchParams.get('lang'), 'en');
  run('actions.theme(); actions.play()');
  flush();
  assert.equal(location.searchParams.has('theme'), false);
  assert.equal(location.searchParams.get('paused'), '0');
});

test('accessible names follow initial language and both language changes', () => {
  const selectors = ['.search input', '.p-controls [data-action="back"]', '.p-controls [data-action="play"]',
    '.p-controls [data-action="forward"]', '.tint-range', '.p-progress'];
  const zh = ['搜索', '后退 5 秒', '播放或暂停壁纸', '前进 5 秒', '染色不透明度', '进度'];
  const en = ['Search', 'Back 5 seconds', 'Play or pause the wallpaper', 'Forward 5 seconds', 'Tint opacity', 'Progress'];
  const labels = app => selectors.map(selector => app.find(selector).getAttribute('aria-label'));
  const app = boot();
  assert.deepEqual(labels(app), zh);
  assert.deepEqual(labels(boot('?lang=en')), en);
  app.run("language.value = 'en'; translatePage(); apply()");
  assert.deepEqual(labels(app), en);
  app.run("language.value = 'zh'; translatePage(); apply()");
  assert.deepEqual(labels(app), zh);
});

test('share restores scene, playback, language, preset, bounded material and UI', () => {
  const app = boot('?lang=en&preset=frosted&wallpaper=aurora&theme=dark&l.tint=abc123&d.blur=90&ui=0&speed=2');
  app.run('actions.play(); saveNow()');
  assert.equal(app.location.searchParams.get('paused'), '0');
  const { run } = boot(app.location.search);
  assert.equal(run('state.paused'), false);
  assert.equal(run('state.speed'), 2);
  assert.equal(run('scene.mode'), 'aurora');
  assert.equal(run('state.theme'), 'dark');
  assert.equal(run('chosen.preset'), 'Frosted');
  assert.equal(run('materials.light.tint'), '#abc123');
  assert.equal(run('materials.dark.blur'), 40);
  assert.equal(run('language.value'), 'en');
  assert.equal(run('document.body.dataset.ui'), 'off');
  assert.match(run('exportCss()'), /\.glass/);
  run("language.value = 'zh'; actions.play(); saveNow()");
  assert.equal(run('location.searchParams.has("paused")'), false);
  assert.equal(run('location.searchParams.has("lang")'), false);
});

test('untrusted queries and repeated W stay local, explicit photo selection can fetch', () => {
  for (const key of ['photo', 'custom', 'https://example.org/a', '__proto__']) {
    const { run, requests, location } = boot('?wallpaper=' + key + '&photo=42&url=https://example.org/');
    assert.equal(run('state.wallpaper'), 'mesh');
    const scenes = new Set();
    for (let i = 0; i < 12; i++) scenes.add(run('actions.wallpaper(); state.wallpaper'));
    assert.equal(scenes.size, 6);
    assert.deepEqual(requests, []);
    run("state.wallpaper = 'photo'; showWallpaper(); saveNow()");
    assert.equal(requests.length, 1);
    assert.match(requests[0], /^https:\/\/picsum\.photos\//);
    assert.equal(location.search, '');
    assert.equal(run('refractionSource()'), null);
  }
});

test('CSS fallback, reduced motion, zero speed and paused custom video are idle', () => {
  for (const app of [boot('?paused=0', { webgl: false }), boot('?paused=0', { reduced: true }), boot('?paused=0&speed=0')]) {
    app.advance();
    assert.equal(app.frames.size, 0);
    assert.equal(app.run('moving()'), false);
    assert.deepEqual(app.requests, []);
  }
  const app = boot('?paused=0');
  app.motion.matches = true;
  app.motion.dispatchEvent(new Event('change'));
  app.run("useOwn({src:'blob:test', video:true}); media.el.duration = 100; actions.forward()");
  assert.equal(app.run('timeNow.textContent'), '0:05');
  app.advance();
  assert.equal(app.frames.size, 0);
  app.run('actions.play()');
  assert.equal(app.run('media.el.paused'), false);
  app.hide(true);
  assert.equal(app.run('media.el.paused'), true);
  app.hide(false);
  assert.equal(app.run('media.el.paused'), false);
  app.run('actions.play(); actions.wallpaper()');
  app.advance();
  assert.equal(app.frames.size, 0);
});
