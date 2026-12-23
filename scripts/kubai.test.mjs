#!/usr/bin/env node
/**
 * Kubai 离线元数据、筛选逻辑与包校验脚本的聚焦测试。
 *
 * 运行：node --test scripts/kubai.test.mjs
 * 只使用内置 node:test / node:assert，不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KUBAI_CATEGORIES,
  KUBAI_COUNTS,
  KUBAI_ICONS_BY_STYLE,
  KUBAI_STYLE_OPTIONS,
  KUBAI_STYLE_TYPES,
  KUBAI_VERSION,
  filterKubaiIcons,
  getKubaiCategoryCounts,
  getKubaiIcon,
  hasKubaiIcon,
  resolveKubaiStyleSwitch,
  toKubaiFavoriteKey,
} from '../src/design-system/fixtures/kubai.fixtures.js';
import {
  METADATA_FILE,
  buildMetadata,
  compareWithInstalledPackage,
  parseMetadataModule,
} from './kubai-index.mjs';
import { getKubaiAccent } from '../src/lib/kubai/palette.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('离线元数据包含官方 0.32.1 三风格完整数量与 26 个分类', () => {
  assert.equal(KUBAI_VERSION, '0.32.1');
  assert.equal(KUBAI_CATEGORIES.length, 26);
  assert.equal(KUBAI_STYLE_TYPES.length, 3);
  assert.deepEqual(
    KUBAI_STYLE_OPTIONS.map((option) => option.id),
    ['layered', 'duotone', 'line']
  );
  assert.equal(KUBAI_ICONS_BY_STYLE.layered.length, 3168);
  assert.equal(KUBAI_ICONS_BY_STYLE.duotone.length, 822);
  assert.equal(KUBAI_ICONS_BY_STYLE.line.length, 1463);
  assert.deepEqual(KUBAI_COUNTS, { layered: 3168, duotone: 822, line: 1463 });

  for (const styleType of KUBAI_STYLE_TYPES) {
    const names = new Set(KUBAI_ICONS_BY_STYLE[styleType].map((item) => item.name));
    assert.equal(names.size, KUBAI_ICONS_BY_STYLE[styleType].length, `${styleType} 存在重复名称`);
    for (const item of KUBAI_ICONS_BY_STYLE[styleType]) {
      assert.match(item.name, /^[a-z0-9][a-z0-9-]*$/);
      assert.ok(item.categoryZh.length > 0);
      assert.ok(Array.isArray(item.tags));
    }
  }
});

test('本地元数据文件可被脚本重新解析且与导出数据一致', () => {
  const text = fs.readFileSync(METADATA_FILE, 'utf8');
  const parsed = parseMetadataModule(text);
  assert.equal(parsed.version, KUBAI_VERSION);
  assert.equal(parsed.categories.length, KUBAI_CATEGORIES.length);
  for (const styleType of KUBAI_STYLE_TYPES) {
    assert.equal(parsed.styles[styleType].length, KUBAI_ICONS_BY_STYLE[styleType].length);
  }
});

test('名称、标签、官方中文名与分类搜索可用', () => {
  assert.deepEqual(
    filterKubaiIcons('layered', { query: 'beads' }).map((item) => item.name),
    ['abacus']
  );
  assert.ok(
    filterKubaiIcons('layered', { query: 'folder' }).some((item) => item.name === 'folder')
  );
  assert.ok(
    filterKubaiIcons('line', { query: '无线投放' }).some((item) => item.name === 'airplay')
  );
  const files = filterKubaiIcons('layered', { query: '文件与文档' });
  assert.equal(files.length, 407);
  assert.ok(files.every((item) => item.category === 'files'));
  assert.ok(filterKubaiIcons('layered', { query: '  folder   plus ' }).some((item) => item.name === 'folder-plus'));

  const mediaDuo = filterKubaiIcons('duotone', { category: 'media' });
  assert.ok(mediaDuo.length > 0);
  assert.ok(mediaDuo.every((item) => item.category === 'media'));
  assert.equal(filterKubaiIcons('layered', { query: 'no-such-kubai-icon-xyz' }).length, 0);
});

test('收藏按 styleType:name 过滤，分类计数随筛选变化', () => {
  assert.equal(toKubaiFavoriteKey('layered', 'folder'), 'layered:folder');
  const favorites = ['layered:folder', 'line:folder', 'duotone:airplay'];
  const onlyFav = filterKubaiIcons('layered', { favoritesOnly: true, favorites });
  assert.deepEqual(
    onlyFav.map((item) => item.name),
    ['folder']
  );
  assert.equal(filterKubaiIcons('line', { favoritesOnly: true, favorites })[0].name, 'folder');
  assert.equal(filterKubaiIcons('duotone', { favoritesOnly: true, favorites })[0].name, 'airplay');

  const counts = getKubaiCategoryCounts('layered');
  assert.equal(counts.all, 3168);
  assert.equal(counts.files, 407);
  const favCounts = getKubaiCategoryCounts('layered', { favoritesOnly: true, favorites });
  assert.equal(favCounts.all, 1);
  assert.equal(favCounts.files, 1);
});

test('风格切换同名优先，缺失时回退同分类并给出明确提示', () => {
  const same = resolveKubaiStyleSwitch({ name: 'folder', fromStyle: 'layered', toStyle: 'line' });
  assert.deepEqual(same, { styleType: 'line', name: 'folder', missing: false, notice: '' });
  assert.equal(hasKubaiIcon('line', 'folder'), true);

  const missing = resolveKubaiStyleSwitch({
    name: 'accordion',
    fromStyle: 'layered',
    toStyle: 'duotone',
  });
  assert.equal(missing.styleType, 'duotone');
  assert.equal(missing.missing, true);
  assert.match(missing.notice, /accordion/);
  assert.match(missing.notice, /双色/);
  assert.ok(hasKubaiIcon('duotone', missing.name));
  assert.equal(getKubaiIcon('layered', 'accordion').category, getKubaiIcon('duotone', missing.name).category);
});

test('索引生成函数保留三风格元数据，包校验可识别一致与差异', () => {
  const metadata = parseMetadataModule(fs.readFileSync(METADATA_FILE, 'utf8'));
  const rebuilt = buildMetadata({
    version: KUBAI_VERSION,
    categories: metadata.categories.map((category) => ({
      id: category.id,
      en: category.en,
      zh: category.zh,
    })),
    icons: KUBAI_ICONS_BY_STYLE.layered,
    duotone: KUBAI_ICONS_BY_STYLE.duotone,
    line: KUBAI_ICONS_BY_STYLE.line,
  });
  assert.deepEqual(rebuilt.counts, KUBAI_COUNTS);

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kubai-pkg-'));
  try {
    fs.mkdirSync(path.join(tempDir, 'dist/duotone'), { recursive: true });
    fs.mkdirSync(path.join(tempDir, 'dist/line'), { recursive: true });
    fs.writeFileSync(
      path.join(tempDir, 'package.json'),
      JSON.stringify({ name: 'kubai-icons', version: KUBAI_VERSION })
    );
    const toPackageList = (styleType) =>
      KUBAI_ICONS_BY_STYLE[styleType].map((item) => ({
        name: item.name,
        category: item.category,
        tags: item.tags,
      }));
    fs.writeFileSync(path.join(tempDir, 'dist/icons.json'), JSON.stringify(toPackageList('layered')));
    fs.writeFileSync(
      path.join(tempDir, 'dist/duotone/icons.json'),
      JSON.stringify(toPackageList('duotone'))
    );
    fs.writeFileSync(
      path.join(tempDir, 'dist/line/icons.json'),
      JSON.stringify(toPackageList('line'))
    );

    const matched = compareWithInstalledPackage(metadata, tempDir);
    assert.equal(matched.installed, true);
    assert.equal(matched.ok, true);
    assert.equal(matched.problems.length, 0);

    const lineFile = path.join(tempDir, 'dist/line/icons.json');
    const lineList = JSON.parse(fs.readFileSync(lineFile, 'utf8'));
    lineList.pop();
    lineList.push({ name: 'kubai-extra-test', category: 'shapes', tags: [] });
    fs.writeFileSync(lineFile, JSON.stringify(lineList));
    fs.writeFileSync(
      path.join(tempDir, 'package.json'),
      JSON.stringify({ name: 'kubai-icons', version: '0.0.0-test' })
    );

    const mismatched = compareWithInstalledPackage(metadata, tempDir);
    assert.equal(mismatched.installed, true);
    assert.equal(mismatched.ok, false);
    const lineReport = mismatched.reports.find((report) => report.label === 'line');
    assert.equal(lineReport.missingInPackage.length, 1);
    assert.equal(lineReport.extraInPackage.length, 1);
    assert.ok(mismatched.problems.some((problem) => problem.includes('版本不一致')));
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('包未安装时包校验不会误报差异', () => {
  const metadata = parseMetadataModule(fs.readFileSync(METADATA_FILE, 'utf8'));
  const missing = compareWithInstalledPackage(metadata, path.join(ROOT, 'node_modules/__no_kubai__'));
  // 显式路径不存在时按未安装处理
  assert.equal(missing.installed, false);
  assert.equal(missing.ok, true);
});

test('KubaiBrowser 保持并行协作契约与内部滚动结构', () => {
  const source = fs.readFileSync(
    path.join(ROOT, 'src/playground/sections/KubaiBrowser.jsx'),
    'utf8'
  );
  for (const prop of [
    'name,',
    'styleType =',
    'onSelect,',
    'onStyleChange,',
    'favorites =',
    'onToggleFavorite,',
  ]) {
    assert.ok(source.includes(prop), `缺少契约 props：${prop}`);
  }
  assert.match(source, /import \{[\s\S]*KubaiIcon[\s\S]*\} from '\.\.\/\.\.\/design-system\/primitives\/index\.js'/);
  assert.match(source, /<JellyRadio/);
  assert.match(source, /<KubaiIcon[\s\S]*trigger="none"[\s\S]*hover=\{animated\}[\s\S]*badgeColor="semantic"/);
  assert.ok(source.includes("flex h-full min-h-0 min-w-0 flex-1 flex-col"));
  assert.ok(source.includes('overflow-y-auto overscroll-contain'));
  assert.ok(source.includes('onStyleChange?.(result.styleType, result.name)'));
  assert.ok(source.includes('setVisibleCount((count) => count + LOAD_MORE_STEP)'));
  assert.doesNotMatch(source, /transition-?all/i);
  assert.doesNotMatch(source, /#[0-9a-f]{6}/i, '浏览器组件不应硬编码颜色');
});

test('KubaiBrowser 列表滚动隔离、全量/滞后分层与按名通知 hover', () => {
  const source = fs.readFileSync(
    path.join(ROOT, 'src/playground/sections/KubaiBrowser.jsx'),
    'utf8'
  );

  for (const snippet of [
    "transform: 'translateZ(0)'",
    "willChange: 'scroll-position'",
    "contain: 'paint'",
    'ALL_LAYERS_LIMIT = 240',
    "PROMOTE_MARGIN = '1000px 0px'",
    "DEMOTE_MARGIN = '1800px 0px'",
    'data-kubai-all-layers={allLayersPinned ? \'\' : undefined}',
    'const allLayersPinned = visibleIcons.length <= ALL_LAYERS_LIMIT;',
    'if (allLayersPinned) {',
    "tile.removeAttribute('data-kubai-layer')",
    'new IntersectionObserver',
    "entry.target.setAttribute('data-kubai-layer', 'near')",
    "entry.target.removeAttribute('data-kubai-layer')",
    'promoteObserver.observe(tile)',
    'demoteObserver.observe(tile)',
    'data-kubai-tile=""',
    'svg.kubai-icon',
    'useSyncExternalStore',
    'previewStore.isActive(item.name)',
    'previewStore.subscribe(item.name, onStoreChange)',
    'previewStore.setHover(item.name)',
    'previewStore.clearHover(item.name)',
    'const listeners = new Map()',
    'const bucket = listeners.get(itemName)',
    'notify(previousActive)',
    'notify(nextActive)',
    'favoriteFilter = favoritesOnly ? favorites : null',
  ]) {
    assert.ok(source.includes(snippet), `缺少滚动隔离或轻量预览实现：${snippet}`);
  }
  // 全量模式不建观察器；放大模式用进入/离开两个观察器做 1000px→1800px 滞后回收
  assert.equal((source.match(/new IntersectionObserver/g) ?? []).length, 2);
  assert.ok(source.includes("[data-kubai-browser][data-kubai-all-layers] [data-kubai-tile] svg.kubai-icon"));
  assert.ok(source.includes("[data-kubai-browser] [data-kubai-tile][data-kubai-layer='near'] svg.kubai-icon"));
  assert.doesNotMatch(source, /hoverPreview|setHoverPreview|setFocusPreview/);
  // 列表节点保持挂载，观察器只切换合成层属性，不因滚动卸载/重载图标组件
  assert.doesNotMatch(source, /removeChild|replaceChildren/);
});

test('KubaiBrowser 接入令牌主色与 semantic 徽章，选中项背景保持可读', () => {
  const source = fs.readFileSync(
    path.join(ROOT, 'src/playground/sections/KubaiBrowser.jsx'),
    'utf8'
  );
  assert.ok(source.includes("import { getKubaiAccent } from '../../lib/kubai/palette.js';"));
  assert.ok(source.includes('const accent = getKubaiAccent(item.name);'));
  assert.ok(source.includes('color={accent}'));
  assert.ok(source.includes('badgeColor="semantic"'));
  assert.ok(source.includes("color-mix(in srgb, ${accent} 14%, var(--ds-surface-card))"));
  assert.ok(source.includes("color: 'var(--ds-text-primary)'"));

  for (const styleType of KUBAI_STYLE_TYPES) {
    for (const item of KUBAI_ICONS_BY_STYLE[styleType]) {
      assert.match(
        getKubaiAccent(item.name),
        /^var\(--ds-[a-z0-9-]+\)$/,
        `${styleType}:${item.name} 主色必须为 --ds-* 令牌`
      );
    }
  }
});
