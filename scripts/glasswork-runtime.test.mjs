import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = name => readFileSync(new URL('../public/glasswork/' + name, import.meta.url), 'utf8');
const html = read('index.html');
const script = read('playground.js');

// Exercise the real scene scheduler and query parser, without starting a browser or GPU.
function boot(search = '', { webgl = true, reduced = false, chromium = true, preference = '', local } = {}) {
  const frames = new Map();
  const requests = [];
  const mediaPaths = [];
  const counts = { rects: 0, captures: 0, patches: [] };
  const pixels = {
    drawImage() {},
    getImageData(x, y, w, h) {
      counts.captures++;
      const data = new Uint8ClampedArray(w * h * 4);
      for (let row = 0; row < h; row++) data.fill(255, (row * w + Math.floor(w / 2)) * 4, (row + 1) * w * 4);
      return { data };
    },
  };
  const location = new URL('https://example.test/Timyu-ui/glasswork/index.html' + search);
  let id = 0, now = 0, draws = 0;
  const gl = new Proxy({ drawArrays() { draws++; } }, { get: (obj, key) => obj[key] ?? (() => true) });
  const nodes = new Map();
  const find = name => {
    if (!nodes.has(name)) nodes.set(name, element());
    return nodes.get(name);
  };
  function element(tag = '') {
    const handlers = new Map();
    const props = new Map();
    const attributes = new Map();
    return {
      tagName: tag.toUpperCase(),
      set src(path) { mediaPaths.push(path); attributes.set('src', path); },
      get src() { return attributes.get('src'); },
      dataset: {}, clientWidth: 100, clientHeight: 100, currentTime: 0,
      querySelector: find, querySelectorAll: selector => selector === '.surfaces > .glass' ? ['.search', '.player', '.tint'].map(find) : [],
      style: { setProperty: props.set.bind(props), getPropertyValue: props.get.bind(props), removeProperty: props.delete.bind(props) },
      getBoundingClientRect() {
        counts.rects++;
        const [left, top] = (this.style.translate || '0 0').split(' ').map(parseFloat);
        return { left, top, width: this.clientWidth, height: this.clientHeight };
      },
      getContext: type => type === '2d' ? pixels : webgl ? gl : null,
      setAttribute: attributes.set.bind(attributes), getAttribute: attributes.get.bind(attributes),
      hasAttribute: attributes.has.bind(attributes), toggleAttribute() {}, removeAttribute: attributes.delete.bind(attributes),
      append() {}, remove() {}, insertBefore() {}, replaceChildren() {},
      setPointerCapture(pointer) { this.pointer = pointer; },
      hasPointerCapture(pointer) { return this.pointer === pointer; },
      releasePointerCapture() { this.pointer = null; },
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
  const window = element();
  if (local !== undefined) window.__GLASSWORK_LOCAL_WALLPAPERS__ = local;
  const opaque = element();
  const observers = new Map();
  const context = vm.createContext({
    document, window, URL, URLSearchParams, Event, location, NodeFilter: { SHOW_TEXT: 4 },
    history: { replaceState(_state, _title, url) { location.href = url.href; } },
    performance: { now: () => now }, devicePixelRatio: 1,
    getComputedStyle: el => el.style, addEventListener: document.addEventListener,
    matchMedia(query) {
      if (query.includes('reduced-motion')) return motion;
      if (!query.includes('transparency') && !query.includes('forced-colors')) return { matches: false };
      opaque.matches = Boolean(preference && query.includes(preference));
      return opaque;
    },
    WebGL2RenderingContext: class {}, ResizeObserver: class {
      constructor(callback) { this.callback = callback; }
      observe(el) { observers.set(el, this.callback); }
    },
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(key) { frames.delete(key); },
    setTimeout() {}, clearTimeout() {},
    fetch(url) { requests.push(url); return new Promise(() => {}); },
    isLensSupported: () => chromium,
    createPane: () => new Promise(() => {}),
  });
  const run = code => vm.runInContext(code, context);
  for (const file of ['wallpapers.js', 'i18n.js', 'adapt.js']) run(read(file).replace(/^export /gm, ''));
  run(script.replace(/^import .*;$/gm, ''));
  const sampler = run('read');
  const sample = sampler.sample;
  sampler.sample = box => {
    counts.patches.push(box);
    return sample(box);
  };
  function advance(count = 5) {
    for (let i = 0; i < count; i++) {
      now += 20;
      const batch = [...frames.values()];
      frames.clear();
      for (const fn of batch) fn(now);
    }
  }
  return { run, frames, requests, mediaPaths, counts, location, motion, opaque, find, advance, draws: () => draws,
    resize(width, height) {
      const stage = find('.stage');
      Object.assign(stage, { clientWidth: width, clientHeight: height });
      observers.get(stage)();
    },
    hide(hidden) { document.hidden = hidden; document.dispatchEvent(new Event('visibilitychange')); } };
}

test('Glasswork source opens the Timyu UI repository in a protected new tab', () => {
  const link = html.match(/<a\b[^>]*data-tip-key="Source on GitHub"[^>]*>/)?.[0];
  assert.ok(link);
  assert.match(link, /\shref="https:\/\/github\.com\/Yuhome-wu\/Timyu-ui"/);
  assert.match(link, /\starget="_blank"/);
  assert.match(link, /\srel="noopener"/);
});

test('static entry has no private wallpaper declarations or preloads, navigation or legacy media paths', () => {
  assert.doesNotMatch(html, /__GLASSWORK_LOCAL_WALLPAPERS__|local-media|tahoe|ventura|sonoma|monterey|bigsur/i);
  assert.doesNotMatch(html + script, /\.\/media\/|location\.reload|\b(?:parent|top)\.(?:document|location|history)|sessionStorage/i);
  for (const [, path] of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g)) {
    assert.match(path, /^\.\//);
    assert.ok(read(path).length);
  }
  assert.doesNotMatch(read('panel.js'), /https?:\/\//);
  assert.match(html, /radial-gradient/);
});

const privateKeys = ['tahoe', 'sonoma', 'ventura', 'monterey', 'bigsur'];

test('only a strict injected boolean exposes private choices, never a URL', () => {
  for (const [i, local] of [undefined, false, 'true', 1, null].entries()) {
    const app = boot('?wallpaper=' + privateKeys[i] + '&__GLASSWORK_LOCAL_WALLPAPERS__=true', { local });
    assert.equal(app.run('state.wallpaper'), 'mesh');
    assert.equal(app.run('Object.keys(WALLPAPERS).length'), 8);
    app.run('saveNow(); for (let i = 0; i < 12; i++) actions.wallpaper()');
    assert.equal(app.location.search, '');
    assert.deepEqual(app.mediaPaths, []);
    assert.deepEqual(app.requests, []);
  }
});

test('local catalogue starts on paused Mesh and W visits only the selected files in order', () => {
  const { run, mediaPaths, requests } = boot('', { local: true });
  assert.equal(run('state.wallpaper'), 'mesh');
  assert.equal(run('state.paused'), true);
  assert.deepEqual(mediaPaths, []);
  assert.deepEqual([...run('Object.values(WALLPAPERS).slice(0, 5)')], privateKeys);
  assert.deepEqual([...run('Object.keys(WALLPAPERS).slice(0, 5).map(t)')],
    ['Tahoe 动态壁纸', 'Sonoma 动态壁纸', 'Ventura 壁纸', 'Monterey 壁纸', 'Big Sur 壁纸']);
  run("language.value = 'en'; apply()");
  assert.deepEqual([...run('Object.keys(WALLPAPERS).slice(0, 5).map(t)')],
    ['Tahoe', 'Sonoma', 'Ventura', 'Monterey', 'Big Sur']);
  const next = () => run("document.dispatchEvent({type:'keydown', key:'w', target:{closest:()=>false}}); state.wallpaper");
  for (const key of ['dunes', 'aurora', 'lava', 'lines', 'bokeh']) assert.equal(next(), key);
  assert.deepEqual(mediaPaths, []);
  for (const key of privateKeys) {
    assert.equal(next(), key);
    assert.equal(run('media.key'), key);
  }
  assert.equal(next(), 'mesh');
  assert.equal(run('media'), null);
  assert.deepEqual(mediaPaths, [
    './local-media/tahoe-light.webp', './local-media/tahoe-light.mp4',
    './local-media/sonoma-light.jpg', './local-media/sonoma-light.mp4',
    './local-media/ventura-light.jpg', './local-media/monterey-light.jpg', './local-media/bigsur-light.jpg',
  ]);
  assert.deepEqual(requests, []);
});

test('local queries, theme pairs, sharing and media sources stay scoped to one selection', () => {
  for (const key of privateKeys) {
    const { run, mediaPaths, location, advance, counts } = boot('?wallpaper=' + key + '&theme=dark', { local: true });
    const video = ['tahoe', 'sonoma'].includes(key);
    const paths = theme => {
      const base = './local-media/' + key + '-' + theme;
      return [base + (key === 'tahoe' ? '.webp' : '.jpg'), ...(video ? [base + '.mp4'] : [])];
    };
    assert.deepEqual(mediaPaths, paths('dark'));
    const source = run('wallpaperSource()');
    assert.equal(source.src, paths('dark')[0]);
    assert.equal(run('refractionSource().el'), source);
    Object.assign(source, { naturalWidth: 100, naturalHeight: 80 });
    source.dispatchEvent({ type: 'load' });
    advance();
    assert.ok(counts.captures > 0);
    assert.match(run('credit.textContent'), /壁纸 © Apple Inc\./);
    run("language.value = 'en'; apply(); saveNow()");
    assert.match(run('credit.textContent'), /wallpaper © Apple Inc\./);
    assert.deepEqual(mediaPaths, paths('dark'));
    assert.equal(location.searchParams.get('wallpaper'), key);
    assert.equal(location.searchParams.get('theme'), 'dark');
    assert.doesNotMatch(location.href, /local-media/);
    const publicPage = boot(location.search);
    assert.equal(publicPage.run('state.wallpaper'), 'mesh');
    assert.deepEqual(publicPage.mediaPaths, []);
    run('actions.theme()');
    assert.deepEqual(mediaPaths, [...paths('dark'), ...paths('light')]);
    assert.equal(run('wallpaperSource().src'), paths('light')[0]);
  }
});

test('local video follows the player, preserves time on theme changes and stops when replaced', () => {
  const { run, hide, advance, frames } = boot('?wallpaper=tahoe', { local: true });
  const video = run('media.el');
  assert.equal(video.paused, true);
  assert.equal(video.poster, './local-media/tahoe-light.webp');
  video.duration = 60;
  video.dispatchEvent({ type: 'loadedmetadata' });
  run('actions.forward()');
  video.dispatchEvent({ type: 'seeked' });
  assert.equal(video.currentTime, 5);
  assert.equal(run('wallpaperSource()'), video);
  assert.equal(run('refractionSource().el'), video);
  run('actions.back(); actions.play()');
  assert.equal(video.currentTime, 0);
  assert.equal(video.paused, false);
  hide(true);
  assert.equal(video.paused, true);
  hide(false);
  assert.equal(video.paused, false);
  video.currentTime = 17;
  run('actions.theme()');
  assert.equal(video.paused, true);
  assert.equal(video.src, undefined);
  const dark = run('media.el');
  dark.duration = 60;
  dark.dispatchEvent({ type: 'loadedmetadata' });
  dark.dispatchEvent({ type: 'playing' });
  assert.equal(dark.currentTime, 17);
  assert.equal(run('refractionSource().moving'), true);
  run('actions.play()');
  advance();
  assert.equal(frames.size, 0);
  run("actions.play(); state.wallpaper='ventura'; showWallpaper()");
  assert.equal(dark.paused, true);
  assert.equal(dark.src, undefined);
  dark.dispatchEvent({ type: 'error' });
  assert.equal(run('state.wallpaper'), 'ventura');
  advance();
  assert.equal(frames.size, 0);
});

test('a failed local video falls back to its poster, then Mesh without external requests', () => {
  const { run, requests, mediaPaths } = boot('?wallpaper=sonoma&paused=0', { local: true });
  const video = run('media.el');
  assert.equal(video.paused, false);
  video.dispatchEvent({ type: 'error' });
  assert.equal(video.paused, true);
  assert.equal(run('media.el.src'), './local-media/sonoma-light.jpg');
  assert.equal(run('media.video'), false);
  run("media.el.dispatchEvent(new Event('error'))");
  assert.equal(run('state.wallpaper'), 'mesh');
  assert.equal(run('media'), null);
  assert.ok(mediaPaths.every(path => path.startsWith('./local-media/sonoma-light.')));
  assert.deepEqual(requests, []);
});

test('a missing poster leaves video frames usable and local wallpapers work without WebGL', () => {
  const { run, mediaPaths } = boot('', { local: true, webgl: false });
  assert.equal(run('scenesSupported'), false);
  run('actions.wallpaper()');
  assert.equal(run('state.wallpaper'), 'tahoe');
  run("media.poster.dispatchEvent(new Event('error'))");
  const video = run('media.el');
  assert.equal(video.preload, 'auto');
  assert.equal(run('wallpaperSource()'), video);
  assert.equal(run('refractionSource().el'), video);
  assert.deepEqual(mediaPaths, ['./local-media/tahoe-light.webp', './local-media/tahoe-light.mp4']);
  run('for (let i = 0; i < 5; i++) actions.wallpaper()');
  assert.equal(run('state.wallpaper'), 'mesh');
  assert.equal(run('media'), null);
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
  assert.equal(card.style.translate, undefined);
  const target = { closest: () => null };
  card.dispatchEvent({ ...down, target });
  card.dispatchEvent(move);
  card.dispatchEvent({ type: 'pointerup' });
  assert.equal(card.style.translate, '12px 50px');
  assert.equal(card.style.getPropertyValue('--dx'), undefined);
  assert.equal(card.style.getPropertyValue('--dy'), undefined);
  card.dispatchEvent({ type: 'dblclick', target });
  assert.equal(card.style.translate, '');
  run(`document.dispatchEvent({ type:'keydown', key:'w', ctrlKey:true, target:{ closest:()=>false } });
       document.dispatchEvent({ type:'keydown', key:'t', target:{ closest:()=>true } })`);
  assert.equal(run('state.wallpaper'), 'mesh');
  assert.equal(run('state.theme'), 'light');
  run("document.dispatchEvent({ type:'keydown', key:'w', target:{ closest:()=>false } })");
  assert.equal(run('state.wallpaper'), 'dunes');
  advance();
  assert.equal(frames.size, 0);
});

function grab(el, pointerId = 1) {
  el.dispatchEvent({ type: 'pointerdown', pointerId, button: 0, target: { closest: () => null },
    clientX: 0, clientY: 0, preventDefault() {} });
  return (x, y = 0) => el.dispatchEvent({ type: 'pointermove', pointerId, clientX: x, clientY: y });
}

// Record the partial updates sent to each of the four SVG lenses.
function trackLenses(app) {
  const lenses = app.run('lenses');
  const updates = [];
  for (const el of app.run('glasses')) {
    const history = [];
    updates.push(history);
    lenses.set(el, { update: options => history.push(options.dispersion), refresh() {} });
  }
  return (...expected) => {
    assert.equal(updates.length, 4);
    for (const history of updates) assert.deepEqual(history, expected);
  };
}

test('only the first actual drag and last release switch SVG passes, without changing shared settings', () => {
  const app = boot('?paused=0&dispersion=0.28&edge=1.35&power=3&rim=38');
  const { run, find, advance, location } = app;
  const check = trackLenses(app);
  const original = run('lensOptions()');
  const css = run('exportCss()');
  run('saveNow()');
  const link = location.href;
  const player = find('.player');
  const tint = find('.tint');
  grab(player)(0);
  player.dispatchEvent({ type: 'pointerup', pointerId: 1 });
  check();
  const move = grab(player);
  for (let i = 1; i <= 20; i++) move(i);
  grab(tint, 2)(10);
  advance();
  check(0);
  assert.deepEqual({ ...run('lensOptions()') }, { ...original, dispersion: 0 });
  assert.equal(run('exportCss()'), css);
  run("window.dispatchEvent(new Event('glasswork:flush'))");
  assert.equal(location.href, link);
  assert.equal(run('moving()'), true);
  player.dispatchEvent({ type: 'pointerup', pointerId: 1 });
  player.dispatchEvent({ type: 'lostpointercapture', pointerId: 1 });
  tint.dispatchEvent({ type: 'pointercancel', pointerId: 1 });
  check(0);
  tint.dispatchEvent({ type: 'pointercancel', pointerId: 2 });
  check(0, 0.28);
  assert.deepEqual(run('lensOptions()'), original);
});

test('upstream SVG fit coalesces rapid changes and restores all three displacement passes', async () => {
  const { run, advance, find } = boot();
  const card = find('.player');
  card.offsetWidth = card.offsetHeight = 100;
  const passes = [];
  const document = run('document');
  document.createElementNS = (_, tag) => {
    const node = document.createElement(tag);
    if (tag === 'filter') passes.push([]);
    if (tag === 'feDisplacementMap') passes.at(-1).push(node);
    return node;
  };
  // Run the original scheduler and SVG builder with predecoded tiles and a manual timer.
  const fireSettleTimer = run(`(() => {
    ${read('lens.js').replace(/^export /gm, '')}
    isLensSupported = () => true;
    lensTiles = () => ({ size: 28, urls: Array(8).fill('blob:test') });
    let pending;
    const setTimeout = fn => { pending = fn; };
    const clearTimeout = () => { pending = null; };
    lenses.set(player, liquidGlass(player, lensOptions()));
    return () => pending?.();
  })()`);
  advance(10);
  await Promise.resolve();
  const move = grab(card);
  move(10);
  advance(1);
  await Promise.resolve();
  const scales = () => passes.at(-1).map(node => Number(node.getAttribute('scale')));
  assert.equal(passes[0].length, 3);
  assert.deepEqual(scales(), [Number(passes[0][1].getAttribute('scale'))]);
  for (let x = 11; x < 20; x++) move(x);
  card.dispatchEvent({ type: 'pointerup', pointerId: 1 });
  advance(1);
  grab(card, 2)(5);
  advance(1);
  card.dispatchEvent({ type: 'pointercancel', pointerId: 2 });
  advance(10);
  fireSettleTimer();
  advance(1);
  await Promise.resolve();
  assert.deepEqual(passes.map(group => group.length), [3, 1, 3]);
  assert.deepEqual(scales(), passes[0].map(node => Number(node.getAttribute('scale'))));
});

test('rapid re-grab, live tuning, lost capture, visibility and reset use the latest dispersion', () => {
  const app = boot();
  const check = trackLenses(app);
  const card = app.find('.search');
  grab(card)(10);
  card.dispatchEvent({ type: 'lostpointercapture', pointerId: 1 });
  const move = grab(card, 2);
  move(10);
  card.dispatchEvent({ type: 'pointerup', pointerId: 1 });
  app.run('state.dispersion = 0.31; apply()');
  check(0, 0.15, 0, 0);
  app.hide(true);
  app.hide(false);
  move(15);
  app.advance();
  check(0, 0.15, 0, 0, 0.31);
  assert.equal(card.style.translate, '20px 0px');
  grab(card)(5);
  app.run('resetAll()');
  check(0, 0.15, 0, 0, 0.31, 0, 0.15);
  assert.equal(card.style.translate, '');
});

test('opaque preferences, WebGL fallback and disabled lenses skip the temporary switch', () => {
  for (const [search, options] of [
    ['', { preference: 'prefers-reduced-transparency: reduce' }],
    ['', { preference: 'forced-colors: active' }],
    ['', { chromium: false }], ['?dispersion=0', {}], ['?lens=0', {}],
  ]) {
    const app = boot(search, options);
    const check = trackLenses(app);
    const card = app.find('.player');
    grab(card)(10);
    assert.equal(app.run('refractionSurfaces()[0].dispersion'), app.run('state.lens ? state.dispersion : 0'));
    card.dispatchEvent({ type: 'pointerup', pointerId: 1 });
    check();
  }
  const app = boot();
  const check = trackLenses(app);
  grab(app.find('.search'))(10);
  for (const matches of [true, false]) {
    app.opaque.matches = matches;
    app.opaque.dispatchEvent(new Event('change'));
  }
  app.run("window.dispatchEvent(new Event('blur'))");
  check(0, 0.15, 0, 0.15);
});

test('all three cards reuse cached pixels, coalesce moves and settle at the final position', () => {
  const { run, frames, counts, find, advance } = boot('?ink=auto');
  advance();
  const original = counts.captures;
  assert.equal(original, 1);
  assert.equal(counts.patches.length, 4);
  for (const [selector, type] of [['.search', 'pointerup'], ['.player', 'pointercancel'], ['.tint', 'lostpointercapture']]) {
    const card = find(selector);
    const move = grab(card);
    const rects = counts.rects;
    counts.patches.length = 0;
    for (let frame = 1; frame <= 50; frame++) {
      move(-frame + 0.5);
      move(-frame);
      advance(1);
    }
    assert.equal(counts.rects, rects);
    assert.equal(counts.captures, original);
    assert.equal(counts.patches.length, 50);
    assert.equal(counts.patches.at(-1).x, -50);
    assert.equal(card.dataset.ink, 'light');
    move(90);
    card.dispatchEvent({ type, pointerId: 1 });
    move(0);
    assert.equal(card.style.translate, '50px 0px');
    assert.equal(card.dataset.ink, 'dark');
    assert.equal(counts.patches.at(-1).x, 50);
    assert.equal(counts.captures, original);
    assert.equal(frames.size, 0);
  }
  run('resetAll(); apply()');
  for (const el of run('surfaces')) assert.equal(el.style.translate, '');
});

test('playing drag keeps native draw cadence and 400 ms captures, then recalibrates once', () => {
  const app = boot('?paused=0');
  const control = boot('?paused=0');
  app.advance();
  control.advance();
  const { counts, find, run } = app;
  const card = find('.player');
  const move = grab(card);
  const captures = counts.captures;
  const rects = counts.rects;
  run('let wakes = 0; refraction = { wake() { wakes++; } }');
  for (let frame = 1; frame <= 50; frame++) {
    move(frame);
    app.advance(1);
    control.advance(1);
  }
  assert.equal(run('wakes'), 50);
  assert.equal(app.draws(), control.draws());
  assert.ok(app.draws() > 20);
  assert.equal(counts.captures, control.counts.captures);
  assert.equal(counts.captures - captures, 2);
  assert.equal(counts.rects - rects, 2 * 5);
  card.dispatchEvent({ type: 'pointerup', pointerId: 1 });
  app.advance(1);
  assert.equal(counts.captures - captures, 3);
  assert.equal(counts.patches.at(-3).x, 50);
});

test('drag offsets accumulate, survive scene and panel changes, and fit a smaller stage', () => {
  const { run, find, advance, resize } = boot('', { reduced: true });
  advance();
  const card = find('.search');
  for (let i = 0; i < 2; i++) {
    grab(card)(20, 20);
    card.dispatchEvent({ type: 'pointerup', pointerId: 1 });
  }
  run('actions.wallpaper(); actions.panel()');
  advance();
  assert.equal(card.style.translate, '40px 40px');
  resize(70, 60);
  advance();
  assert.equal(card.style.translate, '20px 10px');
  assert.equal(card.style.transform, undefined);
  assert.doesNotMatch(run('exportCss()'), /--dx|--dy|translate:/);
});

test('panel animation uses transform alongside the independent drag translation', () => {
  const { run, find, advance, counts } = boot();
  advance();
  const card = find('.player');
  grab(card)(10, 5);
  card.dispatchEvent({ type: 'pointerup', pointerId: 1 });
  const body = run('document.body');
  run("document.documentElement.style.setProperty('--ui-ease', 'ease')");
  const rect = card.getBoundingClientRect.bind(card);
  card.getBoundingClientRect = () => ({ ...rect(), left: body.dataset.ui === 'off' ? 25 : 10 });
  let keyframes;
  card.animate = frames => { keyframes = frames; return { cancel() {} }; };
  run('actions.panel()');
  assert.equal(card.style.translate, '10px 5px');
  assert.equal(keyframes[0].transform, 'translate(-15px, 0px) scale(1)');
  assert.equal(keyframes[1].transform, 'none');
  assert.equal(counts.patches.at(-3).x, 25);
  assert.equal(counts.captures, 1);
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
