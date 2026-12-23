/**
 * Kubai 导出配置的规范化、JSON 输出与文件名工具（纯 JS）。
 *
 * 契约配置：`{ name, styleType, size, color, trigger, strokeWidth?, variant?, badgeColor? }`，
 * 默认 `folder` / `layered`；`trigger` 为 `hover | click | manual`。
 */

/**
 * @typedef {'layered' | 'duotone' | 'line'} KubaiExportStyle
 * @typedef {'hover' | 'click' | 'manual'} KubaiExportTrigger
 * @typedef {'outline' | 'line-duo' | 'fill' | 'solid-tint'} KubaiExportLineVariant
 * @typedef {Object} KubaiExportConfig
 * @property {string} name
 * @property {KubaiExportStyle} styleType
 * @property {number} size
 * @property {string} color
 * @property {KubaiExportTrigger} trigger
 * @property {number} [strokeWidth]
 * @property {KubaiExportLineVariant} [variant]
 * @property {string} [badgeColor]
 */

/** @type {KubaiExportStyle[]} */
export const KUBAI_EXPORT_STYLE_TYPES = ['layered', 'duotone', 'line'];

/** @type {KubaiExportTrigger[]} */
export const KUBAI_EXPORT_TRIGGERS = ['hover', 'click', 'manual'];

/** @type {KubaiExportLineVariant[]} */
export const KUBAI_EXPORT_LINE_VARIANTS = ['outline', 'line-duo', 'fill', 'solid-tint'];

/** 默认导出配置：folder / layered。 */
export const DEFAULT_KUBAI_EXPORT_CONFIG = Object.freeze({
  name: 'folder',
  styleType: 'layered',
  size: 24,
  color: 'currentColor',
  trigger: 'hover',
});

const ICON_NAME_RE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/**
 * 规范化任意输入为契约配置对象；缺失或非法字段回退到安全默认值。
 * 仅在 line 风格下输出 strokeWidth / variant，仅存在有效值时输出 badgeColor。
 *
 * @param {Partial<KubaiExportConfig> | null | undefined} config
 * @returns {KubaiExportConfig}
 */
export function normalizeExportConfig(config) {
  const source = config && typeof config === 'object' ? config : {};
  const name =
    typeof source.name === 'string' && source.name.trim()
      ? source.name.trim()
      : DEFAULT_KUBAI_EXPORT_CONFIG.name;
  const styleType = KUBAI_EXPORT_STYLE_TYPES.includes(source.styleType)
    ? /** @type {KubaiExportStyle} */ (source.styleType)
    : DEFAULT_KUBAI_EXPORT_CONFIG.styleType;
  const rawSize = Number(source.size);
  const size = Number.isFinite(rawSize) && rawSize > 0 ? rawSize : DEFAULT_KUBAI_EXPORT_CONFIG.size;
  const color =
    typeof source.color === 'string' && source.color.trim()
      ? source.color.trim()
      : DEFAULT_KUBAI_EXPORT_CONFIG.color;
  const trigger = KUBAI_EXPORT_TRIGGERS.includes(source.trigger)
    ? /** @type {KubaiExportTrigger} */ (source.trigger)
    : DEFAULT_KUBAI_EXPORT_CONFIG.trigger;

  /** @type {KubaiExportConfig} */
  const normalized = { name, styleType, size, color, trigger };

  if (styleType === 'line') {
    const rawStroke = Number(source.strokeWidth);
    normalized.strokeWidth = Number.isFinite(rawStroke) && rawStroke > 0 ? rawStroke : 2;
    normalized.variant = KUBAI_EXPORT_LINE_VARIANTS.includes(source.variant)
      ? /** @type {KubaiExportLineVariant} */ (source.variant)
      : 'outline';
  }

  if (typeof source.badgeColor === 'string') {
    const badgeColor = source.badgeColor.trim();
    if (badgeColor && badgeColor.toLowerCase() !== 'default') {
      normalized.badgeColor = badgeColor;
    }
  }

  return normalized;
}

/**
 * 生成可比较的配置快照键，用于异步导出期间检测参数是否已变更。
 *
 * @param {Partial<KubaiExportConfig> | null | undefined} config
 * @returns {string}
 */
export function getExportConfigKey(config) {
  return JSON.stringify(normalizeExportConfig(config));
}

/**
 * 生成可复制的参数 JSON（2 空格缩进）。
 *
 * @param {Partial<KubaiExportConfig> | null | undefined} config
 * @returns {string}
 */
export function buildExportJson(config) {
  return JSON.stringify(normalizeExportConfig(config), null, 2);
}

/**
 * 将 trigger 映射为图标组件的触发参数：
 * hover 交给组件自身；click / manual 均映射为 trigger="none" 与受控 hover。
 *
 * @param {KubaiExportTrigger | string} trigger
 * @returns {{ trigger: 'hover' | 'none', controlled: boolean }}
 */
export function resolveExportTriggerMode(trigger) {
  if (trigger === 'click' || trigger === 'manual') {
    return { trigger: 'none', controlled: true };
  }
  return { trigger: 'hover', controlled: false };
}

/**
 * 生成下载文件名，例如 `kubai-folder-layered.svg`。
 *
 * @param {Partial<KubaiExportConfig> | null | undefined} config
 * @param {'svg' | 'png' | 'json'} extension
 * @returns {string}
 */
export function buildExportFileName(config, extension) {
  const normalized = normalizeExportConfig(config);
  const safeName = ICON_NAME_RE.test(normalized.name) ? normalized.name : 'icon';
  const safeExt = String(extension ?? '').toLowerCase() === 'png' ? 'png' : String(extension ?? '').toLowerCase() === 'json' ? 'json' : 'svg';
  return `kubai-${safeName}-${normalized.styleType}.${safeExt}`;
}
