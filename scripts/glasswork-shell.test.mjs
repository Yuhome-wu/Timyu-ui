#!/usr/bin/env node
/**
 * Glasswork 站内精简外壳、同源 iframe 地址解析、glasswork:flush 同步、Esc 退出全屏与样式守卫聚焦测试。
 *
 * 运行：node --test scripts/glasswork-shell.test.mjs
 * 使用内置 node:test / node:assert 与内存级 esbuild 转换，不启动服务或浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build as esbuild } from 'esbuild';
import { scanConsumerStyles, stripJsComments } from './verify-tokens.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const readSource = (relative) => fs.readFileSync(path.join(ROOT, relative), 'utf8');

async function loadGlassworkModule() {
  const entryPath = path.join(ROOT, 'src', 'playground', 'sections', 'GlassworkStudioSection.jsx');
  const result = await esbuild({
    entryPoints: [entryPath],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    jsx: 'automatic',
    plugins: [
      {
        name: 'glasswork-test-stubs',
        setup(build) {
          build.onResolve({ filter: /^(react|react\/jsx-runtime|lucide-react)$/ }, (args) => ({
            path: import.meta.resolve(args.path),
            external: true,
          }));

          build.onResolve({ filter: /\.css$/ }, (args) => ({
            path: args.path,
            namespace: 'stub-css',
          }));
          build.onLoad({ filter: /.*/, namespace: 'stub-css' }, () => ({
            contents: 'export default {};',
            loader: 'js',
          }));

          build.onResolve({ filter: /usePrefersReducedMotion\.js$/ }, (args) => ({
            path: args.path,
            namespace: 'stub-reduced-motion',
          }));
          build.onLoad({ filter: /.*/, namespace: 'stub-reduced-motion' }, () => ({
            contents: 'export default function usePrefersReducedMotion() { return false; }',
            loader: 'js',
          }));

          build.onResolve({ filter: /design-system\/primitives\/index\.js$/ }, (args) => ({
            path: args.path,
            namespace: 'stub-primitives',
          }));
          build.onLoad({ filter: /.*/, namespace: 'stub-primitives' }, () => ({
            contents: `
              import { cloneElement, isValidElement } from 'react';
              export function Button({ asChild, children, className, style, ...rest }) {
                if (asChild && isValidElement(children)) {
                  return cloneElement(children, {
                    ...rest,
                    className: [className, children.props.className].filter(Boolean).join(' '),
                    style: { ...style, ...children.props.style },
                  });
                }
                return <button type="button" className={className} style={style} {...rest}>{children}</button>;
              }
            `,
            loader: 'jsx',
          }));

          build.onResolve({ filter: /design-system\/patterns\/index\.js$/ }, (args) => ({
            path: args.path,
            namespace: 'stub-patterns',
          }));
          build.onLoad({ filter: /.*/, namespace: 'stub-patterns' }, () => ({
            contents: 'export const dsFeedbackToast = { success() {}, warning() {}, info() {} };',
            loader: 'js',
          }));

          build.onResolve({ filter: /StudioFrame\.jsx$/ }, (args) => ({
            path: args.path,
            namespace: 'stub-studio-frame',
          }));
          build.onLoad({ filter: /.*/, namespace: 'stub-studio-frame' }, () => ({
            contents: `
              import { useRef, useState } from 'react';
              export const STUDIO_FOCUS_CLASS = 'studio-focus-stub';
              export async function copyText() { return true; }
              export function useStudioFullscreen() {
                const frameRef = useRef(null);
                const [isFullscreen, setIsFullscreen] = useState(false);
                return { frameRef, isFullscreen, toggleFullscreen: () => setIsFullscreen((v) => !v) };
              }
              export function StudioHeading({ title, english }) {
                return <header><h1>{title}</h1><p>{english}</p></header>;
              }
              export function StudioFrame({ isFullscreen, label, children }) {
                return <div data-studio-fullscreen={isFullscreen ? '' : undefined} aria-label={isFullscreen ? label : undefined}>{children}</div>;
              }
              export function StudioCard({ className = '', children }) {
                return <div className={className}>{children}</div>;
              }
              export function StudioToolbar({ title, actions }) {
                return <div data-toolbar="true"><p>{title}</p><div>{actions}</div></div>;
              }
              export function StudioButton({ icon: Icon, pressed, children, ...rest }) {
                return <button type="button" aria-pressed={pressed} {...rest}>{Icon ? <Icon /> : null}{children}</button>;
              }
            `,
            loader: 'jsx',
          }));
        },
      },
    ],
  });

  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

