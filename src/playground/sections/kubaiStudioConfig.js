/**
 * Kubai 动态图标工坊的纯数据配置与状态映射工具（纯 JS，不含 JSX）。
 *
 * 严格遵循并行协作契约：
 * - 官方索引基准：https://icons.kubai.design/data/index.json（v0.32.1）
 * - 默认图标：folder / layered
 * - 导出 trigger：'hover' | 'click' | 'manual'
 * - 运行时映射：click / manual 映射为 KubaiIcon 的 trigger="none" 与受控 hover 布尔值
 */

/**
 * @typedef {'layered' | 'duotone' | 'line'} KubaiStyleType
 * @typedef {'auto' | 'custom'} KubaiColorMode
 * @typedef {'hover' | 'click' | 'manual'} KubaiDemoTrigger
 * @typedef {'outline' | 'line-duo' | 'fill' | 'solid-tint'} KubaiLineVariant
 * @typedef {'soft' | 'light' | 'dark' | 'grid'} KubaiBackdropId
 * @typedef {'default' | 'semantic' | 'custom'} KubaiBadgeMode
 *
 * @typedef {Object} KubaiExportConfig
 * @property {string} name 官方 kebab 图标名
 * @property {KubaiStyleType} styleType 图标风格
 * @property {number} size 图标尺寸（px）
 * @property {string} color 主色 CSS 值
 * @property {KubaiDemoTrigger} trigger 交互触发方式
 * @property {number} [strokeWidth] 线宽（仅 line 风格）
 * @property {KubaiLineVariant} [variant] 线性变体（仅 line 风格）
 * @property {string} [badgeColor] 徽章颜色（'semantic' 或 CSS 色值）
 */

export const KUBAI_VERSION = '0.32.1';

/** @type {KubaiStyleType[]} */
export const KUBAI_STYLE_TYPES = ['layered', 'duotone', 'line'];

/** @type {Record<KubaiStyleType, string>} */
export const KUBAI_STYLE_LABELS = {
  layered: '分层 Layered',
  duotone: '双色 Duotone',
  line: '线性 Line',
};

/** @type {Array<{ id: KubaiDemoTrigger, label: string }>} */
export const KUBAI_TRIGGER_OPTIONS = [
  { id: 'hover', label: '悬停' },
  { id: 'click', label: '点击' },
  { id: 'manual', label: '手动' },
];

/** @type {Record<KubaiDemoTrigger, string>} */
export const KUBAI_TRIGGER_LABELS = {
  hover: '悬停触发',
  click: '点击切换',
  manual: '手动演示',
};

/** @type {Array<{ id: KubaiBackdropId, label: string }>} */
export const KUBAI_BACKDROP_OPTIONS = [
  { id: 'soft', label: '跟随' },
  { id: 'light', label: '浅底' },
  { id: 'dark', label: '深底' },
  { id: 'grid', label: '网格' },
];

/** Kubai 线性风格四种官方变体。 */
/** @type {Array<{ id: KubaiLineVariant, label: string }>} */
export const KUBAI_LINE_VARIANT_OPTIONS = [
  { id: 'outline', label: '描边' },
  { id: 'line-duo', label: '双色线' },
  { id: 'fill', label: '填充' },
  { id: 'solid-tint', label: '柔填' },
];

/** @type {Array<{ id: KubaiBadgeMode, label: string }>} */
export const KUBAI_BADGE_MODE_OPTIONS = [
  { id: 'default', label: '默认' },
  { id: 'semantic', label: '语义色' },
  { id: 'custom', label: '自定义' },
];

/** 快捷尺寸预设（与滑杆范围 16–160 对齐）。 */
/** @type {number[]} */
export const KUBAI_SIZE_PRESETS = [24, 48, 96, 128];

