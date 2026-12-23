#!/usr/bin/env node
/**
 * Kubai 导出工具聚焦测试：配置规范化、官方/TimYu JSX、颜色解析、
 * 独立静态 SVG、透明 PNG 与下载触发、导出面板契约。
 *
 * 运行：node --test scripts/kubai-export.test.mjs
 * 只使用内置 node:test / node:assert，不需要浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_KUBAI_EXPORT_CONFIG,
  KUBAI_EXPORT_LINE_VARIANTS,
  KUBAI_EXPORT_STYLE_TYPES,
  KUBAI_EXPORT_TRIGGERS,
  buildExportFileName,
  buildExportJson,
  getExportConfigKey,
  normalizeExportConfig,
  resolveExportTriggerMode,
} from '../src/lib/kubai/exportConfig.js';
import {
  formatCssColor,
  mixSrgbColors,
  parseCssColor,
  resolveCssColorExpression,
  resolveCssColorForExport,
} from '../src/lib/kubai/exportColor.js';
import { transformSync } from 'esbuild';
import { buildOfficialJsx, buildTimYuJsx } from '../src/lib/kubai/exportJsx.js';
import {
  capturePreviewRestSnapshot,
  getPreviewSvg,
  isPreviewAnimating,
  serializeStandaloneSvg,
  watchPreviewRestState,
} from '../src/lib/kubai/exportSvg.js';
import { svgToPngBlob } from '../src/lib/kubai/exportPng.js';
import { triggerDownload } from '../src/lib/kubai/exportDownload.js';
import { scanConsumerStyles } from './verify-tokens.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const readSource = (relative) => fs.readFileSync(path.join(ROOT, relative), 'utf8');

const RED = { r: 242, g: 107, b: 58, a: 1 };
const WHITE = { r: 255, g: 255, b: 255, a: 1 };
const BLACK = { r: 0, g: 0, b: 0, a: 1 };

/* ------------------------------------------------------------------ */
/* 颜色解析                                                            */
/* ------------------------------------------------------------------ */

test('颜色解析支持 hex、rgb/rgba、hsl、命名色与 color(srgb)', () => {
  assert.deepEqual(parseCssColor('#f26b3a'), { r: 242, g: 107, b: 58, a: 1 });
  assert.deepEqual(parseCssColor('#abc'), { r: 170, g: 187, b: 204, a: 1 });
  assert.deepEqual(parseCssColor('#11223380'), {
    r: 17,
    g: 34,
    b: 51,
    a: 128 / 255,
  });
  assert.deepEqual(parseCssColor('rgb(255, 0, 0)'), { r: 255, g: 0, b: 0, a: 1 });
  assert.deepEqual(parseCssColor('rgb(255 0 0 / 50%)'), { r: 255, g: 0, b: 0, a: 0.5 });
  assert.deepEqual(parseCssColor('rgba(0, 0, 255, 0.25)'), { r: 0, g: 0, b: 255, a: 0.25 });
  assert.deepEqual(parseCssColor('hsl(120 100% 50%)'), { r: 0, g: 255, b: 0, a: 1 });
  assert.deepEqual(parseCssColor('rebeccapurple'), { r: 102, g: 51, b: 153, a: 1 });
  assert.deepEqual(parseCssColor('transparent'), { r: 0, g: 0, b: 0, a: 0 });
  assert.deepEqual(parseCssColor('color(srgb 1 0.5 0 / 50%)'), {
    r: 255,
    g: 127.5,
    b: 0,
    a: 0.5,
  });
  assert.equal(parseCssColor('not-a-color'), null);
  assert.equal(parseCssColor(''), null);
});

test('currentColor、var() 回退与 color-mix(in srgb) 可解析为具体色值', () => {
  assert.deepEqual(resolveCssColorExpression('currentColor', { currentColor: RED }), RED);
  assert.deepEqual(
    resolveCssColorExpression('var(--ki-c, currentColor)', { currentColor: RED }),
    RED
  );
  assert.deepEqual(
    resolveCssColorExpression('var(--ki-c, currentColor)', {
      currentColor: RED,
      vars: { '--ki-c': 'initial' },
    }),
    RED
  );
  assert.deepEqual(
    resolveCssColorExpression('var(--accent)', {
      vars: { '--accent': '#f26b3a' },
    }),
    RED
  );
  assert.deepEqual(
    resolveCssColorExpression('var(--missing, var(--accent, #fff))', {
      vars: { '--accent': '#f26b3a' },
    }),
    RED
  );
  assert.equal(resolveCssColorExpression('var(--missing)', {}), null);

  const half = resolveCssColorExpression('color-mix(in srgb, #000000 50%, #ffffff)', {});
  assert.deepEqual(half, { r: 127.5, g: 127.5, b: 127.5, a: 1 });
  assert.equal(formatCssColor(half), '#808080');

  const tinted = resolveCssColorExpression(
    'color-mix(in srgb, var(--ki-c, currentColor) 62.9%, #fff)',
    { currentColor: RED }
  );
  assert.equal(formatCssColor(tinted), '#f7a283');

  const nested = resolveCssColorExpression(
    'color-mix(in srgb, currentColor 42%, var(--kl-bg, #FFFFFF))',
    { currentColor: RED }
  );
  assert.equal(formatCssColor(nested), '#fac1ac');

  // 单侧百分比时另一侧补齐；透明度按预乘混合。
  const weighted = resolveCssColorExpression('color-mix(in srgb, red 25%, blue)', {});
  assert.deepEqual(weighted, { r: 63.75, g: 0, b: 191.25, a: 1 });

  const translucent = resolveCssColorExpression(
    'color-mix(in srgb, rgba(255, 0, 0, 0.5) 50%, #ffffff)',
    {}
  );
  assert.ok(Math.abs(translucent.a - 0.75) < 1e-9);
  assert.equal(formatCssColor({ r: 255, g: 0, b: 0, a: 0.5 }), 'rgba(255, 0, 0, 0.5)');
});