const mod = await loadGlassworkModule();

test('resolveGlassworkUrl 兼容根路径、GitHub Pages /Timyu-ui/ 与 /playground（含尾斜杠与 query）', () => {
  const { resolveGlassworkUrl } = mod;

  assert.equal(
    resolveGlassworkUrl('http://127.0.0.1:5173/#glasswork'),
    'http://127.0.0.1:5173/glasswork/index.html'
  );
  assert.equal(
    resolveGlassworkUrl('http://127.0.0.1:5173/playground#glasswork'),
    'http://127.0.0.1:5173/glasswork/index.html'
  );
  assert.equal(
    resolveGlassworkUrl('http://127.0.0.1:5173/playground/#glasswork'),
    'http://127.0.0.1:5173/glasswork/index.html'
  );
  assert.equal(
    resolveGlassworkUrl('https://yuhome-wu.github.io/Timyu-ui/#glasswork'),
    'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html'
  );
  assert.equal(
    resolveGlassworkUrl('https://yuhome-wu.github.io/Timyu-ui/index.html#glasswork'),
    'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html'
  );
  assert.equal(
    resolveGlassworkUrl('https://yuhome-wu.github.io/Timyu-ui/playground#glasswork'),
    'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html'
  );
  assert.equal(
    resolveGlassworkUrl('https://yuhome-wu.github.io/Timyu-ui/playground/#glasswork'),
    'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html'
  );
  assert.equal(
    resolveGlassworkUrl(
      'https://yuhome-wu.github.io/Timyu-ui/?preset=frosted&theme=dark&_gw_retry=2#glasswork'
    ),
    'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html?preset=frosted&theme=dark'
  );
  assert.equal(
    resolveGlassworkUrl('https://yuhome-wu.github.io/Timyu-ui/#glasswork', '?wallpaper=aurora&paused=0'),
    'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html?wallpaper=aurora&paused=0'
  );
});

test('buildGlassworkRetryUrl 与 stripInternalRetryParam 保留原版 query 参数', () => {
  const { buildGlassworkRetryUrl, stripInternalRetryParam } = mod;
  const base = 'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html?preset=vivid&theme=dark';

  assert.equal(buildGlassworkRetryUrl(base, 0), base);
  const retried1 = buildGlassworkRetryUrl(base, 1);
  assert.equal(
    retried1,
    'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html?preset=vivid&theme=dark&_gw_retry=1'
  );
  const retried2 = buildGlassworkRetryUrl(retried1, 2);
  assert.equal(
    retried2,
    'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html?preset=vivid&theme=dark&_gw_retry=2'
  );
  assert.equal(stripInternalRetryParam(retried2), base);
});

test('readIframeGlassworkUrl 读取前同步派发 glasswork:flush，切主题后立即可拿到最新 URL', () => {
  const { readIframeGlassworkUrl, GLASSWORK_FLUSH_EVENT } = mod;
  const fallback = 'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html';

  const flushedEvents = [];
  const childWin = {
    Event,
    location: {
      href: 'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html?_gw_retry=1',
    },
    dispatchEvent(event) {
      flushedEvents.push(event.type);
      if (event.type === GLASSWORK_FLUSH_EVENT) {
        this.location.href =
          'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html?theme=dark&_gw_retry=1';
      }
      return true;
    },
  };

  assert.equal(
    readIframeGlassworkUrl({ contentWindow: childWin }, fallback),
    'https://yuhome-wu.github.io/Timyu-ui/glasswork/index.html?theme=dark'
  );
  assert.deepEqual(flushedEvents, ['glasswork:flush']);

  let unexpectedDispatch = 0;
  for (const href of [
    'about:blank',
    'https://evil.example/glasswork/index.html?theme=dark',
    'https://yuhome-wu.github.io/Timyu-ui/index.html',
  ]) {
    assert.equal(
      readIframeGlassworkUrl(
        {
          contentWindow: {
            location: { href },
            dispatchEvent() {
              unexpectedDispatch += 1;
            },
          },
        },
        fallback
      ),
      fallback
    );
  }
  assert.equal(unexpectedDispatch, 0);

  const crossOriginIframe = {
    contentWindow: {
      get location() {
        throw new Error('SecurityError');
      },
    },
  };
  assert.equal(readIframeGlassworkUrl(crossOriginIframe, fallback), fallback);
  assert.equal(readIframeGlassworkUrl(null, fallback), fallback);
});

