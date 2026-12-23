#!/usr/bin/env node
/**
 * Glasswork 本地资源测试：固定上游文件完整性、本地 Tweakpane 依赖、
 * 默认中文与光学/回退/六种 WebGL 背景导出。
 *
 * 运行：node --test scripts/glasswork-assets.test.mjs
 * 只使用内置 node:test / node:assert，不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'public', 'glasswork');
const text = (file) => readFileSync(path.join(DIR, file), 'utf8');
const sha256 = (file) => createHash('sha256').update(readFileSync(path.join(DIR, file))).digest('hex');
const importLocal = (file) => import(pathToFileURL(path.join(DIR, file)).href);

const UNMODIFIED_UPSTREAM = {
  'glass.css': 'd13548bf70660fbb25c5361d7dc60c1fc47fc0803e4b4937d062753b664d2290',
  'style.css': '248644efc835b7e17129a566c827524f47bf1c7ae357e2c8b491ebe1209a93db',
  'lens.js': '7dc1c4b5c37fc3aec7ee4903f643f1be774d680dcae79a95e38461cb00bb9c31',
  'adapt.js': '3a29b1f06b7e1dc1fb4747476851321ad4a15afca2d024798123ebb4ae06c41c',
  'refract.js': '651efa4656b7338c4537be754a1f5a81cb2100278a9c1135b66e41bd13ed9844',
  'wallpapers.js': 'fc4804937b9bf7151aca8d1050d9520476bc11a8bc281134e9e6c97808a08fcb',
  'favicon.svg': 'f1dbeaf5b1b484a53c59706008475cce5cc2616155d23c0ad103657a37048c86',
  'debug.js': '3765d12585d891cf169bb8937e43eae5706e26e86443ef636ffae3867d64dc96',
  LICENSE: 'b38c1defe9e46be8baa663da135c74b3edb0d2ae8c930e9b41d9405f6013e512',
  'vendor/tweakpane.min.js': '0cde7776e6d8a6cd32d128d21e3f203b7e152adc5a5ea8a9b86ff78c0276696c',
  'vendor/tweakpane-plugin-essentials.min.js':
    '558ad634a068cf5bec4b4dbac097b866f6f9febf2418e4937c805c98b74e0358',
  'vendor/LICENSE-tweakpane.txt': '385accdd560bac0013a2965fe9d39c45808b7542d2bbb3ef0cceeb60b7da71c3',
  'vendor/LICENSE-tweakpane-plugin-essentials.txt':
    '493a944d67d9a3570e9a2e1c798aa8d0c209d1d95dfedfff06b77e8aeb786d11',
};

test('上游 MIT 文件与本地固定版本依赖完整且字节匹配', () => {
  for (const [file, expected] of Object.entries(UNMODIFIED_UPSTREAM)) {
    assert.ok(existsSync(path.join(DIR, file)), `${file} 缺失`);
    assert.equal(sha256(file), expected, `${file} 与固定来源不一致`);
  }
  for (const file of ['i18n.js', 'panel.js', 'SOURCES.md']) {
    assert.ok(existsSync(path.join(DIR, file)), `${file} 缺失`);
  }
  assert.match(text('LICENSE'), /MIT License[\s\S]*Kubai087/);
  assert.match(text('vendor/LICENSE-tweakpane.txt'), /Copyright \(c\) 2016 cocopon/);
  assert.match(text('vendor/LICENSE-tweakpane-plugin-essentials.txt'), /Copyright \(c\) 2021 cocopon/);
  const sources = text('SOURCES.md');
  assert.match(sources, /4f0b6744b898b3a9b98fbd913ab24fdb83c53162/);
  assert.match(sources, /tweakpane[^\n]*4\.0\.5/);
  assert.match(sources, /plugin-essentials[^\n]*0\.2\.1/);
});

test('panel.js 只加载本地固定版本 Tweakpane，无 CDN 或 Apple 媒体依赖', async () => {
  const panel = text('panel.js');
  assert.doesNotMatch(panel, /https?:\/\/|cdn\.|jsdelivr|unpkg/i);
  assert.match(panel, /import\(TWEAKPANE\)/);
  assert.match(panel, /import\(ESSENTIALS\)/);
  assert.match(panel, /const TWEAKPANE = '\.\/vendor\/tweakpane\.min\.js'/);
  assert.match(
    panel,
    /const ESSENTIALS = '\.\/vendor\/tweakpane-plugin-essentials\.min\.js'/
  );
  assert.match(panel, /pane\.registerPlugin\(Essentials\)/);
  assert.match(panel, /standIn/);

  const tweakpane = await importLocal('vendor/tweakpane.min.js');
  assert.equal(typeof tweakpane.Pane, 'function');
  assert.deepEqual(
    [tweakpane.VERSION.major, tweakpane.VERSION.minor, tweakpane.VERSION.patch],
    [4, 0, 5]
  );
  const essentials = await importLocal('vendor/tweakpane-plugin-essentials.min.js');
  assert.ok(Array.isArray(essentials.plugins) && essentials.plugins.length > 0);

  assert.equal(existsSync(path.join(DIR, 'media')), false, '不应下载 media 目录');
  const assetFiles = [
    'glass.css',
    'style.css',
    'lens.js',
    'adapt.js',
    'refract.js',
    'wallpapers.js',
    'i18n.js',
    'panel.js',
    'favicon.svg',
    'debug.js',
  ];
  const forbidden =
    /cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|picsum\.photos|media\/tahoe|media\/sonoma|\.mp4|\.webp|\.jpg/i;
  for (const file of assetFiles) {
    assert.doesNotMatch(text(file), forbidden, `${file} 含外部 CDN 或 Apple 媒体引用`);
  }
});

async function loadI18n(search, tag) {
  globalThis.location = { search, pathname: '/glasswork/', hash: '' };
  globalThis.NodeFilter = { SHOW_TEXT: 4 };
  const textNode = { nodeValue: 'Tint' };
  const placeholder = { placeholder: 'Search or enter address' };
  const root = {
    querySelectorAll(selector) {
      return selector === '[data-i18n-placeholder]' ? [placeholder] : [];
    },
  };
  const documentStub = {
    body: root,
    documentElement: { lang: '' },
    createTreeWalker() {
      let done = false;
      return {
        nextNode() {
          if (done) return null;
          done = true;
          return textNode;
        },
      };
    },
  };
  globalThis.document = documentStub;
  const url = `${pathToFileURL(path.join(DIR, 'i18n.js')).href}?case=${tag}`;
  const mod = await import(url);
  return { mod, textNode, placeholder, documentStub };
}

test('i18n.js 默认简体中文，并按原版 lang 参数切换英文', async () => {
  const zh = await loadI18n('?wallpaper=mesh&paused=1', 'default-zh');
  assert.equal(zh.mod.language.value, 'zh');
  assert.equal(zh.mod.t('Tint'), '染色');
  assert.equal(zh.mod.t('Mesh'), '流光渐变');
  assert.equal(zh.mod.t('The settings could not be loaded.'), '设置加载失败。');
  assert.equal(zh.mod.t('Unmapped label'), 'Unmapped label');
  zh.mod.translate();
  assert.equal(zh.documentStub.documentElement.lang, 'zh-Hans');
  assert.equal(zh.textNode.nodeValue, '染色');
  assert.equal(zh.placeholder.placeholder, '搜索或输入网址');
  assert.equal(globalThis.location.search, '?wallpaper=mesh&paused=1');

  const zhCN = await loadI18n('?lang=zh-CN', 'zh-cn');
  assert.equal(zhCN.mod.language.value, 'zh');

  const en = await loadI18n('?lang=en&ui=off', 'en');
  assert.equal(en.mod.language.value, 'en');
  assert.equal(en.mod.t('Tint'), 'Tint');
  en.mod.translate();
  assert.equal(en.documentStub.documentElement.lang, 'en');
  assert.equal(en.textNode.nodeValue, 'Tint');
  assert.equal(en.placeholder.placeholder, 'Search or enter address');
  assert.equal(globalThis.location.search, '?lang=en&ui=off');
});

test('光学、跨浏览器回退与六种 WebGL 背景保持可用', async () => {
  const lens = await importLocal('lens.js');
  assert.equal(typeof lens.liquidGlass, 'function');
  assert.equal(typeof lens.isLensSupported, 'function');
  assert.equal(lens.LENS_DEFAULTS.rim, 40);

  const adapt = await importLocal('adapt.js');
  for (const name of ['sampler', 'pickInk', 'adapt', 'tintFloor', 'luma']) {
    assert.equal(typeof adapt[name], 'function', name);
  }

  const refract = await importLocal('refract.js');
  assert.equal(typeof refract.createRefraction, 'function');
  assert.match(text('refract.js'), /webgl2/);

  const wallpapers = await importLocal('wallpapers.js');
  assert.equal(typeof wallpapers.createScene, 'function');
  assert.deepEqual(Object.keys(wallpapers.SCENES), [
    'mesh',
    'dunes',
    'aurora',
    'lava',
    'lines',
    'bokeh',
  ]);
  for (const [name, shader] of Object.entries(wallpapers.SCENES)) {
    assert.match(shader, /#version 300 es/, name);
    assert.ok(shader.length > 400, name);
  }
  assert.match(wallpapers.SCENES.mesh, /uDark/);

  const glass = text('glass.css');
  assert.match(glass, /@property --m-tint/);
  assert.match(glass, /-webkit-backdrop-filter:/);
  assert.match(glass, /backdrop-filter: var\(--filter\) var\(--glass-lens,\);/);
  assert.match(glass, /\[data-engine="webkit"\]/);
  assert.match(glass, /\.stage\[data-refract="webgl"\] \.glass/);
  assert.match(glass, /prefers-reduced-transparency/);
  assert.match(glass, /forced-colors/);
  assert.match(text('style.css'), /\.sidebar/);
  assert.match(text('style.css'), /\.toolbar/);
});