test('颜色混合与导出颜色解析：纯逻辑与变量回退', () => {
  assert.deepEqual(mixSrgbColors(BLACK, WHITE, 0.5), {
    r: 127.5,
    g: 127.5,
    b: 127.5,
    a: 1,
  });
  assert.equal(
    resolveCssColorForExport('var(--ds-accent-coral)', {
      vars: { '--ds-accent-coral': '#f26b3a' },
    }),
    '#f26b3a'
  );
  assert.equal(resolveCssColorForExport('currentColor'), 'currentColor');
  assert.equal(resolveCssColorForExport(''), '');
  assert.equal(resolveCssColorForExport('#F26B3A'), '#f26b3a');
  assert.equal(resolveCssColorForExport('unknown-color-value'), 'unknown-color-value');
});

/* ------------------------------------------------------------------ */
/* 配置与 JSX                                                          */
/* ------------------------------------------------------------------ */

test('配置默认 folder/layered，规范化仅在线性风格附带 strokeWidth/variant', () => {
  assert.equal(DEFAULT_KUBAI_EXPORT_CONFIG.name, 'folder');
  assert.equal(DEFAULT_KUBAI_EXPORT_CONFIG.styleType, 'layered');
  assert.deepEqual(KUBAI_EXPORT_STYLE_TYPES, ['layered', 'duotone', 'line']);
  assert.deepEqual(KUBAI_EXPORT_TRIGGERS, ['hover', 'click', 'manual']);
  assert.deepEqual(KUBAI_EXPORT_LINE_VARIANTS, ['outline', 'line-duo', 'fill', 'solid-tint']);

  assert.deepEqual(normalizeExportConfig(undefined), {
    name: 'folder',
    styleType: 'layered',
    size: 24,
    color: 'currentColor',
    trigger: 'hover',
  });

  assert.deepEqual(normalizeExportConfig({ name: 'folder', styleType: 'layered', size: 96 }), {
    name: 'folder',
    styleType: 'layered',
    size: 96,
    color: 'currentColor',
    trigger: 'hover',
  });

  const duotone = normalizeExportConfig({
    name: 'calendar-check',
    styleType: 'duotone',
    size: 48,
    color: '#2ca59d',
    trigger: 'click',
    badgeColor: 'semantic',
    strokeWidth: 3,
    variant: 'fill',
  });
  assert.deepEqual(duotone, {
    name: 'calendar-check',
    styleType: 'duotone',
    size: 48,
    color: '#2ca59d',
    trigger: 'click',
    badgeColor: 'semantic',
  });
  assert.equal('strokeWidth' in duotone, false);
  assert.equal('variant' in duotone, false);

  const line = normalizeExportConfig({
    name: 'bookmark',
    styleType: 'line',
    size: 64,
    color: 'var(--ds-accent-coral)',
    trigger: 'manual',
    strokeWidth: 1.75,
    variant: 'line-duo',
    badgeColor: ' #0485f7 ',
  });
  assert.deepEqual(line, {
    name: 'bookmark',
    styleType: 'line',
    size: 64,
    color: 'var(--ds-accent-coral)',
    trigger: 'manual',
    strokeWidth: 1.75,
    variant: 'line-duo',
    badgeColor: '#0485f7',
  });

  const safe = normalizeExportConfig({
    name: '  ',
    styleType: 'solid',
    size: -1,
    color: '   ',
    trigger: 'tap',
    badgeColor: 'default',
  });
  assert.deepEqual(safe, {
    name: 'folder',
    styleType: 'layered',
    size: 24,
    color: 'currentColor',
    trigger: 'hover',
  });

  assert.deepEqual(resolveExportTriggerMode('hover'), { trigger: 'hover', controlled: false });
  assert.deepEqual(resolveExportTriggerMode('click'), { trigger: 'none', controlled: true });
  assert.deepEqual(resolveExportTriggerMode('manual'), { trigger: 'none', controlled: true });

  assert.equal(
    getExportConfigKey({ name: 'folder', styleType: 'layered', size: 96 }),
    JSON.stringify(normalizeExportConfig({ name: 'folder', styleType: 'layered', size: 96 }))
  );
});

test('JSON 参数导出与文件名符合契约', () => {
  const json = buildExportJson({
    name: 'bookmark',
    styleType: 'line',
    size: 64,
    color: 'currentColor',
    trigger: 'manual',
    strokeWidth: 1.75,
    variant: 'line-duo',
    badgeColor: '#0485f7',
  });
  assert.deepEqual(JSON.parse(json), {
    name: 'bookmark',
    styleType: 'line',
    size: 64,
    color: 'currentColor',
    trigger: 'manual',
    strokeWidth: 1.75,
    variant: 'line-duo',
    badgeColor: '#0485f7',
  });
  assert.ok(json.includes('\n  "name": "bookmark"'));

  assert.equal(
    buildExportFileName({ name: 'folder', styleType: 'layered' }, 'svg'),
    'kubai-folder-layered.svg'
  );
  assert.equal(
    buildExportFileName({ name: 'calendar-check', styleType: 'duotone' }, 'png'),
    'kubai-calendar-check-duotone.png'
  );
  assert.equal(
    buildExportFileName({ name: 'a-arrow-up', styleType: 'line' }, 'json'),
    'kubai-a-arrow-up-line.json'
  );
  assert.equal(buildExportFileName({ name: '../bad', styleType: 'layered' }, 'svg'), 'kubai-icon-layered.svg');
});

test('官方 React JSX：命名导出、风格入口与 hover 触发', () => {
  const jsx = buildOfficialJsx(
    { name: 'folder', styleType: 'layered', size: 96, color: '#f26b3a', trigger: 'hover' },
    { resolvedColor: '#f26b3a' }
  );
  assert.ok(jsx.includes('import { Folder } from "kubai-icons-react";'));
  assert.ok(jsx.includes('size={96}'));
  assert.ok(jsx.includes('color="#f26b3a"'));
  assert.ok(jsx.includes('trigger="hover"'));
  assert.equal(jsx.includes('useState'), false);
  assert.equal(jsx.includes('strokeWidth'), false);
  assert.equal(jsx.includes('@/components/KubaiIcon'), false);
  assert.equal(jsx.includes('<KubaiIcon'), false);
  assert.ok(jsx.trimEnd().endsWith('}'));

  const hyphen = buildOfficialJsx(
    { name: 'calendar-check', styleType: 'duotone', size: 48, color: 'currentColor', trigger: 'hover' },
    { resolvedColor: 'currentColor' }
  );
  assert.ok(hyphen.includes('import { CalendarCheck } from "kubai-icons-react/duotone";'));
  assert.ok(hyphen.includes('<CalendarCheck'));
  assert.equal(hyphen.includes('color='), false);

  const line = buildOfficialJsx(
    {
      name: 'a-arrow-up',
      styleType: 'line',
      size: 32,
      color: 'var(--ds-accent-coral)',
      trigger: 'hover',
      strokeWidth: 1.75,
      variant: 'line-duo',
      badgeColor: 'semantic',
    },
    { resolvedColor: '#f26b3a' }
  );
  assert.ok(line.includes('import { AArrowUp } from "kubai-icons-react/line";'));
  assert.ok(line.includes('color="#f26b3a"'));
  assert.ok(line.includes('strokeWidth={1.75}'));
  assert.ok(line.includes('variant="line-duo"'));
  assert.ok(line.includes('badgeColor="semantic"'));

  assert.throws(
    () => buildOfficialJsx({ name: 'Not Valid', styleType: 'layered' }),
    /Invalid Kubai icon/
  );
});