test('inspectIframeGlassworkDocument 识别有效 Glasswork 页面、SPA 回退与错误页', () => {
  const { inspectIframeGlassworkDocument } = mod;

  assert.deepEqual(
    inspectIframeGlassworkDocument({
      contentDocument: {
        body: {},
        querySelector: (selector) => (selector === '.stage' || selector === '.surfaces' ? {} : null),
      },
    }),
    { ok: true }
  );

  assert.deepEqual(
    inspectIframeGlassworkDocument({
      contentDocument: {
        body: {},
        querySelector: (selector) => (selector === '#root' ? {} : null),
      },
    }),
    { ok: false, reason: 'unexpected-document' }
  );

  assert.deepEqual(
    inspectIframeGlassworkDocument({
      get contentDocument() {
        throw new Error('SecurityError');
      },
    }),
    { ok: false, reason: 'inaccessible' }
  );

  assert.deepEqual(inspectIframeGlassworkDocument({ contentDocument: { body: null } }), {
    ok: false,
    reason: 'empty',
  });
});

test('attachIframeEscapeListener 支持同源 iframe 内按 Esc 退出全屏，不抢占内层 dialog，离开时清理监听', () => {
  const { attachIframeEscapeListener, shouldExitFullscreenOnIframeKeydown } = mod;

  let hasOpenDialog = false;
  let capturedHandler = null;
  let removed = false;
  let exited = 0;

  const mockIframe = {
    contentDocument: {
      querySelector: (selector) =>
        hasOpenDialog && selector.includes('dialog[open]') ? { open: true } : null,
    },
    contentWindow: {
      addEventListener(type, handler, capture) {
        assert.equal(type, 'keydown');
        assert.equal(capture, true);
        capturedHandler = handler;
      },
      removeEventListener(type, handler, capture) {
        if (type === 'keydown' && handler === capturedHandler && capture === true) {
          removed = true;
        }
      },
    },
  };

  const detach = attachIframeEscapeListener(mockIframe, () => {
    exited += 1;
  });
  assert.equal(typeof capturedHandler, 'function');

  assert.equal(shouldExitFullscreenOnIframeKeydown({ key: ' ' }, mockIframe.contentDocument), false);
  capturedHandler({ key: ' ', defaultPrevented: false });
  assert.equal(exited, 0);

  hasOpenDialog = true;
  let prevented = false;
  capturedHandler({
    key: 'Escape',
    defaultPrevented: false,
    preventDefault() {
      prevented = true;
    },
  });
  assert.equal(exited, 0);
  assert.equal(prevented, false);

  hasOpenDialog = false;
  let stopped = false;
  capturedHandler({
    key: 'Escape',
    defaultPrevented: false,
    preventDefault() {
      prevented = true;
    },
    stopPropagation() {
      stopped = true;
    },
  });
  assert.equal(exited, 1);
  assert.equal(prevented, true);
  assert.equal(stopped, true);

  detach();
  assert.equal(removed, true);

  const crossOriginDetach = attachIframeEscapeListener(
    {
      get contentWindow() {
        throw new Error('SecurityError');
      },
    },
    () => {
      exited += 1;
    }
  );
  assert.doesNotThrow(() => crossOriginDetach());
});

