#!/usr/bin/env node
/**
 * Kubai 图标工坊配置、触发映射、样式令牌隔离与接线契约聚焦测试。
 *
 * 运行：node --test scripts/kubai-studio.test.mjs
 * 只使用内置 node:test / node:assert，不引入额外依赖或浏览器。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KUBAI_BACKDROP_OPTIONS,
  KUBAI_BADGE_MODE_OPTIONS,
  KUBAI_BADGE_SWATCHES,
  KUBAI_COLOR_SWATCHES,
  KUBAI_DEFAULT_CUSTOM_BADGE,
  KUBAI_LINE_VARIANT_OPTIONS,
  KUBAI_SIZE_PRESETS,
  KUBAI_SIZE_RANGE,
  KUBAI_STROKE_RANGE,
  KUBAI_STUDIO_DEFAULTS,
  KUBAI_STYLE_TYPES,
  KUBAI_TRIGGER_OPTIONS,
  KUBAI_VERSION,
  buildKubaiExportConfig,
  cssColorToPickerHex,
  detectKubaiBadgeSupport,
  isHexColor,
  normalizeHexColor,
  resolveKubaiBadgeColor,
  resolveKubaiCssColor,
  resolveKubaiEffectiveColor,
  resolveKubaiTriggerProps,
} from '../src/playground/sections/kubaiStudioConfig.js';
import { toSvg } from '../node_modules/kubai-icons/dist/icon.js';
import layeredFolder from 'kubai-icons/icons/folder';
import layeredFolderCheck from 'kubai-icons/icons/folder-check';
import duotoneFolder from 'kubai-icons/duotone/icons/folder';
import duotoneFolderCheck from 'kubai-icons/duotone/icons/folder-check';
import duotoneBellOff from 'kubai-icons/duotone/icons/bell-off';
import lineFolder from 'kubai-icons/line/icons/folder';
import lineFolderCheck from 'kubai-icons/line/icons/folder-check';
import lineBrickWallFire from 'kubai-icons/line/icons/brick-wall-fire';
import { LAB_EXPERIMENTS } from '../src/design-system/fixtures/lab.fixtures.js';
import {
  DOC_SEARCH_TARGETS,
  buildDocSearchGroups,
  filterDocSearchItems,
} from '../src/design-system/fixtures/docsSearch.fixtures.js';
import { DOC_SECTIONS } from '../src/playground/docSections.js';
import { CASE_SHOWCASE_DATA } from '../src/design-system/fixtures/caseShowcase.fixtures.js';
import { scanConsumerStyles } from './verify-tokens.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const readSource = (relative) => fs.readFileSync(path.join(ROOT, relative), 'utf8');

test('默认配置符合 Kubai v0.32.1 与协作契约', () => {
  assert.equal(KUBAI_VERSION, '0.32.1');
  assert.equal(KUBAI_STUDIO_DEFAULTS.name, 'folder');
  assert.equal(KUBAI_STUDIO_DEFAULTS.styleType, 'layered');
  assert.equal(KUBAI_STUDIO_DEFAULTS.trigger, 'hover');
  assert.equal(KUBAI_STUDIO_DEFAULTS.colorMode, 'auto');
  assert.equal(KUBAI_STUDIO_DEFAULTS.color, 'currentColor');
  assert.equal(KUBAI_STUDIO_DEFAULTS.badgeMode, 'semantic');
  assert.deepEqual(KUBAI_STYLE_TYPES, ['layered', 'duotone', 'line']);
  assert.deepEqual(
    KUBAI_TRIGGER_OPTIONS.map((item) => item.id),
    ['hover', 'click', 'manual']
  );
  assert.deepEqual(
    KUBAI_LINE_VARIANT_OPTIONS.map((item) => item.id),
    ['outline', 'line-duo', 'fill', 'solid-tint']
  );
  assert.deepEqual(
    KUBAI_BACKDROP_OPTIONS.map((item) => item.id),
    ['soft', 'light', 'dark', 'grid']
  );
  assert.deepEqual(
    KUBAI_BADGE_MODE_OPTIONS.map((item) => item.id),
    ['default', 'semantic', 'custom']
  );
  assert.ok(
    KUBAI_STUDIO_DEFAULTS.size >= KUBAI_SIZE_RANGE.min &&
      KUBAI_STUDIO_DEFAULTS.size <= KUBAI_SIZE_RANGE.max
  );
  for (const preset of KUBAI_SIZE_PRESETS) {
    assert.ok(preset >= KUBAI_SIZE_RANGE.min && preset <= KUBAI_SIZE_RANGE.max);
  }
  assert.ok(
    KUBAI_STUDIO_DEFAULTS.strokeWidth >= KUBAI_STROKE_RANGE.min &&
      KUBAI_STUDIO_DEFAULTS.strokeWidth <= KUBAI_STROKE_RANGE.max
  );
  const tokensCss = readSource('src/design-system/tokens/tokens.css');
  for (const swatch of [...KUBAI_COLOR_SWATCHES, ...KUBAI_BADGE_SWATCHES]) {
    assert.match(swatch.token, /^--ds-/, `${swatch.label} 必须引用 --ds-* 令牌`);
    assert.equal(swatch.value, `var(${swatch.token})`, `${swatch.label} value 必须引用令牌变量`);
    assert.equal(isHexColor(swatch.value), false, `${swatch.label} 不得硬编码十六进制色值`);
    assert.ok(
      tokensCss.includes(`${swatch.token}:`),
      `${swatch.label} 引用的令牌 ${swatch.token} 不存在于 tokens.css`
    );
  }
  assert.equal(KUBAI_DEFAULT_CUSTOM_BADGE, 'var(--ds-status-danger)');
});

test('resolveKubaiEffectiveColor 正确区分自动配色与用户显式选色', () => {
  assert.equal(
    resolveKubaiEffectiveColor({
      colorMode: 'auto',
      customColor: '#2ca59d',
      autoAccent: 'var(--ds-accent-gold)',
    }),
    'var(--ds-accent-gold)'
  );
  assert.equal(
    resolveKubaiEffectiveColor({
      colorMode: 'auto',
      customColor: '#2ca59d',
      autoAccent: '',
    }),
    'currentColor'
  );
  assert.equal(
    resolveKubaiEffectiveColor({
      colorMode: 'custom',
      customColor: '#2ca59d',
      autoAccent: 'var(--ds-accent-gold)',
    }),
    '#2ca59d'
  );
  assert.equal(
    resolveKubaiEffectiveColor({
      colorMode: 'custom',
      customColor: 'currentColor',
      autoAccent: 'var(--ds-accent-gold)',
    }),
    'currentColor'
  );
  assert.equal(
    resolveKubaiEffectiveColor({
      colorMode: 'custom',
      customColor: '   ',
      autoAccent: 'var(--ds-accent-gold)',
    }),
    'currentColor'
  );
});

test('resolveKubaiCssColor 按计算样式解析 --ds-* 变量并保留 currentColor 与自定义值', () => {
  const tokens = {
    '--ds-accent-teal': 'rgb(44, 165, 157)',
    '--ds-status-danger': '#EF4444',
  };
  const rootStyle = { getPropertyValue: (name) => tokens[name] ?? '' };
  assert.equal(resolveKubaiCssColor('currentColor', rootStyle), 'currentColor');
  assert.equal(resolveKubaiCssColor('var(--ds-accent-teal)', rootStyle), '#2ca59d');
  assert.equal(resolveKubaiCssColor('var(--ds-status-danger)', rootStyle), '#ef4444');
  assert.equal(resolveKubaiCssColor('var(--ds-missing, #123456)', rootStyle), '#123456');
  assert.equal(resolveKubaiCssColor('#ABC', rootStyle), '#aabbcc');
  assert.equal(resolveKubaiCssColor('rebeccapurple', rootStyle), 'rebeccapurple');
  assert.equal(resolveKubaiCssColor('', rootStyle), '');
});

test('十六进制色值校验与归一化', () => {
  assert.equal(isHexColor('#2ca59d'), true);
  assert.equal(isHexColor('#FFF'), false);
  assert.equal(isHexColor('currentColor'), false);
  assert.equal(normalizeHexColor('#ABC'), '#aabbcc');
  assert.equal(normalizeHexColor(' #2CA59D '), '#2ca59d');
  assert.equal(normalizeHexColor('var(--ds-accent-teal)'), '');
  assert.equal(normalizeHexColor(''), '');
});

test('徽章颜色解析符合默认 / 语义色 / 自定义规则', () => {
  assert.equal(resolveKubaiBadgeColor('default', '#ef4444'), undefined);
  assert.equal(resolveKubaiBadgeColor('semantic', '#ef4444'), 'semantic');
  assert.equal(resolveKubaiBadgeColor('custom', ' #22c55e '), '#22c55e');
  assert.equal(resolveKubaiBadgeColor('custom', '   '), undefined);
});

test('trigger 映射：click/manual 映射为 none + 受控 hover，减少动态与隐藏优先静止', () => {
  // 默认 hover 空闲态交由组件自身悬停触发
  assert.deepEqual(
    resolveKubaiTriggerProps({
      trigger: 'hover',
      reducedMotion: false,
      hidden: false,
      clickActive: false,
      manualActive: false,
      previewActive: false,
    }),
    { trigger: 'hover', hover: undefined, isPlaying: false }
  );

  // hover 模式下主动点击播放演示，不改导出配置但切为受控播放
  assert.deepEqual(
    resolveKubaiTriggerProps({
      trigger: 'hover',
      reducedMotion: false,
      hidden: false,
      clickActive: false,
      manualActive: false,
      previewActive: true,
    }),
    { trigger: 'none', hover: true, isPlaying: true }
  );

  // click 模式
  assert.deepEqual(
    resolveKubaiTriggerProps({
      trigger: 'click',
      reducedMotion: false,
      hidden: false,
      clickActive: false,
      manualActive: true,
      previewActive: true,
    }),
    { trigger: 'none', hover: false, isPlaying: false }
  );
  assert.deepEqual(
    resolveKubaiTriggerProps({
      trigger: 'click',
      reducedMotion: false,
      hidden: false,
      clickActive: true,
      manualActive: false,
      previewActive: false,
    }),
    { trigger: 'none', hover: true, isPlaying: true }
  );

  // manual 模式
  assert.deepEqual(
    resolveKubaiTriggerProps({
      trigger: 'manual',
      reducedMotion: false,
      hidden: false,
      clickActive: true,
      manualActive: false,
      previewActive: true,
    }),
    { trigger: 'none', hover: false, isPlaying: false }
  );
  assert.deepEqual(
    resolveKubaiTriggerProps({
      trigger: 'manual',
      reducedMotion: false,
      hidden: false,
      clickActive: false,
      manualActive: true,
      previewActive: false,
    }),
    { trigger: 'none', hover: true, isPlaying: true }
  );

  // 减少动态或页面隐藏始终强制静止
  for (const trigger of ['hover', 'click', 'manual']) {
    assert.deepEqual(
      resolveKubaiTriggerProps({
        trigger,
        reducedMotion: true,
        hidden: false,
        clickActive: true,
        manualActive: true,
        previewActive: true,
      }),
      { trigger: 'none', hover: false, isPlaying: false }
    );
    assert.deepEqual(
      resolveKubaiTriggerProps({
        trigger,
        reducedMotion: false,
        hidden: true,
        clickActive: true,
        manualActive: true,
        previewActive: true,
      }),
      { trigger: 'none', hover: false, isPlaying: false }
    );
  }
});

test('buildKubaiExportConfig 仅在 line 下输出 strokeWidth/variant，仅非默认徽章输出 badgeColor', () => {
  const layered = buildKubaiExportConfig({
    ...KUBAI_STUDIO_DEFAULTS,
    color: '   ',
  });
  assert.deepEqual(layered, {
    name: 'folder',
    styleType: 'layered',
    size: 96,
    color: 'currentColor',
    trigger: 'hover',
    badgeColor: 'semantic',
  });
  assert.equal('strokeWidth' in layered, false);
  assert.equal('variant' in layered, false);

  const duotone = buildKubaiExportConfig({
    ...KUBAI_STUDIO_DEFAULTS,
    name: 'calendar-check',
    styleType: 'duotone',
    badgeMode: 'semantic',
  });
  assert.equal(duotone.badgeColor, 'semantic');
  assert.equal('strokeWidth' in duotone, false);
  assert.equal('variant' in duotone, false);

  const layeredDefault = buildKubaiExportConfig({
    ...KUBAI_STUDIO_DEFAULTS,
    color: '   ',
    badgeMode: 'default',
  });
  assert.equal('badgeColor' in layeredDefault, false);

  const line = buildKubaiExportConfig({
    ...KUBAI_STUDIO_DEFAULTS,
    name: 'bookmark',
    styleType: 'line',
    strokeWidth: 1.75,
    variant: 'line-duo',
    badgeMode: 'custom',
    customBadgeColor: '#0485f7',
    trigger: 'manual',
  });
  assert.deepEqual(line, {
    name: 'bookmark',
    styleType: 'line',
    size: 96,
    color: 'currentColor',
    trigger: 'manual',
    strokeWidth: 1.75,
    variant: 'line-duo',
    badgeColor: '#0485f7',
  });

  // 无徽章或语义色缺失时，不得输出无效 badgeColor
  const noBadge = buildKubaiExportConfig({
    ...KUBAI_STUDIO_DEFAULTS,
    name: 'folder',
    styleType: 'layered',
    badgeMode: 'custom',
    customBadgeColor: '#ef4444',
    hasBadge: false,
  });
  assert.equal('badgeColor' in noBadge, false);

  const noSemanticTone = buildKubaiExportConfig({
    ...KUBAI_STUDIO_DEFAULTS,
    name: 'bell-off',
    styleType: 'duotone',
    badgeMode: 'semantic',
    hasBadge: true,
    semanticSupported: false,
  });
  assert.equal('badgeColor' in noSemanticTone, false);
});

test('cssColorToPickerHex 精确解析 rgb/rgba/hex，供颜色选择器跟随真实解析值', () => {
  assert.equal(cssColorToPickerHex('#18181b'), '#18181b');
  assert.equal(cssColorToPickerHex('#ABC'), '#aabbcc');
  assert.equal(cssColorToPickerHex('rgb(24, 24, 27)'), '#18181b');
  assert.equal(cssColorToPickerHex('rgba(250, 250, 250, 1)'), '#fafafa');
  assert.equal(cssColorToPickerHex('rgb(44 165 157 / 100%)'), '#2ca59d');
  assert.equal(cssColorToPickerHex('rgba(0, 0, 0, 0)'), '');
  assert.equal(cssColorToPickerHex('currentColor'), '');
  assert.equal(cssColorToPickerHex(''), '');
});

test('detectKubaiBadgeSupport 与官方真实图标元数据一致（覆盖三风格与无语义色徽章）', () => {
  const makeContainer = (icon, badgeColor) => {
    const svg = toSvg(icon, badgeColor ? { badgeColor } : {});
    const styleMatch = /style="([^"]*)"/.exec(svg);
    const props = {};
    if (styleMatch) {
      for (const pair of styleMatch[1].split(';')) {
        const idx = pair.indexOf(':');
        if (idx > 0) props[pair.slice(0, idx).trim()] = pair.slice(idx + 1).trim();
      }
    }
    const innerStart = svg.indexOf('>') + 1;
    const innerEnd = svg.lastIndexOf('</svg>');
    const innerHTML = svg.slice(innerStart, innerEnd);
    return {
      querySelector(selector) {
        if (selector !== 'svg') return null;
        return {
          innerHTML,
          style: {
            getPropertyValue: (key) => props[key] ?? '',
          },
        };
      },
    };
  };

  assert.deepEqual(detectKubaiBadgeSupport(null, 'default'), {
    loaded: false,
    hasBadge: false,
    semanticSupported: false,
  });

  // 三风格 folder 均无徽章
  for (const icon of [layeredFolder, duotoneFolder, lineFolder]) {
    assert.deepEqual(detectKubaiBadgeSupport(makeContainer(icon, 'semantic'), 'semantic'), {
      loaded: true,
      hasBadge: false,
      semanticSupported: false,
    });
  }

  // 三风格 folder-check 均有徽章且支持语义色
  for (const icon of [layeredFolderCheck, duotoneFolderCheck, lineFolderCheck]) {
    assert.deepEqual(detectKubaiBadgeSupport(makeContainer(icon), 'default'), {
      loaded: true,
      hasBadge: true,
      semanticSupported: true,
    });
    assert.deepEqual(detectKubaiBadgeSupport(makeContainer(icon, 'semantic'), 'semantic'), {
      loaded: true,
      hasBadge: true,
      semanticSupported: true,
    });
  }

  // 双色/线性存在有徽章但无预设 tone 的图标
  for (const icon of [duotoneBellOff, lineBrickWallFire]) {
    assert.deepEqual(detectKubaiBadgeSupport(makeContainer(icon), 'custom'), {
      loaded: true,
      hasBadge: true,
      semanticSupported: true,
    });
    assert.deepEqual(detectKubaiBadgeSupport(makeContainer(icon, 'semantic'), 'semantic'), {
      loaded: true,
      hasBadge: true,
      semanticSupported: false,
    });
  }
});

test('新增 JSX 与 CSS 严格使用 --ds-* 令牌，无写死颜色或默认 Tailwind 尺度', () => {
  const jsxFiles = [
    'src/playground/sections/IconStudioSection.jsx',
    'src/playground/sections/KubaiIconStudioSection.jsx',
    'src/playground/sections/MorphIconStudioSection.jsx',
  ];
  const entries = jsxFiles.map((file) => ({ file, content: readSource(file) }));
  assert.deepEqual(scanConsumerStyles(entries), []);

  const css = readSource('src/playground/sections/KubaiIconStudioSection.css');
  assert.equal(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\s*\(/i.test(css), false, 'CSS 不得写死色值');
  assert.ok(css.includes('var(--ds-'), 'CSS 必须消费 --ds-* 令牌');
  assert.ok(css.includes('prefers-reduced-motion: reduce'), 'CSS 需响应减少动态');
});

test('模式切换、按需懒加载、并行契约与错误重试接线完整', () => {
  const playground = readSource('src/playground/UiPlayground.jsx');
  assert.ok(playground.includes('IconStudioSection'));
  assert.ok(playground.includes("case 'morphicons':"));

  const shell = readSource('src/playground/sections/IconStudioSection.jsx');
  assert.ok(shell.includes("import('./KubaiIconStudioSection.jsx')"), '需按需懒载 Kubai 工坊');
  assert.ok(shell.includes('JellyRadio'), '模式切换需复用 JellyRadio');
  assert.ok(shell.includes('图标变形') && shell.includes('动态图标'));
  assert.ok(shell.includes('MorphIconStudioSection embedded'));
  assert.ok(shell.includes('KubaiErrorBoundary') && shell.includes('handleRetryKubai'));
  assert.ok(shell.includes('ariaControls'), '需维护单选与面板关联');

  const studio = readSource('src/playground/sections/KubaiIconStudioSection.jsx');
  assert.ok(studio.includes("from '../../components/KubaiIcon.jsx'"));
  assert.ok(studio.includes("import { getKubaiAccent } from '../../lib/kubai/palette.js';"));
  assert.ok(studio.includes("from '../../lib/kubai/useKubaiFavorites.js'"));
  assert.ok(studio.includes("from './KubaiBrowser.jsx'"));
  assert.ok(studio.includes("from './KubaiExport.jsx'"));
  assert.ok(studio.includes('resolveKubaiEffectiveColor'));
  assert.ok(studio.includes('handleSelectAutoColor'));
  assert.ok(studio.includes('自动配色（跟随同名图标色）'));
  assert.ok(studio.includes('tokenSnapshot'));
  assert.ok(studio.includes('usePrefersReducedMotion'));
  assert.ok(studio.includes('useStudioFullscreen'));
  assert.ok(studio.includes('useDocumentHidden'));
  assert.ok(studio.includes('resolveKubaiTriggerProps'));
  assert.ok(studio.includes('buildKubaiExportConfig'));
  assert.ok(studio.includes('ref={previewRef}'));
  assert.equal(studio.includes('execCommand'), false);
  assert.equal(studio.includes('requestFullscreen'), false);

  // 确保 previewRef 容器内仅包裹主图标节点（不含元数据或操作按钮）
  const previewMatches = [...studio.matchAll(/<span\s+ref=\{previewRef\}[^>]*>([\s\S]*?)<\/span>/g)];
  assert.ok(previewMatches.length > 0, '缺少 previewRef 容器');
  for (const match of previewMatches) {
    assert.equal(match[1].trim(), '{iconNode}');
  }

  // 返工回归约束：单 DOM 参数面板、工具栏无重复版本号、currentColor 真实解析、徽章按实际 SVG 控制
  assert.equal((studio.match(/<aside\b/g) ?? []).length, 1, '只能渲染一套参数与导出 aside DOM');
  assert.equal(studio.includes('v{KUBAI_VERSION}'), false, '工具栏不得重复显示版本号');
  assert.equal(
    studio.includes('KUBAI_COLOR_SWATCHES[0].value'),
    false,
    '颜色选择器不得默认回退到青色色板'
  );
  assert.ok(studio.includes('cssColorToPickerHex'), '颜色选择器需跟随真实解析色值');
  assert.ok(studio.includes('resolveKubaiCssColor'), '预设与 var() 需按计算样式解析为真实色值');
  assert.ok(studio.includes('transitionend'), '切换底色后需监听 transitionend 同步取色器');
  assert.ok(studio.includes('detectKubaiBadgeSupport'), 'Badge Color 需按实际图标标记识别');
  assert.ok(studio.includes('badgeSupport.hasBadge ?'), '无徽章图标必须隐藏 Badge Color');

  const css = readSource('src/playground/sections/KubaiIconStudioSection.css');
  // 窄屏：纵向 flex 流且 stage/panel 禁止压缩，避免全屏面板被压扁并与列表重叠
  const stageIdx = studio.indexOf('className="kubai-stage"');
  const panelIdx = studio.indexOf('className="kubai-panel"');
  const browserIdx = studio.indexOf('className="kubai-browser-wrap"');
  assert.ok(stageIdx > 0 && panelIdx > stageIdx && browserIdx > panelIdx, 'DOM 顺序应为 stage -> panel -> browser');

  const mobileCss = css.slice(0, css.indexOf('@media (min-width: 1280px)'));
  const desktopCss = css.slice(css.indexOf('@media (min-width: 1280px)'));
  assert.match(mobileCss, /\.kubai-studio-body\s*\{[^}]*flex-direction:\s*column/);
  assert.match(mobileCss, /\.kubai-stage\s*\{[^}]*flex:\s*0\s+0\s+auto/);
  assert.match(mobileCss, /\.kubai-panel\s*\{[^}]*flex:\s*0\s+0\s+auto/);
  assert.equal(
    /\.kubai-panel\s*\{[^}]*min-height:\s*0/.test(mobileCss),
    false,
    '窄屏面板不得设 min-height: 0 导致被压缩重叠'
  );
  assert.equal(
    /max-height\s*:\s*none/.test(mobileCss),
    false,
    '窄屏全屏列表不得解除高度约束导致内部滚动失效'
  );
  assert.match(
    mobileCss,
    /\[data-studio-fullscreen\]\s+\.kubai-studio-body\.is-panel-open\s+\.kubai-browser-wrap\s*\{[^}]*flex:\s*0\s+0\s+auto/
  );
  // 桌面（>=1280px）：双栏网格保留右侧栏；普通模式第二行用 1fr + contain: size，防止多余高度分给主图或被列表撑开
  assert.match(desktopCss, /grid-template-areas:\s*'stage panel'\s*'browser panel'/);
  assert.match(
    desktopCss,
    /grid-template-rows:\s*max-content\s+minmax\(clamp\(calc\(var\(--ds-space-12\)\s*\*\s*8\),\s*58vh,\s*calc\(var\(--ds-space-12\)\s*\*\s*15\)\),\s*1fr\)/
  );
  assert.match(
    desktopCss,
    /\.kubai-browser-wrap\s*\{[^}]*height:\s*100%;[^}]*min-height:\s*0;[^}]*contain:\s*size;/
  );
  assert.match(css, /\.kubai-swatch-row\s*\{[^}]*gap:\s*calc\(var\(--ds-space-1\)\s*\/\s*2\)/);
  assert.match(
    css,
    /\.kubai-swatch-btn\s*\{[^}]*width:\s*var\(--ds-space-7\);[^}]*height:\s*var\(--ds-space-7\)/
  );
  assert.match(css, /\.kubai-auto-btn:focus-visible\s*\{/);
  assert.equal(
    /contain:\s*size/.test(mobileCss),
    false,
    'contain: size 仅用于桌面网格，不得影响窄屏纵向流'
  );
  assert.match(desktopCss, /grid-template-rows:\s*max-content\s+minmax\(0,\s*1fr\)/);
  assert.equal(
    /\.kubai-stage\s*\{[^}]*transition:[^;]*(?<!-)\bcolor\b/.test(mobileCss),
    false,
    '.kubai-stage 不得对 color 做过渡以免切换底色后取色器读取旧值'
  );
  assert.match(css, /\[data-studio-fullscreen\]\s+\.kubai-studio-card/);
  assert.match(css, /\[data-studio-fullscreen\]\s+\.kubai-studio-body/);
});

test('实验室与搜索入口 fixtures 同步 Kubai，且保持 #morphicons 单条入口', () => {
  const morphLab = LAB_EXPERIMENTS.find((item) => item.id === 'morphicons');
  assert.ok(morphLab);
  assert.match(morphLab.meta, /Kubai/);
  assert.match(morphLab.note, /Kubai/);

  const items = buildDocSearchGroups({
    sections: DOC_SECTIONS,
    targets: DOC_SEARCH_TARGETS,
    cases: CASE_SHOWCASE_DATA,
  }).flatMap((group) => group.items);
  assert.equal(items.filter((item) => item.section === 'morphicons').length, 1);
  assert.equal(filterDocSearchItems(items, 'Kubai')[0]?.id, 'section-morphicons');
  assert.equal(filterDocSearchItems(items, '图标工坊')[0]?.id, 'section-morphicons');
  assert.equal(filterDocSearchItems(items, '动态图标')[0]?.id, 'section-morphicons');
});