test('官方 React JSX：click/manual 映射为 trigger none 与受控 hover', () => {
  const click = buildOfficialJsx(
    { name: 'folder', styleType: 'layered', size: 96, color: '#f26b3a', trigger: 'click' },
    { resolvedColor: '#f26b3a' }
  );
  assert.ok(click.includes('import { useState } from "react";'));
  assert.ok(click.includes('const [active, setActive] = useState(false);'));
  assert.ok(click.includes('onClick={() => setActive((value) => !value)}'));
  assert.ok(click.includes('aria-pressed={active}'));
  assert.ok(click.includes('aria-label="切换 folder 图标动画"'));
  assert.equal(click.includes('aria-label={'), false);
  assert.ok(click.includes('trigger="none"'));
  assert.ok(click.includes('hover={active}'));
  assert.equal(click.includes('trigger="hover"'), false);

  const specialClick = buildOfficialJsx(
    { name: 'calendar-check', styleType: 'duotone', size: 48, color: 'currentColor', trigger: 'click' },
    { resolvedColor: 'currentColor' }
  );
  assert.ok(specialClick.includes('aria-label="切换 calendar-check 图标动画"'));

  const manual = buildOfficialJsx(
    { name: 'folder', styleType: 'layered', size: 96, color: 'currentColor', trigger: 'manual' },
    { resolvedColor: 'currentColor' }
  );
  assert.ok(manual.includes('const [hover, setHover] = useState(false);'));
  assert.ok(manual.includes('trigger="none"'));
  assert.ok(manual.includes('hover={hover}'));
  assert.ok(manual.includes('onClick={() => setHover((value) => !value)}'));
  assert.ok(manual.includes('aria-pressed={hover}'));
});

test('TimYu JSX：从 primitives 具名导入 KubaiIcon，保留令牌颜色并正确映射触发', () => {
  const hover = buildTimYuJsx({
    name: 'folder',
    styleType: 'layered',
    size: 96,
    color: 'var(--ds-accent-coral)',
    trigger: 'hover',
  });
  assert.ok(hover.includes('import { KubaiIcon } from "@/design-system/primitives";'));
  assert.equal(hover.includes('import KubaiIcon from'), false);
  assert.equal(hover.includes('@/components/KubaiIcon'), false);
  assert.ok(hover.includes('name="folder"'));
  assert.ok(hover.includes('styleType="layered"'));
  assert.ok(hover.includes('color="var(--ds-accent-coral)"'));
  assert.ok(hover.includes('trigger="hover"'));
  assert.equal(hover.includes('kubai-icons-react'), false);

  const click = buildTimYuJsx({
    name: 'bookmark',
    styleType: 'line',
    size: 64,
    color: 'currentColor',
    trigger: 'click',
    strokeWidth: 1.75,
    variant: 'line-duo',
    badgeColor: 'semantic',
  });
  assert.ok(click.includes('import { useState } from "react";'));
  assert.ok(click.includes('import { KubaiIcon } from "@/design-system/primitives";'));
  assert.equal(click.includes('import KubaiIcon from'), false);
  assert.ok(click.includes('aria-label="切换 bookmark 图标动画"'));
  assert.equal(click.includes('aria-label={'), false);
  assert.ok(click.includes('name="bookmark"'));
  assert.ok(click.includes('styleType="line"'));
  assert.ok(click.includes('strokeWidth={1.75}'));
  assert.ok(click.includes('variant="line-duo"'));
  assert.ok(click.includes('badgeColor="semantic"'));
  assert.ok(click.includes('trigger="none"'));
  assert.ok(click.includes('hover={active}'));
  assert.equal(click.includes('color='), false);

  const manual = buildTimYuJsx({
    name: 'folder',
    styleType: 'duotone',
    size: 48,
    color: '#2ca59d',
    trigger: 'manual',
  });
  assert.ok(manual.includes('import { KubaiIcon } from "@/design-system/primitives";'));
  assert.ok(manual.includes('trigger="none"'));
  assert.ok(manual.includes('hover={hover}'));
  assert.ok(manual.includes('const [hover, setHover] = useState(false);'));
  assert.ok(manual.includes('color="#2ca59d"'));
});

test('官方与 TimYu JSX 在特殊图标名与全部触发方式下均可编译', () => {
  const namesByStyle = {
    layered: ['folder', 'calendar-check', 'link-2-plus', 'printer-3d', 'chart-column-stacked-plus'],
    duotone: ['folder', 'calendar-check', 'printer-3d'],
    line: ['folder', 'calendar-check', 'a-arrow-up', 'x-ray'],
  };
  const compiled = [];
  for (const [styleType, names] of Object.entries(namesByStyle)) {
    for (const name of names) {
      for (const trigger of ['hover', 'click', 'manual']) {
        const config = {
          name,
          styleType,
          size: 48,
          color: '#f26b3a',
          trigger,
          ...(styleType === 'line' ? { strokeWidth: 1.75, variant: 'line-duo' } : {}),
        };
        const variants = [
          ['official', buildOfficialJsx(config, { resolvedColor: '#f26b3a' })],
          ['timyu', buildTimYuJsx(config)],
        ];
        for (const [kind, code] of variants) {
          let result;
          assert.doesNotThrow(() => {
            result = transformSync(code, {
              loader: 'jsx',
              jsx: 'automatic',
              format: 'esm',
              target: 'es2020',
            });
          }, `${kind} ${styleType}:${name}:${trigger} 应可编译`);
          assert.ok(result.code.includes('KubaiIconDemo') || result.code.includes('jsx'));
          compiled.push(`${kind}:${styleType}:${name}:${trigger}`);
        }
      }
    }
  }
  assert.equal(compiled.length, (5 + 3 + 4) * 3 * 2);
});