/** 常用主色预设：严格引用现有 --ds-* 令牌，选中时按计算样式解析为真实色值。 */
/** @type {Array<{ label: string, token: string, value: string }>} */
export const KUBAI_COLOR_SWATCHES = [
  { label: '青绿', token: '--ds-accent-teal', value: 'var(--ds-accent-teal)' },
  { label: '珊瑚橙', token: '--ds-accent-coral', value: 'var(--ds-accent-coral)' },
  { label: '深青蓝', token: '--ds-accent-blue', value: 'var(--ds-accent-blue)' },
  { label: '琥珀金', token: '--ds-accent-gold', value: 'var(--ds-accent-gold)' },
  { label: '晴空蓝', token: '--ds-border-focus', value: 'var(--ds-border-focus)' },
  { label: '翠绿', token: '--ds-accent-green', value: 'var(--ds-accent-green)' },
];

/** 徽章默认自定义色令牌（选中或下发时按计算样式解析为真实色值）。 */
export const KUBAI_DEFAULT_CUSTOM_BADGE = 'var(--ds-status-danger)';

/** 颜色选择器在浏览器完成真实色值解析前的兜底值（中性黑，避免误显青色）。 */
export const KUBAI_DEFAULT_PICKER_HEX = '#000000';

/** 徽章快捷预设：严格引用现有 --ds-* 令牌。 */
/** @type {Array<{ label: string, token: string, value: string }>} */
export const KUBAI_BADGE_SWATCHES = [
  { label: '危险红', token: '--ds-status-danger', value: 'var(--ds-status-danger)' },
  { label: '成功绿', token: '--ds-accent-green', value: 'var(--ds-accent-green)' },
  { label: '警示金', token: '--ds-accent-gold', value: 'var(--ds-accent-gold)' },
  { label: '晴空蓝', token: '--ds-border-focus', value: 'var(--ds-border-focus)' },
  { label: '珊瑚橙', token: '--ds-accent-coral', value: 'var(--ds-accent-coral)' },
];

export const KUBAI_SIZE_RANGE = { min: 16, max: 160, step: 4 };
export const KUBAI_STROKE_RANGE = { min: 0.5, max: 4, step: 0.25 };

/** 工坊初始默认值：默认静止、图标 folder / layered、主色自动跟随同名色、徽章默认 semantic。 */
export const KUBAI_STUDIO_DEFAULTS = {
  name: 'folder',
  styleType: /** @type {KubaiStyleType} */ ('layered'),
  size: 96,
  colorMode: /** @type {KubaiColorMode} */ ('auto'),
  color: 'currentColor',
  trigger: /** @type {KubaiDemoTrigger} */ ('hover'),
  backdrop: /** @type {KubaiBackdropId} */ ('soft'),
  strokeWidth: 2,
  variant: /** @type {KubaiLineVariant} */ ('outline'),
  badgeMode: /** @type {KubaiBadgeMode} */ ('semantic'),
  customBadgeColor: KUBAI_DEFAULT_CUSTOM_BADGE,
};

/**
 * 计算当前主图/取色器/导出共用的主色来源值：
 * - `colorMode === 'auto'` 时采用 `getKubaiAccent(name)` 返回的令牌变量（缺省回退 `currentColor`）。
 * - `colorMode === 'custom'` 时保留用户显式选中的颜色（含 `currentColor` 或自定义 CSS 值）。
 *
 * @param {Object} state
 * @param {KubaiColorMode} state.colorMode
 * @param {string} state.customColor
 * @param {string} state.autoAccent
 * @returns {string}
 */
export function resolveKubaiEffectiveColor({ colorMode, customColor, autoAccent }) {
  if (colorMode === 'auto') {
    return String(autoAccent ?? '').trim() || 'currentColor';
  }
  return String(customColor ?? '').trim() || 'currentColor';
}

/**
 * 判断字符串是否为完整 6 位十六进制颜色，供原生 color input 同步使用。
 * @param {string} value
 * @returns {boolean}
 */
export function isHexColor(value) {
  return /^#[0-9a-f]{6}$/i.test(String(value ?? '').trim());
}

/**
 * 将合法的 3 位或 6 位十六进制颜色归一化为小写 6 位，其他值返回空字符串。
 * @param {string} value
 * @returns {string}
 */
