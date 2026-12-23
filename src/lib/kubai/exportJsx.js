/**
 * Kubai 导出代码生成：官方 `kubai-icons-react` JSX 与 TimYu
 * `@/design-system/primitives` 的 `KubaiIcon` 具名导入 JSX。
 *
 * 两种代码都包含完整可运行的触发逻辑：
 * - hover：使用组件内置的 trigger="hover"（悬停或键盘聚焦时播放）
 * - click：trigger="none" + 受控 hover，由点击按钮切换播放状态
 * - manual：trigger="none" + 受控 hover，由外部状态手动控制
 */

import { resolveCssColorForExport } from './exportColor.js';
import { normalizeExportConfig, resolveExportTriggerMode } from './exportConfig.js';
import { getExportName } from './renderNames.js';

const STYLE_IMPORTS = {
  layered: 'kubai-icons-react',
  duotone: 'kubai-icons-react/duotone',
  line: 'kubai-icons-react/line',
};

/**
 * @param {string | number} value
 * @returns {string}
 */
function formatNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '0';
  return Number.isInteger(number) ? String(number) : String(Number(number.toFixed(3)));
}

/**
 * @param {string} value
 * @returns {string}
 */
function jsxString(value) {
  const escaped = String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r?\n/g, '&#10;');
  return `"${escaped}"`;
}

/**
 * @param {import('./exportConfig.js').KubaiExportConfig} config
 * @param {Object} options
 * @param {boolean} options.timyu
 * @param {string} [options.resolvedColor]
 * @param {string} [options.resolvedBadgeColor]
 * @returns {string[]}
 */
function buildIconProps(config, { timyu, resolvedColor, resolvedBadgeColor }) {
  const props = [];
  if (timyu) {
    props.push(`name=${jsxString(config.name)}`);
    props.push(`styleType=${jsxString(config.styleType)}`);
  }
  props.push(`size={${formatNumber(config.size)}}`);

  const color = timyu ? config.color : resolvedColor;
  if (color && !/^currentcolor$/i.test(color)) {
    props.push(`color=${jsxString(color)}`);
  }

  const triggerMode = resolveExportTriggerMode(config.trigger);
  props.push(`trigger=${jsxString(triggerMode.trigger)}`);
  if (triggerMode.controlled) {
    const stateName = config.trigger === 'click' ? 'active' : 'hover';
    props.push(`hover={${stateName}}`);
  }

  if (config.styleType === 'line') {
    if (config.strokeWidth !== undefined) {
      props.push(`strokeWidth={${formatNumber(config.strokeWidth)}}`);
    }
    if (config.variant !== undefined) {
      props.push(`variant=${jsxString(config.variant)}`);
    }
  }

  if (config.badgeColor) {
    const badge =
      timyu || config.badgeColor === 'semantic'
        ? config.badgeColor
        : resolvedBadgeColor || config.badgeColor;
    props.push(`badgeColor=${jsxString(badge)}`);
  }

  return props;
}

/**
 * @param {string} tag
 * @param {string[]} props
 * @param {number} indent
 * @returns {string}
 */
function renderIconElement(tag, props, indent) {
  const pad = ' '.repeat(indent);
  const innerPad = ' '.repeat(indent + 2);
  return [`${pad}<${tag}`, ...props.map((prop) => `${innerPad}${prop}`), `${pad}/>`].join(
    '\n'
  );
}

/**
 * @param {Object} options
 * @param {string} options.importLine
 * @param {string} options.tag
 * @param {string[]} options.props
 * @param {'hover' | 'click' | 'manual'} options.trigger
 * @param {string} options.name
 * @returns {string}
 */
function renderSnippet({ importLine, tag, props, trigger, name }) {
  if (trigger === 'hover') {
    return [
      importLine,
      '',
      'export default function KubaiIconDemo() {',
      '  return (',
      renderIconElement(tag, props, 4),
      '  );',
      '}',
      '',
    ].join('\n');
  }

  if (trigger === 'click') {
    const toggleLabel = jsxString(`切换 ${name} 图标动画`);
    return [
      'import { useState } from "react";',
      importLine,
      '',
      'export default function KubaiIconDemo() {',
      '  const [active, setActive] = useState(false);',
      '',
      '  return (',
      '    <button',
      '      type="button"',
      '      onClick={() => setActive((value) => !value)}',
      '      aria-pressed={active}',
      `      aria-label=${toggleLabel}`,
      '      style={{ padding: 0, border: 0, background: "none", cursor: "pointer", lineHeight: 0 }}',
      '    >',
      renderIconElement(tag, props, 6),
      '    </button>',
      '  );',
      '}',
      '',
    ].join('\n');
  }

  return [
    'import { useState } from "react";',
    importLine,
    '',
    'export default function KubaiIconDemo() {',
    '  const [hover, setHover] = useState(false);',
    '',
    '  return (',
    '    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 12 }}>',
    renderIconElement(tag, props, 6),
    '      <button type="button" onClick={() => setHover((value) => !value)} aria-pressed={hover}>',
    '        {hover ? "停止动画" : "播放动画"}',
    '      </button>',
    '    </div>',
    '  );',
    '}',
    '',
  ].join('\n');
}

/**
 * 生成官方 `kubai-icons-react` 的可运行 React JSX。
 * 官方代码里会把 CSS 变量颜色解析为具体色值，保证脱离本仓库也能直接渲染。
 *
 * @param {Partial<import('./exportConfig.js').KubaiExportConfig> | null | undefined} config
 * @param {{ resolvedColor?: string, resolvedBadgeColor?: string }} [options]
 * @returns {string}
 */
export function buildOfficialJsx(config, options = {}) {
  const normalized = normalizeExportConfig(config);
  const exportName = getExportName(normalized.styleType, normalized.name);
  const resolvedColor =
    options.resolvedColor !== undefined
      ? options.resolvedColor
      : resolveCssColorForExport(normalized.color);
  const resolvedBadgeColor =
    normalized.badgeColor && normalized.badgeColor !== 'semantic'
      ? options.resolvedBadgeColor !== undefined
        ? options.resolvedBadgeColor
        : resolveCssColorForExport(normalized.badgeColor)
      : normalized.badgeColor;
  const props = buildIconProps(normalized, {
    timyu: false,
    resolvedColor,
    resolvedBadgeColor,
  });
  return renderSnippet({
    importLine: `import { ${exportName} } from "${STYLE_IMPORTS[normalized.styleType]}";`,
    tag: exportName,
    props,
    trigger: normalized.trigger,
    name: normalized.name,
  });
}

/**
 * 生成本仓库 TimYu 的可运行 JSX（从 `@/design-system/primitives` 具名导入 `KubaiIcon`）。
 * 保留原始 CSS 颜色/令牌值，方便直接复用项目主题。
 *
 * @param {Partial<import('./exportConfig.js').KubaiExportConfig> | null | undefined} config
 * @returns {string}
 */
export function buildTimYuJsx(config) {
  const normalized = normalizeExportConfig(config);
  getExportName(normalized.styleType, normalized.name);
  const props = buildIconProps(normalized, { timyu: true });
  return renderSnippet({
    importLine: 'import { KubaiIcon } from "@/design-system/primitives";',
    tag: 'KubaiIcon',
    props,
    trigger: normalized.trigger,
    name: normalized.name,
  });
}