/* ------------------------------------------------------------------ */
/* 独立静态 SVG                                                        */
/* ------------------------------------------------------------------ */

class FakeElement {
  constructor(tag, attrs = {}, children = []) {
    this.nodeType = 1;
    this.tagName = tag;
    this.attrs = { ...attrs };
    this.children = [];
    this.childNodes = this.children;
    this.parentElement = null;
    this.parentNode = null;
    for (const child of children) this.appendChild(child);
  }

  appendChild(child) {
    child.parentElement = this;
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  removeChild(child) {
    const index = this.children.indexOf(child);
    if (index !== -1) this.children.splice(index, 1);
    child.parentElement = null;
    child.parentNode = null;
    return child;
  }

  getAttribute(name) {
    return Object.hasOwn(this.attrs, name) ? this.attrs[name] : null;
  }

  setAttribute(name, value) {
    this.attrs[name] = String(value);
  }

  removeAttribute(name) {
    delete this.attrs[name];
  }

  hasAttribute(name) {
    return Object.hasOwn(this.attrs, name);
  }

  getAttributeNames() {
    return Object.keys(this.attrs);
  }

  querySelectorAll(selector) {
    const all = [];
    const walk = (node) => {
      for (const child of node.children) {
        all.push(child);
        walk(child);
      }
    };
    walk(this);
    if (selector === '*') return all;
    const parts = selector.split(',').map((part) => part.trim().toLowerCase());
    return all.filter((element) =>
      parts.some((part) => {
        const attrMatch = /^\[([a-z0-9-]+)\]$/.exec(part);
        if (attrMatch) return element.getAttribute(attrMatch[1]) !== null;
        return element.tagName.toLowerCase() === part;
      })
    );
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  cloneNode(deep) {
    const copy = new FakeElement(this.tagName, { ...this.attrs }, []);
    if (deep) {
      for (const child of this.children) copy.appendChild(child.cloneNode(true));
    }
    return copy;
  }
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function serializeFake(node) {
  const attrs = Object.entries(node.attrs)
    .map(([name, value]) => ` ${name}="${escapeXml(value)}"`)
    .join('');
  if (node.children.length === 0) return `<${node.tagName}${attrs}/>`;
  return `<${node.tagName}${attrs}>${node.children.map(serializeFake).join('')}</${node.tagName}>`;
}

function createPreviewTree() {
  const root = new FakeElement(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 -3 31 31',
      width: '96',
      height: '96',
      fill: 'none',
      class: 'kubai-icon kubai-icon-folder',
      role: 'img',
      style: 'color: #f26b3a; --ki-c: initial; --ki-e: initial;',
      'data-n': 'root',
    },
    [
      new FakeElement('title', {}, []),
      new FakeElement('defs', {}, [
        new FakeElement(
          'linearGradient',
          { id: 'lo-ki-folder', x1: '0', y1: '0', x2: '0', y2: '1' },
          [
            new FakeElement('stop', {
              offset: '0',
              style: 'stop-color:color-mix(in srgb,var(--ki-c,currentColor) 62.9%,#fff)',
            }),
          ]
        ),
        new FakeElement('filter', { id: 'sh-ki-folder' }, [
          new FakeElement('feGaussianBlur', { in: 'SourceAlpha', stdDeviation: '2' }),
          new FakeElement('feFlood', {
            'flood-opacity': '0.21',
            style: 'flood-color:color-mix(in srgb,var(--ki-c,currentColor) 67.8%,#fff)',
          }),
        ]),
      ]),
      new FakeElement('path', {
        'data-n': 'back',
        class: 'shape',
        fill: 'currentColor',
        d: 'M4 2h23v21H4z',
      }),
      new FakeElement('path', {
        'data-n': 'frontO',
        fill: 'url(#lo-ki-folder)',
        stroke: 'var(--ki-e, var(--ki-c, currentColor))',
        d: 'M4 5h23v18H4z',
      }),
    ]
  );
  const styleMap = new Map();
  for (const element of [root, ...root.querySelectorAll('*')]) {
    styleMap.set(element, {
      color: 'rgb(242, 107, 58)',
      getPropertyValue(name) {
        if (name === 'color') return 'rgb(242, 107, 58)';
        if (name === '--ki-c' || name === '--ki-e') return 'initial';
        return '';
      },
    });
  }
  return { root, styleMap };
}

test('独立静态 SVG：解析 CSS 颜色/变量并保留 defs 渐变阴影', () => {
  const { root, styleMap } = createPreviewTree();
  const output = serializeStandaloneSvg(root, {
    size: 96,
    getComputedStyle: (element) => styleMap.get(element),
    serialize: serializeFake,
  });

  assert.ok(output.startsWith('<svg'));
  assert.ok(output.includes('xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(output.includes('width="96"'));
  assert.ok(output.includes('height="96"'));
  assert.ok(output.includes('viewBox="0 -3 31 31"'));
  assert.ok(output.includes('overflow="visible"'));

  assert.ok(output.includes('<defs>'));
  assert.ok(output.includes('<linearGradient id="lo-ki-folder"'));
  assert.ok(output.includes('<filter id="sh-ki-folder"'));
  assert.ok(output.includes('stdDeviation="2"'));
  assert.ok(output.includes('stop-color: #f7a283'));
  assert.ok(output.includes('flood-color:'));
  assert.ok(output.includes('flood-opacity="0.21"'));
  assert.ok(output.includes('fill="url(#lo-ki-folder)"'));
  assert.ok(output.includes('fill="#f26b3a"'));
  assert.ok(output.includes('stroke="#f26b3a"'));
  assert.ok(output.includes('<title'));
  assert.ok(output.includes('style="color: #f26b3a"'));

  assert.equal(output.includes('var('), false);
  assert.equal(output.includes('color-mix('), false);
  assert.equal(output.includes('currentColor'), false);
  assert.equal(output.includes('class='), false);
  assert.equal(output.includes('data-n='), false);
});

test('独立静态 SVG：无计算样式时可用 vars/color 解析，非法输入抛错', () => {
  const root = new FakeElement(
    'svg',
    { viewBox: '0 0 24 24', width: '48', height: '48', fill: 'none' },
    [
      new FakeElement('path', {
        d: 'M0 0h24',
        fill: 'var(--accent, #ffffff)',
        stroke: 'color-mix(in srgb, var(--accent, #ffffff) 50%, #000000)',
      }),
    ]
  );
  const output = serializeStandaloneSvg(root, {
    size: 48,
    vars: { '--accent': '#ffffff' },
    getComputedStyle: null,
    serialize: serializeFake,
  });
  assert.ok(output.includes('fill="#ffffff"'));
  assert.ok(output.includes('stroke="#808080"'));
  assert.ok(output.includes('width="48"'));
  assert.equal(output.includes('var('), false);

  assert.throws(() => serializeStandaloneSvg(null), /未找到可导出的图标预览/);
  assert.throws(
    () =>
      serializeStandaloneSvg(new FakeElement('svg', { viewBox: '0 0 24 24' }, []), {
        serialize: serializeFake,
      }),
    /图标内容为空/
  );
});

test('预览校验：拒绝占位符、旧图标、风格/尺寸不匹配与空内容', () => {
  const validSvg = () =>
    new FakeElement(
      'svg',
      {
        class: 'kubai-icon kubai-icon-folder',
        width: '96',
        height: '96',
      },
      [new FakeElement('path', { d: 'M0 0' })]
    );
  const containerWith = (svg, textContent = '') => ({
    textContent,
    querySelector(selector) {
      return selector === 'svg' ? svg : null;
    },
  });
  const config = { name: 'folder', styleType: 'layered', size: 96, color: 'currentColor', trigger: 'hover' };

  const svg = validSvg();
  assert.equal(getPreviewSvg({ current: containerWith(svg) }, config), svg);
  assert.equal(getPreviewSvg(containerWith(svg), config), svg);

  assert.throws(
    () => getPreviewSvg({ current: containerWith(null, '…') }, config),
    /尚未加载完成/
  );
  assert.throws(
    () => getPreviewSvg({ current: containerWith(null, '↻') }, config),
    /加载失败/
  );
  assert.throws(() => getPreviewSvg({ current: null }, config), /预览尚未就绪/);

  const staleName = new FakeElement(
    'svg',
    { class: 'kubai-icon kubai-icon-mail', width: '96', height: '96' },
    [new FakeElement('path', { d: 'M0 0' })]
  );
  assert.throws(
    () => getPreviewSvg({ current: containerWith(staleName) }, config),
    /仍在更新/
  );

  const wrongStyle = new FakeElement(
    'svg',
    { class: 'kubai-icon kubai-icon-folder kubai-duotone', width: '96', height: '96' },
    [new FakeElement('path', { d: 'M0 0' })]
  );
  assert.throws(
    () => getPreviewSvg({ current: containerWith(wrongStyle) }, config),
    /风格尚未更新/
  );

  const wrongSize = new FakeElement(
    'svg',
    { class: 'kubai-icon kubai-icon-folder', width: '48', height: '48' },
    [new FakeElement('path', { d: 'M0 0' })]
  );
  assert.throws(
    () => getPreviewSvg({ current: containerWith(wrongSize) }, config),
    /尺寸尚未更新/
  );

  const emptySvg = new FakeElement('svg', {
    class: 'kubai-icon kubai-icon-folder',
    width: '96',
    height: '96',
  });
  assert.throws(
    () => getPreviewSvg({ current: containerWith(emptySvg) }, config),
    /内容尚未就绪/
  );

  const lineSvg = new FakeElement(
    'svg',
    { class: 'kubai-icon kubai-icon-folder kubai-line', width: '96', height: '96' },
    [new FakeElement('path', { d: 'M0 0' })]
  );
  assert.equal(
    getPreviewSvg(
      { current: containerWith(lineSvg) },
      { ...config, styleType: 'line', strokeWidth: 2, variant: 'outline' }
    ),
    lineSvg
  );
});

/* ------------------------------------------------------------------ */
/* 动画中途导出的静止姿态还原                                          */
/* ------------------------------------------------------------------ */

test('动画中途导出 SVG：分层图标按静止快照还原几何与透明度', () => {
  const { root, styleMap } = createPreviewTree();
  assert.equal(capturePreviewRestSnapshot(root), true);

  const back = root.querySelectorAll('path').find((el) => el.getAttribute('data-n') === 'back');
  const frontO = root.querySelectorAll('path').find((el) => el.getAttribute('data-n') === 'frontO');
  assert.ok(back && frontO);

  // 模拟官方运行时动画中途写入的插值路径、位移与透明度
  back.setAttribute('d', 'M9 9h2v2H9z');
  back.setAttribute('opacity', '0');
  back.setAttribute('transform', 'translate(3 4)');
  frontO.setAttribute('opacity', '0.2');

  const output = serializeStandaloneSvg(root, {
    size: 96,
    getComputedStyle: (element) => styleMap.get(element),
    serialize: serializeFake,
  });
  assert.ok(output.includes('d="M4 2h23v21H4z"'));
  assert.equal(output.includes('M9 9h2v2H9z'), false);
  assert.equal(output.includes('translate(3 4)'), false);
  assert.equal(output.includes('opacity="0"'), false);
  assert.equal(output.includes('opacity="0.2"'), false);
  assert.ok(output.includes('fill="#f26b3a"'));
  assert.ok(output.includes('stroke="#f26b3a"'));
});

function createLinePreviewTree() {
  const root = new FakeElement(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      width: '96',
      height: '96',
      fill: 'none',
      class: 'kubai-icon kubai-icon-folder kubai-line',
      style: 'color: #f26b3a',
    },
    [
      new FakeElement('g', { 'data-l': 'all' }, [
        new FakeElement('g', { 'data-l': 'folder' }, [
          new FakeElement('path', {
            d: 'M2 2h20',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2',
            'stroke-linecap': 'round',
            pathLength: '1',
          }),
        ]),
        new FakeElement('g', { 'data-l': 'ghost', opacity: '0' }, [
          new FakeElement('path', { d: 'M4 4h16', fill: 'none', stroke: 'currentColor' }),
        ]),
      ]),
    ]
  );
  const styleMap = new Map();
  for (const element of [root, ...root.querySelectorAll('*')]) {
    styleMap.set(element, {
      color: 'rgb(242, 107, 58)',
      getPropertyValue(name) {
        if (name === 'color') return 'rgb(242, 107, 58)';
        return '';
      },
    });
  }
  return { root, styleMap };
}

function injectLineAnimation(root) {
  const groups = root.querySelectorAll('[data-l]');
  const allGroup = groups.find((el) => el.getAttribute('data-l') === 'all');
  const folderGroup = groups.find((el) => el.getAttribute('data-l') === 'folder');
  const ghostGroup = groups.find((el) => el.getAttribute('data-l') === 'ghost');
  allGroup.setAttribute('transform', 'translate(2 2) rotate(15) scale(1.2 1.2) translate(-12 -12)');
  folderGroup.setAttribute('transform', 'translate(0 0) rotate(0) scale(1 1) translate(-12 -12)');
  folderGroup.setAttribute('stroke-dasharray', '0.2 2');
  folderGroup.setAttribute('stroke-opacity', '0');
  folderGroup.setAttribute('clip-path', 'url(#kl-clip-abc123)');
  ghostGroup.setAttribute('opacity', '0.4');
  const defs = new FakeElement('defs', {}, [
    new FakeElement('clipPath', { id: 'kl-clip-abc123', clipPathUnits: 'userSpaceOnUse' }, [
      new FakeElement('rect', { x: '-6', y: '-6', width: '0', height: '0', fill: '#fff' }),
    ]),
  ]);
  root.appendChild(defs);
  return { allGroup, folderGroup, ghostGroup, defs };
}

test('动画中途导出 SVG：无快照时清理线条动画临时属性与注入 clipPath', () => {
  const { root, styleMap } = createLinePreviewTree();
  injectLineAnimation(root);
  assert.equal(isPreviewAnimating(root), true);
  assert.equal(capturePreviewRestSnapshot(root), false);

  const output = serializeStandaloneSvg(root, {
    size: 96,
    getComputedStyle: (element) => styleMap.get(element),
    serialize: serializeFake,
  });
  assert.ok(output.startsWith('<svg'));
  assert.ok(output.includes('stroke="#f26b3a"'));
  assert.ok(output.includes('d="M2 2h20"'));
  assert.equal(output.includes('kl-clip'), false);
  assert.equal(output.includes('clip-path'), false);
  assert.equal(output.includes('stroke-dasharray'), false);
  assert.equal(output.includes('stroke-opacity'), false);
  assert.equal(output.includes('rotate(15)'), false);
  assert.equal(output.includes('opacity="0.4"'), false);
});

test('动画中途导出 SVG：线条图标用静止快照还原并移除运行时注入节点', () => {
  const { root, styleMap } = createLinePreviewTree();
  assert.equal(isPreviewAnimating(root), false);
  assert.equal(capturePreviewRestSnapshot(root), true);

  const { folderGroup, ghostGroup } = injectLineAnimation(root);
  assert.equal(isPreviewAnimating(root), true);
  // 动画中途再次捕获不应覆盖已有静止快照
  assert.equal(capturePreviewRestSnapshot(root), false);

  const output = serializeStandaloneSvg(root, {
    size: 96,
    getComputedStyle: (element) => styleMap.get(element),
    serialize: serializeFake,
  });
  assert.ok(output.includes('stroke="#f26b3a"'));
  assert.ok(output.includes('d="M2 2h20"'));
  assert.ok(output.includes('opacity="0"'));
  assert.equal(output.includes('opacity="0.4"'), false);
  assert.equal(output.includes('kl-clip'), false);
  assert.equal(output.includes('clip-path'), false);
  assert.equal(output.includes('stroke-dasharray'), false);
  assert.equal(output.includes('stroke-opacity'), false);
  assert.equal(output.includes('rotate(15)'), false);
  assert.equal(output.includes('rotate(0)'), false);
  // 只读导出不应改动页面上的实时 DOM
  assert.equal(folderGroup.getAttribute('stroke-dasharray'), '0.2 2');
  assert.equal(ghostGroup.getAttribute('opacity'), '0.4');
});

test('静止快照监听：新 SVG 与 innerHTML 重写会记录快照，运行时注入不覆盖', () => {
  const previousObserver = globalThis.MutationObserver;
  class FakeMutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      FakeMutationObserver.last = this;
    }
    observe(target, options) {
      this.target = target;
      this.options = options;
    }
    disconnect() {
      this.disconnected = true;
    }
    emit(mutations) {
      this.callback(mutations);
    }
  }
  globalThis.MutationObserver = FakeMutationObserver;
  try {
    let currentSvg = null;
    const container = {
      querySelector(selector) {
        return selector === 'svg' ? currentSvg : null;
      },
    };
    const stop = watchPreviewRestState({ current: container });
    const observer = FakeMutationObserver.last;
    assert.ok(observer);
    assert.equal(observer.options.childList, true);
    assert.equal(observer.options.subtree, true);

    const first = createLinePreviewTree();
    currentSvg = first.root;
    observer.emit([{ type: 'childList', target: container, addedNodes: [first.root], removedNodes: [] }]);
    injectLineAnimation(first.root);
    const injectedDefs = first.root.children.find((child) => child.tagName === 'defs');
    observer.emit([
      { type: 'childList', target: first.root, addedNodes: [injectedDefs], removedNodes: [] },
    ]);
    const firstOutput = serializeStandaloneSvg(first.root, {
      size: 96,
      getComputedStyle: (element) => first.styleMap.get(element),
      serialize: serializeFake,
    });
    assert.ok(firstOutput.includes('opacity="0"'));
    assert.equal(firstOutput.includes('kl-clip'), false);
    assert.equal(firstOutput.includes('rotate(15)'), false);

    // 同一 svg 根节点被 React 重写 innerHTML：应重新捕获新子节点的静止快照
    const next = createLinePreviewTree();
    currentSvg = next.root;
    observer.emit([{ type: 'childList', target: container, addedNodes: [next.root], removedNodes: [] }]);
    const removed = [...next.root.children];
    for (const child of removed) next.root.removeChild(child);
    const fresh = createLinePreviewTree();
    const added = [...fresh.root.children];
    for (const child of added) next.root.appendChild(child);
    observer.emit([
      { type: 'childList', target: next.root, addedNodes: added, removedNodes: removed },
    ]);
    const freshGroup = fresh.root.querySelectorAll('[data-l]').find((el) => el.getAttribute('data-l') === 'folder');
    freshGroup.setAttribute('stroke-dasharray', '0.1 2');
    freshGroup.setAttribute('transform', 'translate(3 3) rotate(30) scale(0.8 0.8) translate(-12 -12)');
    const nextOutput = serializeStandaloneSvg(next.root, {
      size: 96,
      getComputedStyle: (element) => fresh.styleMap.get(element),
      serialize: serializeFake,
    });
    assert.ok(nextOutput.includes('d="M2 2h20"'));
    assert.equal(nextOutput.includes('stroke-dasharray'), false);
    assert.equal(nextOutput.includes('rotate(30)'), false);

    stop();
    assert.equal(observer.disconnected, true);
  } finally {
    globalThis.MutationObserver = previousObserver;
  }
});

/* ------------------------------------------------------------------ */
/* 透明 PNG 与下载                                                     */
/* ------------------------------------------------------------------ */

function createFakeCanvas(blobFactory) {
  const calls = { cleared: [], drawn: [], contexts: [] };
  const canvas = {
    width: 0,
    height: 0,
    getContext(type) {
      calls.contexts.push(type);
      if (type !== '2d') return null;
      return {
        clearRect: (...args) => calls.cleared.push(args),
        drawImage: (...args) => calls.drawn.push(args),
      };
    },
    toBlob(callback, type) {
      callback(
        blobFactory
          ? blobFactory(type)
          : new Blob([new Uint8Array([137, 80, 78, 71])], { type })
      );
    },
  };
  return { canvas, calls };
}

const SVG_MARKUP =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><path d="M0 0h24"/></svg>';

class FakeImage {
  constructor() {
    this.naturalWidth = 0;
    this.onload = null;
    this.onerror = null;
  }