test('服务端渲染验证精简外壳：仅标题下保留一次 Glasswork、窄屏短标签与完整 aria-label/title、无重复返回实验室', () => {
  const prevDocument = globalThis.document;
  globalThis.document = {
    baseURI: 'https://yuhome-wu.github.io/Timyu-ui/#glasswork',
  };
  try {
    const html = renderToStaticMarkup(createElement(mod.default));
    assert.match(html, /<h1>液态玻璃<\/h1>/);
    assert.match(html, /<p>Glasswork<\/p>/);
    assert.match(html, /<div data-toolbar="true"><p>材质预览<\/p>/);
    // 可见文案中 Glasswork 仅在主标题副标出现一次，不与工具栏/加载提示重复
    assert.equal((html.match(/Glasswork/g) ?? []).length, 1);
    // 返回实验室由 DocsLayout 提供，外壳内不再重复渲染
    assert.equal(html.includes('返回实验室'), false);

    // 桌面完整文案 + 窄屏短文案（复制链接 / 独立打开 / 全屏）+ 完整 aria-label / title
    assert.match(html, /aria-label="复制当前配置链接"[^>]*title="复制当前配置链接"/);
    assert.match(html, /aria-label="独立打开"[^>]*title="独立打开"/);
    assert.match(html, /aria-label="全屏预览"[^>]*title="全屏预览"/);
    assert.match(html, /复制当前配置链接/);
    assert.match(html, /复制链接/);
    assert.match(html, /独立打开/);
    assert.match(html, /全屏预览/);
    assert.match(html, />全屏</);
    assert.match(
      html,
      /href="https:\/\/yuhome-wu\.github\.io\/Timyu-ui\/glasswork\/index\.html"/
    );
    assert.match(
      html,
      /src="https:\/\/yuhome-wu\.github\.io\/Timyu-ui\/glasswork\/index\.html"/
    );
    assert.match(html, /target="_blank"/);
    assert.match(html, /rel="noopener noreferrer"/);
    assert.equal(html.includes('sandbox='), false, '同源本地 iframe 不得被 sandbox 阻断 location 读取');
  } finally {
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
});

test('UiPlayground 接线与样式守卫契约：--ds-* 令牌、单行窄屏工具栏、同步 flush、不重复内层控制', () => {
  const playground = readSource('src/playground/UiPlayground.jsx');
  assert.ok(playground.includes("import GlassworkStudioSection from './sections/GlassworkStudioSection.jsx';"));
  assert.ok(playground.includes("case 'glasswork':"));
  assert.ok(playground.includes('<GlassworkStudioSection />'));

  const jsx = readSource('src/playground/sections/GlassworkStudioSection.jsx');
  const css = readSource('src/playground/sections/GlassworkStudioSection.css');

  assert.deepEqual(
    scanConsumerStyles([
      { file: 'src/playground/sections/GlassworkStudioSection.jsx', content: jsx },
    ]),
    []
  );

  assert.equal(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\s*\(/i.test(css), false, 'CSS 不得写死色值');
  const cssWithoutHairlines = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@media\s*\([^)]+\)/g, '')
    .replace(/\b(?:border(?:-[a-z]+)?|outline(?:-offset)?)\s*:\s*[12]px\b/g, '');
  assert.equal(
    /\d(?:\.\d+)?(?:px|rem|em)\b/i.test(cssWithoutHairlines),
    false,
    'CSS 尺寸与间距声明不得写死 px/rem/em 长度'
  );
  assert.ok(css.includes('var(--ds-'), 'CSS 必须消费 --ds-* 令牌');
  assert.ok(css.includes('[data-studio-fullscreen]'), 'CSS 需适配页内全屏布局');
  assert.match(
    css,
    /\[data-studio-fullscreen\]\s+\.glasswork-stage\s*\{[^}]*min-height:\s*0\s*;/,
    '全屏预览容器 min-height 必须为 0，避免横屏矮视口底部截断'
  );
  assert.ok(css.includes('prefers-reduced-motion: reduce'), 'CSS 需响应减少动态');
  assert.ok(css.includes('dvh') && css.includes('min-height:'), 'CSS 需保证窄屏可用高度');
  assert.match(css, /\.glasswork-toolbar-actions\s*\{[^}]*flex-wrap:\s*nowrap/);
  assert.match(css, /@media\s*\(max-width:\s*639px\)/);
  assert.match(css, /@media\s*\(max-width:\s*369px\)/);

  assert.ok(jsx.includes('document.baseURI'), 'iframe 地址需基于 document.baseURI 解析');
  assert.ok(jsx.includes('glasswork/index.html'), '需指向相对 glasswork/index.html');
  assert.ok(jsx.includes('glasswork:flush'), '读取前需同步触发 glasswork:flush');
  assert.ok(jsx.includes('syncStandaloneHref'), '独立打开需在交互前同步最新配置链接');
  assert.ok(jsx.includes('useStudioFullscreen'), '需复用 StudioFrame 页内全屏');
  assert.ok(jsx.includes('copyText'), '需复用 StudioFrame 安全剪贴板复制');
  assert.ok(jsx.includes('attachIframeEscapeListener'), '需支持同源 iframe 内按 Esc 退出全屏');
  assert.ok(jsx.includes('handleRetry'), '需支持加载失败重试');
  assert.equal(stripJsComments(jsx).includes('返回实验室'), false, 'DocsLayout 已提供返回实验室，外壳不再重复');
  assert.equal(jsx.includes('execCommand'), false, '不得用 execCommand 绕过剪贴板权限');
  assert.equal(jsx.includes('requestFullscreen'), false, '全屏不得依赖原生 Fullscreen API');

  assert.equal(jsx.includes('StudioSliderField'), false, '外壳不得重复内层参数滑杆');
  assert.equal(jsx.includes('StudioSegmented'), false, '外壳不得重复内层分段参数');
  assert.equal(jsx.includes('StudioExport'), false, '外壳不得重复内层 CSS 导出区');
});