export function normalizeHexColor(value) {
  const raw = String(value ?? '').trim();
  if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(raw);
  if (!short) return '';
  return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`.toLowerCase();
}

/**
 * 将浏览器 getComputedStyle 返回的 rgb()/rgba() 或 #hex 颜色转为 6 位小写十六进制，
 * 供原生 `<input type="color">` 精确回显当前真实解析值。
 * 透明色或无法解析的值返回空字符串。
 *
 * @param {string} value
 * @returns {string}
 */
export function cssColorToPickerHex(value) {
  const raw = String(value ?? '').trim();
  const hex = normalizeHexColor(raw);
  if (hex) return hex;
  const match =
    /^rgba?\(\s*([\d.]+)\s*(?:,\s*|\s+)([\d.]+)\s*(?:,\s*|\s+)([\d.]+)(?:\s*(?:,|\/)\s*([\d.]+%?))?\s*\)$/i.exec(
      raw
    );
  if (!match) return '';
  if (match[4] !== undefined) {
    const alpha = match[4].endsWith('%')
      ? Number.parseFloat(match[4]) / 100
      : Number.parseFloat(match[4]);
    if (!Number.isFinite(alpha) || alpha <= 0) return '';
  }
  const channels = match.slice(1, 4).map((part) => {
    const num = Math.round(Number.parseFloat(part));
    if (!Number.isFinite(num)) return null;
    return Math.min(255, Math.max(0, num)).toString(16).padStart(2, '0');
  });
  if (channels.some((channel) => channel === null)) return '';
  return `#${channels.join('')}`;
}

/**
 * 按计算样式将 `--ds-*` 或 `var(--ds-*)` 解析为真实色值（优先 6 位小写 hex），
 * 避免官方包与原生 color 输入框无法识别 `var()`。
 * `currentColor` 与用户自定义普通 CSS 色值原样保留。
 *
 * @param {string} rawValue
 * @param {{ getPropertyValue?: (name: string) => string } | null | undefined} [rootStyle]
 * @returns {string}
 */
export function resolveKubaiCssColor(rawValue, rootStyle) {
  const raw = String(rawValue ?? '').trim();
  if (!raw) return '';
  if (/^currentcolor$/i.test(raw)) return 'currentColor';
  const hex = normalizeHexColor(raw);
  if (hex) return hex;
  const varMatch = /^var\(\s*(--[a-z0-9-_]+)(?:\s*,\s*(.+))?\s*\)$/i.exec(raw);
  if (varMatch) {
    const tokenName = varMatch[1];
    const fallback = varMatch[2]?.trim() ?? '';
    const computed = rootStyle?.getPropertyValue?.(tokenName)?.trim() ?? '';
    if (computed) {
      return cssColorToPickerHex(computed) || computed;
    }
    if (fallback) {
      return resolveKubaiCssColor(fallback, rootStyle);
    }
  }
  return raw;
}

/**
 * 从实际渲染的 Kubai SVG DOM 识别徽章与语义色支持情况。
 * - `layered`（2090）、`duotone`（48）、`line`（105）带徽章图标 markup 均引用 `var(--ki-b`
 * - 无徽章图标（如 `folder`）不含 `--ki-b`
 * - 当 `badgeMode === 'semantic'` 且已渲染图标时，若官方 runtime 未写入 `--ki-b` 内联变量，
 *   说明该图标没有预设语义 tone。
 *
 * @param {{ querySelector?: (selector: string) => Element | null } | null | undefined} container
 * @param {KubaiBadgeMode} [badgeMode='default']
 * @returns {{ loaded: boolean, hasBadge: boolean, semanticSupported: boolean }}
 */
export function detectKubaiBadgeSupport(container, badgeMode = 'default') {
  const svg = container?.querySelector?.('svg') ?? null;
  if (!svg) {
    return { loaded: false, hasBadge: false, semanticSupported: false };
  }
  const markup = String(svg.innerHTML ?? '');
  const hasBadge = markup.includes('--ki-b');
  if (!hasBadge) {
    return { loaded: true, hasBadge: false, semanticSupported: false };
  }
  if (badgeMode === 'semantic') {
    const resolved = svg.style?.getPropertyValue?.('--ki-b')?.trim() ?? '';
    return { loaded: true, hasBadge: true, semanticSupported: Boolean(resolved) };
  }
  return { loaded: true, hasBadge: true, semanticSupported: true };
}