  set src(value) {
    this._src = value;
    queueMicrotask(() => {
      this.naturalWidth = 96;
      this.onload?.();
    });
  }

  get src() {
    return this._src;
  }
}

class FailingImage {
  set src(value) {
    this._src = value;
    queueMicrotask(() => this.onerror?.());
  }
}

class PendingImage {
  set src(value) {
    this._src = value;
  }
}

test('透明 PNG：等待新图加载后以透明画布绘制并导出 image/png', async () => {
  const { canvas, calls } = createFakeCanvas();
  const fakeDoc = { createElement: (tag) => (tag === 'canvas' ? canvas : {}) };
  const blob = await svgToPngBlob(SVG_MARKUP, {
    size: 96,
    document: fakeDoc,
    Image: FakeImage,
  });

  assert.equal(blob.type, 'image/png');
  assert.ok(blob.size > 0);
  assert.equal(canvas.width, 96);
  assert.equal(canvas.height, 96);
  assert.deepEqual(calls.cleared, [[0, 0, 96, 96]]);
  assert.equal(calls.drawn.length, 1);
  assert.equal(calls.drawn[0][1], 0);
  assert.equal(calls.drawn[0][2], 0);
  assert.equal(calls.drawn[0][3], 96);
  assert.equal(calls.drawn[0][4], 96);
  assert.ok(calls.drawn[0][0].src.startsWith('data:image/svg+xml;charset=utf-8,'));
  assert.equal(decodeURIComponent(calls.drawn[0][0].src.split(',')[1]), SVG_MARKUP);

  const hi = createFakeCanvas();
  await svgToPngBlob(SVG_MARKUP, {
    size: 48,
    pixelRatio: 2,
    document: { createElement: () => hi.canvas },
    Image: FakeImage,
  });
  assert.equal(hi.canvas.width, 96);
  assert.equal(hi.canvas.height, 96);
});

test('透明 PNG：拒绝空内容、未解析变量、加载失败、超时与空 Blob', async () => {
  await assert.rejects(() => svgToPngBlob(''), /内容为空/);
  await assert.rejects(
    () => svgToPngBlob('<svg><path fill="var(--x)"/></svg>'),
    /未解析的颜色变量/
  );
  await assert.rejects(() => svgToPngBlob(SVG_MARKUP), /不支持 PNG 导出/);

  const { canvas } = createFakeCanvas();
  const fakeDoc = { createElement: () => canvas };
  await assert.rejects(
    () => svgToPngBlob(SVG_MARKUP, { document: fakeDoc, Image: FailingImage }),
    /渲染失败/
  );
  await assert.rejects(
    () =>
      svgToPngBlob(SVG_MARKUP, {
        document: fakeDoc,
        Image: PendingImage,
        timeoutMs: 5,
      }),
    /渲染超时/
  );

  const nullBlob = createFakeCanvas(() => null);
  await assert.rejects(
    () =>
      svgToPngBlob(SVG_MARKUP, {
        document: { createElement: () => nullBlob.canvas },
        Image: FakeImage,
      }),
    /PNG 生成失败/
  );
});

test('下载触发：隐藏 anchor 使用 Blob URL，失败时释放并抛出可读错误', () => {
  const events = { clicked: [], removed: false, revoked: [], scheduled: null };
  const anchor = {
    href: '',
    download: '',
    rel: '',
    style: {},
    click() {
      events.clicked.push(this.download);
    },
    remove() {
      events.removed = true;
    },
  };
  const fakeDoc = {
    body: {
      appendChild() {},
    },
    createElement(tag) {
      return tag === 'a' ? anchor : null;
    },
  };
  const fakeURL = {
    createObjectURL(blob) {
      assert.ok(blob instanceof Blob);
      return 'blob:kubai';
    },
    revokeObjectURL(url) {
      events.revoked.push(url);
    },
  };

  triggerDownload('kubai-folder-layered.svg', new Blob(['<svg/>']), {
    document: fakeDoc,
    URL: fakeURL,
    setTimeout: (callback) => {
      events.scheduled = callback;
    },
  });

  assert.equal(anchor.href, 'blob:kubai');
  assert.equal(anchor.download, 'kubai-folder-layered.svg');
  assert.equal(anchor.rel, 'noopener');
  assert.deepEqual(events.clicked, ['kubai-folder-layered.svg']);
  assert.equal(events.removed, true);
  assert.deepEqual(events.revoked, []);
  assert.equal(typeof events.scheduled, 'function');
  events.scheduled();
  assert.deepEqual(events.revoked, ['blob:kubai']);

  assert.throws(() => triggerDownload('', new Blob(['x']), { document: fakeDoc, URL: fakeURL }), /文件名无效/);
  assert.throws(() => triggerDownload('a.svg', null, { document: fakeDoc, URL: fakeURL }), /没有可下载/);
  assert.throws(() => triggerDownload('a.svg', new Blob(['x']), {}), /不支持文件下载/);

  const failingAnchor = {
    href: '',
    download: '',
    rel: '',
    style: {},
    click() {
      throw new Error('blocked');
    },
    remove() {},
  };
  const revoked = [];
  assert.throws(
    () =>
      triggerDownload('a.svg', new Blob(['x']), {
        document: { body: { appendChild() {} }, createElement: () => failingAnchor },
        URL: {
          createObjectURL: () => 'blob:fail',
          revokeObjectURL: (url) => revoked.push(url),
        },
        setTimeout: () => {},
      }),
    /下载失败/
  );
  assert.deepEqual(revoked, ['blob:fail']);
});

/* ------------------------------------------------------------------ */
/* 导出面板契约与令牌                                                  */
/* ------------------------------------------------------------------ */

test('KubaiExport 面板契约：JellyRadio、失败重试、令牌与禁止项', () => {
  const source = readSource('src/playground/sections/KubaiExport.jsx');
  assert.ok(source.includes('export default function KubaiExport({ config, previewRef })'));
  assert.ok(source.includes('JellyRadio'));
  assert.ok(source.includes('StudioButton'));
  assert.ok(source.includes('dsFeedbackToast'));
  assert.ok(source.includes('previewRef'));
  assert.ok(source.includes('getPreviewSvg'));
  assert.ok(source.includes('serializeStandaloneSvg'));
  assert.ok(source.includes('watchPreviewRestState'));
  assert.ok(source.includes('useLayoutEffect(() => watchPreviewRestState(previewRef), [previewRef])'));
  assert.ok(source.includes('svgToPngBlob'));
  assert.ok(source.includes('triggerDownload'));
  assert.ok(source.includes('buildOfficialJsx'));
  assert.ok(source.includes('buildTimYuJsx'));
  assert.ok(source.includes('buildExportJson'));
  assert.ok(source.includes('role="alert"'));
  assert.ok(source.includes('aria-expanded={codeOpen}'));
  assert.ok(source.includes('aria-controls={panelId}'));
  assert.ok(source.includes('ariaControls: codePanelId'));
  assert.ok(source.includes('aria-busy'));
  assert.ok(source.includes('motion-reduce:transition-none'));
  assert.ok(source.includes('motion-safe:animate-spin'));
  assert.ok(source.includes('handleRetry'));
  assert.ok(source.includes('参数已变更'));
  assert.ok(source.includes('--ds-'));
  assert.equal(source.includes('execCommand'), false);
  assert.equal(source.includes('requestFullscreen'), false);
  assert.equal(source.includes('document.execCommand'), false);
  assert.deepEqual(
    scanConsumerStyles([
      { file: 'src/playground/sections/KubaiExport.jsx', content: source },
    ]),
    []
  );
});

test('KubaiExport 窄侧栏排版：按钮分组整齐、标题不被挤压、代码折行且无横向滚动', () => {
  const source = readSource('src/playground/sections/KubaiExport.jsx');

  // 代码块保留缩进并自动折行，禁止横向滚动，同时保留完整文本复制能力。
  assert.ok(source.includes("whiteSpace: 'pre-wrap'"));
  assert.ok(source.includes("overflowWrap: 'anywhere'"));
  assert.ok(source.includes("wordBreak: 'break-word'"));
  assert.ok(source.includes('overflow-x-hidden'));
  assert.ok(source.includes('overflow-y-auto'));
  assert.ok(source.includes('whitespace-pre-wrap'));
  assert.ok(source.includes("overflowWrap: 'inherit'"));
  assert.ok(source.includes('tabSize: 2'));
  assert.equal(source.includes('ds-code-scroll overflow-auto'), false);
  assert.ok(source.includes('copyText(item.text)'));
  assert.ok(source.includes('range.selectNodeContents(node)'));

  // 长图标名不再挤压「代码预览」标题：标题按钮不收缩，名称单行省略并带完整 title。
  assert.ok(source.includes('inline-flex shrink-0 items-center'));
  assert.ok(source.includes('min-w-0 flex-1 truncate text-right'));
  assert.ok(source.includes('title={`${normalized.name} · ${normalized.styleType}`}'));
  assert.equal(source.includes('break-all'), false);

  // 复制按钮与下载按钮各自成组、等宽网格排列，JSON 占满整行避免首行孤立。
  assert.equal((source.match(/role="group"/g) ?? []).length, 2);
  assert.ok(source.includes('aria-label="复制导出代码"'));
  assert.ok(source.includes('aria-label="下载导出文件"'));
  assert.equal((source.match(/grid min-w-0 grid-cols-2/g) ?? []).length, 2);
  assert.ok(source.includes("item.id === 'json' ? 'col-span-2' : ''"));
  assert.ok(source.includes('w-full min-w-0 px-[var(--ds-space-2)]'));
  assert.ok(source.includes('下载 SVG'));
  assert.ok(source.includes('下载 PNG'));

  // 静止快照监听只在布局阶段挂载一次并随卸载清理，不引入轮询或逐帧回调。
  assert.equal((source.match(/watchPreviewRestState\(/g) ?? []).length, 1);
  assert.ok(source.includes('useLayoutEffect(() => watchPreviewRestState(previewRef), [previewRef])'));
  assert.equal(source.includes('setInterval'), false);
  assert.equal(source.includes('requestAnimationFrame'), false);
  assert.equal(source.includes('MutationObserver'), false);

  assert.doesNotThrow(() => {
    transformSync(source, { loader: 'jsx', jsx: 'automatic', format: 'esm', target: 'es2020' });
  });
});