/**
 * 解析徽章颜色：'default' 返回 undefined（沿用官方默认黑白），
 * 'semantic' 返回 'semantic'，'custom' 返回去空白后的 CSS 色值。
 *
 * @param {KubaiBadgeMode} badgeMode
 * @param {string} customBadgeColor
 * @returns {string | undefined}
 */
export function resolveKubaiBadgeColor(badgeMode, customBadgeColor) {
  if (badgeMode === 'semantic') return 'semantic';
  if (badgeMode === 'custom') {
    const trimmed = String(customBadgeColor ?? '').trim();
    return trimmed || undefined;
  }
  return undefined;
}

/**
 * 将工坊触发模式与运行时状态映射为 KubaiIcon 的 trigger / hover props。
 *
 * - 减少动态或页面隐藏优先级最高：强制静止（trigger: 'none', hover: false）。
 * - click / manual 映射为 trigger: 'none' 与受控 hover 布尔值。
 * - hover 在未主动点击演示时交由 KubaiIcon 自身 trigger: 'hover' 处理；
 *   若用户点击工具栏「播放」，临时用 trigger: 'none' + hover: true 演示，不篡改导出配置。
 *
 * @param {Object} state
 * @param {KubaiDemoTrigger} state.trigger 当前选中的演示触发方式
 * @param {boolean} state.reducedMotion 系统是否偏好减少动态
 * @param {boolean} state.hidden 当前文档是否隐藏
 * @param {boolean} state.clickActive 点击模式下的激活态
 * @param {boolean} state.manualActive 手动模式下的播放态
 * @param {boolean} state.previewActive 悬停模式下由播放按钮触发的临时演示态
 * @returns {{ trigger: 'hover' | 'none', hover: boolean | undefined, isPlaying: boolean }}
 */
export function resolveKubaiTriggerProps({
  trigger,
  reducedMotion,
  hidden,
  clickActive,
  manualActive,
  previewActive,
}) {
  if (reducedMotion || hidden) {
    return { trigger: 'none', hover: false, isPlaying: false };
  }
  if (trigger === 'click') {
    const active = Boolean(clickActive);
    return { trigger: 'none', hover: active, isPlaying: active };
  }
  if (trigger === 'manual') {
    const active = Boolean(manualActive);
    return { trigger: 'none', hover: active, isPlaying: active };
  }
  if (previewActive) {
    return { trigger: 'none', hover: true, isPlaying: true };
  }
  return { trigger: 'hover', hover: undefined, isPlaying: false };
}

/**
 * 构建传给 KubaiExport 的契约配置对象。
 * 仅在 line 风格下附带 strokeWidth 与 variant；仅在非默认徽章模式下附带 badgeColor。
 *
 * @param {Object} state
 * @param {string} state.name
 * @param {KubaiStyleType} state.styleType
 * @param {number} state.size
 * @param {string} state.color
 * @param {KubaiDemoTrigger} state.trigger
 * @param {number} state.strokeWidth
 * @param {KubaiLineVariant} state.variant
 * @param {KubaiBadgeMode} state.badgeMode
 * @param {string} state.customBadgeColor
 * @param {boolean} [state.hasBadge=true] 当前图标是否实际包含徽章层
 * @param {boolean} [state.semanticSupported=true] 当前图标在语义模式下是否存在预设 tone
 * @returns {KubaiExportConfig}
 */
export function buildKubaiExportConfig({
  name,
  styleType,
  size,
  color,
  trigger,
  strokeWidth,
  variant,
  badgeMode,
  customBadgeColor,
  hasBadge = true,
  semanticSupported = true,
}) {
  const safeColor = String(color ?? '').trim() || 'currentColor';
  /** @type {KubaiExportConfig} */
  const config = {
    name,
    styleType,
    size,
    color: safeColor,
    trigger,
  };
  if (styleType === 'line') {
    config.strokeWidth = strokeWidth;
    config.variant = variant;
  }
  if (hasBadge && (badgeMode !== 'semantic' || semanticSupported)) {
    const badgeColor = resolveKubaiBadgeColor(badgeMode, customBadgeColor);
    if (badgeColor) {
      config.badgeColor = badgeColor;
    }
  }
  return config;
}
