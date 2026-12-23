/**
 * Kubai 独立静态 SVG 导出工具。
 *
 * 从 `previewRef` 指向的主图容器读取当前渲染的官方 SVG，克隆后把内联/呈现属性里的
 * CSS 变量、`currentColor` 与 `color-mix()` 解析成具体色值，保留 `<defs>` 中的渐变、
 * 蒙版与滤镜阴影，移除运行时动画标记与类名，输出可直接保存/打开的独立 SVG。
 *
 * 为避免在页面动画中途导出变形、半透明或被裁剪的中间帧，模块会在预览静止时记录
 * 各子元素的原始属性快照（`watchPreviewRestState` / `capturePreviewRestSnapshot`），
 * 导出时优先还原静止姿态；没有快照时也会清理线条动画注入的临时属性与 clipPath。
 */

import { formatCssColor, parseCssColor, resolveCssColorExpression } from './exportColor.js';
import { normalizeExportConfig } from './exportConfig.js';

const COLOR_PROPERTIES = new Set([
  'color',
  'fill',
  'stroke',
  'stop-color',
  'flood-color',
  'lighting-color',
]);
const COLOR_ATTRIBUTES = ['fill', 'stroke', 'stop-color', 'flood-color', 'lighting-color', 'color'];
const SHAPE_SELECTOR = 'path, rect, circle, ellipse, line, polyline, polygon, g, use, defs';
const DEFAULT_CURRENT_COLOR = { r: 0, g: 0, b: 0, a: 1 };
const REST_SNAPSHOTS = new WeakMap();
const INJECTED_CLIP_ID_RE = /^kl-clip-/;
const LINE_REST_TRANSFORM_RE =
  /^translate\(0 0\) rotate\(0\) scale\(1 1\) translate\(-?[\d.]+ -?[\d.]+\)$/;
const LINE_TRANSIENT_ATTRIBUTES = ['transform', 'stroke-dasharray', 'stroke-opacity', 'clip-path'];

/**
 * @param {import('react').RefObject<Element | null> | Element | null | undefined} previewRef
 * @returns {Element | null}
 */
function resolvePreviewContainer(previewRef) {
  return previewRef && typeof previewRef === 'object' && 'current' in previewRef
    ? previewRef.current
    : previewRef ?? null;
}

/**
 * @param {Element | null | undefined} element
 * @returns {string}
 */
function elementTag(element) {
  return String(element?.tagName ?? '').toLowerCase();
}

/**
 * @param {Element | null | undefined} element
 * @returns {string[]}
 */
function readClasses(element) {
  return String(
    typeof element?.getAttribute === 'function' ? element.getAttribute('class') ?? '' : ''
  )
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * @param {Element | null | undefined} svg
 * @returns {boolean}
 */
function isKubaiLineRoot(svg) {
  return readClasses(svg).includes('kubai-line');
}

/**
 * 判断节点是否属于线条动画运行时注入的临时 clipPath。
 *
 * @param {Element | null | undefined} element
 * @returns {boolean}
 */
function isInjectedClipElement(element) {
  let current = element;
  let depth = 0;
  while (current && depth < 8) {
    if (elementTag(current) === 'clippath') {
      const id = typeof current.getAttribute === 'function' ? current.getAttribute('id') : null;
      if (id && INJECTED_CLIP_ID_RE.test(String(id))) return true;
    }
    current = current.parentElement ?? current.parentNode ?? null;
    depth += 1;
  }
  return false;
}

/**
 * @param {Node | null | undefined} node
 * @returns {boolean}
 */
function isInjectedAnimationSubtree(node) {
  if (!node || node.nodeType !== 1) return false;
  const element = /** @type {Element} */ (node);
  if (elementTag(element) === 'clippath') {
    const id = typeof element.getAttribute === 'function' ? element.getAttribute('id') : null;
    return Boolean(id && INJECTED_CLIP_ID_RE.test(String(id)));
  }
  if (elementTag(element) === 'defs') {
    const children = Array.from(element.children ?? element.childNodes ?? []).filter(
      (child) => child && child.nodeType === 1
    );
    return children.length > 0 && children.every((child) => isInjectedAnimationSubtree(child));
  }
  return false;
}

/**
 * 检测线条动画是否正处于播放/收起途中（依据运行时写入的临时属性）。
 *
 * @param {Element | null | undefined} svg
 * @returns {boolean}
 */
export function isPreviewAnimating(svg) {
  if (!svg || typeof svg.querySelectorAll !== 'function') return false;
  if (!isKubaiLineRoot(svg)) return false;
  for (const group of Array.from(svg.querySelectorAll('[data-l]'))) {
    if (!group || typeof group.getAttribute !== 'function') continue;
    for (const attr of ['stroke-dasharray', 'stroke-opacity', 'clip-path']) {
      if (group.getAttribute(attr) !== null) return true;
    }
    const transform = group.getAttribute('transform');
    if (transform !== null && transform !== '') {
      const trimmed = String(transform).trim();
      if (trimmed && !LINE_REST_TRANSFORM_RE.test(trimmed)) return true;
    }
    const opacity = group.getAttribute('opacity');
    if (opacity !== null && opacity !== '' && Number(opacity) !== 0) return true;
  }
  return false;
}

/**
 * @param {import('react').RefObject<Element | null> | Element | null | undefined} previewRefOrSvg
 * @returns {Element | null}
 */
function findPreviewSvg(previewRefOrSvg) {
  if (!previewRefOrSvg) return null;
  if (elementTag(/** @type {Element} */ (previewRefOrSvg)) === 'svg') {
    return /** @type {Element} */ (previewRefOrSvg);
  }
  const container = resolvePreviewContainer(previewRefOrSvg);
  if (container && typeof container.querySelector === 'function') {
    return container.querySelector('svg');
  }
  return null;
}

/**
 * 记录预览 SVG 当前静止姿态下各子元素的属性快照。
 * 动画播放中（可识别的线条动画临时属性）时拒绝覆盖已有快照。
 *
 * @param {import('react').RefObject<Element | null> | Element | null | undefined} previewRefOrSvg
 * @returns {boolean}
 */
export function capturePreviewRestSnapshot(previewRefOrSvg) {
  const svg = findPreviewSvg(previewRefOrSvg);
  if (!svg || typeof svg.cloneNode !== 'function') return false;
  if (isPreviewAnimating(svg)) return false;
  const elements = collectElements(svg);
  if (elements.length === 0) return false;
  const attrs = new Map();
  for (const element of elements) {
    if (element === svg) continue;
    if (isInjectedClipElement(element)) continue;
    if (typeof element.getAttributeNames !== 'function') return false;
    const map = new Map();
    for (const name of element.getAttributeNames()) {
      const value = element.getAttribute(name);
      if (value !== null && value !== undefined) map.set(name, String(value));
    }
    attrs.set(element, map);
  }
  REST_SNAPSHOTS.set(svg, { attrs });
  return true;
}

/**
 * 监听预览容器：新 SVG 挂载或 React 重写 innerHTML 时记录静止快照；
 * 线条动画运行时向 defs 注入 clipPath 不会覆盖快照。
 *
 * @param {import('react').RefObject<Element | null> | Element | null | undefined} previewRef
 * @returns {() => void}
 */
export function watchPreviewRestState(previewRef) {
  const container = resolvePreviewContainer(previewRef);
  if (!container) return () => {};
  const findSvg = () =>
    elementTag(container) === 'svg'
      ? container
      : typeof container.querySelector === 'function'
        ? container.querySelector('svg')
        : null;
  const tryCapture = (svg) => {
    if (!svg || REST_SNAPSHOTS.has(svg)) return false;
    return capturePreviewRestSnapshot(svg);
  };
  tryCapture(findSvg());
  const Observer = typeof globalThis !== 'undefined' ? globalThis.MutationObserver : undefined;
  if (typeof Observer !== 'function' || typeof container.querySelector !== 'function') {
    return () => {};
  }
  const observer = new Observer((mutations) => {
    for (const mutation of mutations) {
      if (!mutation || mutation.type !== 'childList') continue;
      const currentSvg = findSvg();
      if (!currentSvg) continue;
      if (mutation.target === currentSvg) {
        const removed = mutation.removedNodes ? Array.from(mutation.removedNodes) : [];
        const added = mutation.addedNodes ? Array.from(mutation.addedNodes) : [];
        const onlyInjected =
          removed.length === 0 &&
          added.length > 0 &&
          added.every((node) => isInjectedAnimationSubtree(node));
        if (removed.length > 0 || (added.length > 0 && !onlyInjected)) {
          REST_SNAPSHOTS.delete(currentSvg);
          tryCapture(currentSvg);
        }
        continue;
      }
      if (!REST_SNAPSHOTS.has(currentSvg)) {
        tryCapture(currentSvg);
      }
    }
  });
  observer.observe(container, { childList: true, subtree: true });
  return () => observer.disconnect();
}

/**
 * 从预览容器取出与当前配置匹配、且已完成加载的官方 SVG。
 * 占位符、旧图标、风格或尺寸不匹配时抛出带中文说明的错误，避免导出占位/过期图。
 *
 * @param {import('react').RefObject<Element | null> | Element | null | undefined} previewRef
 * @param {Partial<import('./exportConfig.js').KubaiExportConfig> | null | undefined} config
 * @returns {SVGElement}
 */
export function getPreviewSvg(previewRef, config) {
  const container = resolvePreviewContainer(previewRef);
  if (!container || typeof container.querySelector !== 'function') {
    throw new Error('预览尚未就绪，请稍后重试。');
  }

  const svg = container.querySelector('svg');
  if (!svg) {
    const text = typeof container.textContent === 'string' ? container.textContent : '';
    if (text.includes('↻') || text.includes('加载失败')) {
      throw new Error('图标加载失败，请先在预览区重试加载。');
    }
    throw new Error('图标尚未加载完成，请稍后重试。');
  }

  const normalized = normalizeExportConfig(config);
  const classes = String(
    typeof svg.getAttribute === 'function' ? svg.getAttribute('class') ?? '' : ''
  )
    .split(/\s+/)
    .filter(Boolean);

  if (!classes.includes(`kubai-icon-${normalized.name}`)) {
    throw new Error('预览仍在更新为当前图标，请稍后重试。');
  }

  const isDuotone = classes.includes('kubai-duotone');
  const isLine = classes.includes('kubai-line');
  const styleMismatch =
    (normalized.styleType === 'duotone' && !isDuotone) ||
    (normalized.styleType !== 'duotone' && isDuotone) ||
    (normalized.styleType === 'line' && !isLine) ||
    (normalized.styleType !== 'line' && isLine);
  if (styleMismatch) {
    throw new Error('预览风格尚未更新，请稍后重试。');
  }

  for (const dimension of ['width', 'height']) {
    const attr = typeof svg.getAttribute === 'function' ? svg.getAttribute(dimension) : null;
    if (attr !== null && attr !== '') {
      const value = Number(attr);
      if (!Number.isFinite(value) || value !== normalized.size) {
        throw new Error('预览尺寸尚未更新，请稍后重试。');
      }
    }
  }

  const hasShape =
    typeof svg.querySelector === 'function' && Boolean(svg.querySelector(SHAPE_SELECTOR));
  if (!hasShape) {
    throw new Error('图标内容尚未就绪，请稍后重试。');
  }

  return svg;
}

/**
 * 将实时预览 SVG 序列化为独立静态 SVG 字符串。
 *
 * @param {SVGElement | Element} svgElement
 * @param {{
 *   size?: number,
 *   color?: string,
 *   vars?: Record<string, string>,
 *   getComputedStyle?: ((element: Element) => CSSStyleDeclaration) | null,
 *   serialize?: (node: Element) => string,
 *   XMLSerializer?: typeof XMLSerializer,
 * }} [options]
 * @returns {string}
 */
export function serializeStandaloneSvg(svgElement, options = {}) {
  if (!svgElement || typeof svgElement.cloneNode !== 'function') {
    throw new Error('未找到可导出的图标预览。');
  }

  const rawSize = Number(
    options.size ??
      (typeof svgElement.getAttribute === 'function' ? svgElement.getAttribute('width') : null) ??
      24
  );
  const size = Number.isFinite(rawSize) && rawSize > 0 ? rawSize : 24;
  const getComputedStyleFn =
    options.getComputedStyle !== undefined
      ? options.getComputedStyle
      : typeof globalThis !== 'undefined' && typeof globalThis.getComputedStyle === 'function'
        ? (element) => globalThis.getComputedStyle(element)
        : null;
  const fallbackVars = options.vars ?? {};
  const baseColor = options.color
    ? resolveCssColorExpression(options.color, {
        currentColor: DEFAULT_CURRENT_COLOR,
        vars: fallbackVars,
      })
    : null;

  const clone = svgElement.cloneNode(true);
  const originals = collectElements(svgElement);
  const clones = collectElements(clone);
  if (originals.length !== clones.length || clones.length === 0) {
    throw new Error('图标结构解析失败，请重试。');
  }

  const snapshot = REST_SNAPSHOTS.get(svgElement) ?? null;
  const lineRoot = isKubaiLineRoot(svgElement);
  const removals = [];
  let inheritedColor = baseColor ?? null;
  let rootColor = baseColor ?? null;
  for (let index = 0; index < originals.length; index += 1) {
    const original = originals[index];
    const cloneElement = clones[index];
    if (index > 0) {
      const restAttrs = snapshot?.attrs.get(original);
      if (restAttrs) {
        replaceAttributes(cloneElement, restAttrs);
      } else if (isInjectedClipElement(original)) {
        removals.push(cloneElement);
        continue;
      } else if (lineRoot) {
        sanitizeLineAnimationAttrs(original, cloneElement);
      }
    }
    const elementColor = resolveElementColors(
      original,
      cloneElement,
      getComputedStyleFn,
      inheritedColor,
      fallbackVars
    );
    inheritedColor = elementColor;
    if (index === 0) rootColor = elementColor;
  }
  for (const node of removals) removeCloneElement(node);

  const root = clone;
  root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  root.setAttribute('width', String(size));
  root.setAttribute('height', String(size));
  root.setAttribute('overflow', 'visible');

  const serialized = serializeNode(clone, options);
  let output = String(serialized ?? '').trim();
  if (!/^<svg\b/i.test(output)) {
    const svgIndex = output.search(/<svg\b/i);
    if (svgIndex === -1) throw new Error('图标序列化失败，请重试。');
    output = output.slice(svgIndex);
  }

  const openEnd = output.indexOf('>');
  if (openEnd === -1) throw new Error('图标序列化失败，请重试。');
  const openTag = output.slice(0, openEnd + 1);
  if (!/\sxmlns\s*=/.test(openTag)) {
    output = output.replace(/^<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  const fallbackColor = formatCssColor(rootColor || baseColor || DEFAULT_CURRENT_COLOR) || '#000000';
  output = output.replace(/\bcurrentColor\b/gi, fallbackColor);

  if (/\bvar\(\s*--/i.test(output) || /\bcolor-mix\(/i.test(output)) {
    throw new Error('存在未解析的 CSS 颜色变量，无法生成独立 SVG。');
  }
  if (!/<(?:path|rect|circle|ellipse|line|polyline|polygon|g|use)\b/i.test(output)) {
    throw new Error('图标内容为空，无法导出。');
  }

  return output;
}

/**
 * @param {Element} root
 * @returns {Element[]}
 */
function collectElements(root) {
  const list = [];
  if (!root) return list;
  list.push(root);
  if (typeof root.querySelectorAll === 'function') {
    for (const element of Array.from(root.querySelectorAll('*'))) list.push(element);
  } else {
    collectDescendants(root, list);
  }
  return list;
}

/**
 * @param {Element} node
 * @param {Element[]} out
 */
function collectDescendants(node, out) {
  const children = node?.childNodes ?? node?.children ?? [];
  for (const child of Array.from(children)) {
    if (child && typeof child.getAttribute === 'function') {
      out.push(child);
      collectDescendants(child, out);
    }
  }
}

/**
 * @param {Element} element
 * @param {((element: Element) => CSSStyleDeclaration) | null} fn
 * @returns {CSSStyleDeclaration | null}
 */
function getComputedFor(element, fn) {
  if (!fn) return null;
  try {
    return fn(element) || null;
  } catch {
    return null;
  }
}

/**
 * @param {CSSStyleDeclaration | null} cs
 * @returns {import('./exportColor.js').RgbaColor | null}
 */
function readComputedColor(cs) {
  if (!cs) return null;
  let value = '';
  try {
    if (typeof cs.color === 'string' && cs.color) value = cs.color;
    else if (typeof cs.getPropertyValue === 'function') value = cs.getPropertyValue('color');
  } catch {
    value = '';
  }
  value = String(value ?? '').trim();
  if (!value) return null;
  return parseCssColor(value) ?? resolveCssColorExpression(value, {});
}

/**
 * 解析 style 声明（忽略括号内部的分号）。
 *
 * @param {string} styleText
 * @returns {Array<{ prop: string, value: string }>}
 */
function parseStyleDeclarations(styleText) {
  const declarations = [];
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < styleText.length; index += 1) {
    const char = styleText[index];
    if (char === '(') depth += 1;
    else if (char === ')') depth = Math.max(0, depth - 1);
    else if (char === ';' && depth === 0) {
      parts.push(styleText.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(styleText.slice(start));
  for (const part of parts) {
    const colon = part.indexOf(':');
    if (colon === -1) continue;
    const prop = part.slice(0, colon).trim();
    const rawValue = part.slice(colon + 1).trim();
    if (!prop || !rawValue) continue;
    declarations.push({
      prop,
      value: rawValue.replace(/\s*!important\s*$/i, '').trim(),
    });
  }
  return declarations;
}

/**
 * 沿元素自身与祖先的内联 style 查找自定义属性（作为计算样式的回退）。
 *
 * @param {Element} element
 * @param {string} name
 * @returns {string}
 */
function lookupInlineCustomProperty(element, name) {
  let current = element;
  let depth = 0;
  while (current && depth < 64) {
    depth += 1;
    const styleText =
      typeof current.getAttribute === 'function' ? current.getAttribute('style') : null;
    if (styleText) {
      for (const declaration of parseStyleDeclarations(styleText)) {
        if (declaration.prop === name) return declaration.value.trim();
      }
    }
    current = current.parentElement ?? current.parentNode ?? null;
  }
  return '';
}

/**
 * 解析单个颜色属性值（style 声明或呈现属性）。
 *
 * @param {string} prop
 * @param {string} value
 * @param {import('./exportColor.js').ColorContext} context
 * @param {CSSStyleDeclaration | null} cs
 * @returns {string | null}
 */
function resolveColorProperty(prop, value, context, cs) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  const lower = raw.toLowerCase();
  if (lower === 'none' || /^url\(/i.test(raw)) return raw;
  if (lower === 'inherit' || lower === 'initial' || lower === 'unset' || lower === 'revert') {
    return null;
  }

  const parsed = resolveCssColorExpression(raw, context);
  if (parsed) return formatCssColor(parsed);

  if (cs) {
    let computed = '';
    try {
      computed =
        typeof cs.getPropertyValue === 'function' ? cs.getPropertyValue(prop) : '';
      if (!computed && typeof cs[prop] === 'string') computed = cs[prop];
      if (!computed) {
        const camel = prop.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
        if (typeof cs[camel] === 'string') computed = cs[camel];
      }
    } catch {
      computed = '';
    }
    computed = String(computed ?? '').trim();
    if (computed) {
      const lowerComputed = computed.toLowerCase();
      if (lowerComputed === 'none' || /^url\(/i.test(computed)) return computed;
      const parsedComputed = resolveCssColorExpression(computed, context);
      if (parsedComputed) return formatCssColor(parsedComputed);
    }
  }

  if (/currentcolor/i.test(raw)) return formatCssColor(context.currentColor);
  return null;
}

/**
 * 移除运行时类名、动画标记与事件属性。
 *
 * @param {Element} element
 */
function removeTransientAttributes(element) {
  if (typeof element.getAttributeNames === 'function') {
    for (const name of element.getAttributeNames()) {
      if (
        name === 'class' ||
        name === 'tabindex' ||
        name.startsWith('data-') ||
        /^on/i.test(name)
      ) {
        element.removeAttribute(name);
      }
    }
  } else {
    element.removeAttribute?.('class');
    element.removeAttribute?.('tabindex');
  }
}

/**
 * 解析单个元素上的颜色（style 与呈现属性），返回该元素的 currentColor。
 *
 * @param {Element} original
 * @param {Element} cloneElement
 * @param {((element: Element) => CSSStyleDeclaration) | null} getComputedStyleFn
 * @param {import('./exportColor.js').RgbaColor | null} inheritedColor
 * @param {Record<string, string>} fallbackVars
 * @returns {import('./exportColor.js').RgbaColor}
 */
function resolveElementColors(
  original,
  cloneElement,
  getComputedStyleFn,
  inheritedColor,
  fallbackVars
) {
  const cs = getComputedFor(original, getComputedStyleFn);
  const elementColor = readComputedColor(cs) ?? inheritedColor ?? DEFAULT_CURRENT_COLOR;
  const varCache = new Map();
  const getVar = (name) => {
    if (varCache.has(name)) return varCache.get(name);
    let value = '';
    if (cs && typeof cs.getPropertyValue === 'function') {
      try {
        value = cs.getPropertyValue(name).trim();
      } catch {
        value = '';
      }
    }
    if (!value) value = lookupInlineCustomProperty(original, name);
    if (!value && fallbackVars && typeof fallbackVars[name] === 'string') {
      value = fallbackVars[name].trim();
    }
    varCache.set(name, value);
    return value;
  };
  const context = { currentColor: elementColor, getVar };

  const styleText =
    typeof cloneElement.getAttribute === 'function' ? cloneElement.getAttribute('style') : null;
  if (styleText != null && styleText.trim()) {
    const declarations = parseStyleDeclarations(styleText);
    const next = [];
    for (const declaration of declarations) {
      const prop = declaration.prop.toLowerCase();
      if (prop.startsWith('--')) continue;
      if (COLOR_PROPERTIES.has(prop)) {
        const resolved = resolveColorProperty(prop, declaration.value, context, cs);
        if (resolved !== null && resolved !== '') {
          next.push(`${declaration.prop}: ${resolved}`);
        }
      } else {
        next.push(`${declaration.prop}: ${declaration.value}`);
      }
    }
    if (next.length > 0) cloneElement.setAttribute('style', next.join('; '));
    else cloneElement.removeAttribute('style');
  }

  for (const attr of COLOR_ATTRIBUTES) {
    const raw =
      typeof cloneElement.getAttribute === 'function' ? cloneElement.getAttribute(attr) : null;
    if (raw === null) continue;
    const resolved = resolveColorProperty(attr, raw, context, cs);
    if (resolved === null || resolved === '') cloneElement.removeAttribute(attr);
    else if (resolved !== raw) cloneElement.setAttribute(attr, resolved);
  }

  removeTransientAttributes(cloneElement);
  return elementColor;
}

/**
 * 用静止快照恢复克隆元素的属性（移除动画期间新增的临时属性）。
 *
 * @param {Element} element
 * @param {Map<string, string>} attrs
 */
function replaceAttributes(element, attrs) {
  if (typeof element.getAttributeNames === 'function') {
    for (const name of element.getAttributeNames()) element.removeAttribute(name);
  }
  for (const [name, value] of attrs) element.setAttribute(name, value);
}

/**
 * 无快照时的兜底清理：去掉线条动画运行时写入的 transform / dasharray / clip 等临时状态，
 * 同时保留 ghost 图层的静止隐藏（opacity="0"）与 authored 路径变换。
 *
 * @param {Element} original
 * @param {Element} cloneElement
 */
function sanitizeLineAnimationAttrs(original, cloneElement) {
  if (!original || typeof original.getAttribute !== 'function') return;
  if (original.getAttribute('data-l') === null) return;
  for (const attr of LINE_TRANSIENT_ATTRIBUTES) cloneElement.removeAttribute(attr);
  const opacity = cloneElement.getAttribute('opacity');
  if (opacity !== null && Number(opacity) !== 0) cloneElement.removeAttribute('opacity');
}

/**
 * @param {Element} node
 */
function removeCloneElement(node) {
  if (!node) return;
  const parent = node.parentNode ?? node.parentElement ?? null;
  if (parent && typeof parent.removeChild === 'function') parent.removeChild(node);
  else if (typeof node.remove === 'function') node.remove();
}

/**
 * @param {Element} node
 * @param {{ serialize?: (node: Element) => string, XMLSerializer?: typeof XMLSerializer }} options
 * @returns {string}
 */
function serializeNode(node, options) {
  if (typeof options.serialize === 'function') return options.serialize(node);
  const Serializer =
    options.XMLSerializer ??
    (typeof globalThis !== 'undefined' ? globalThis.XMLSerializer : undefined);
  if (typeof Serializer === 'function') {
    return new Serializer().serializeToString(node);
  }
  if (typeof node.outerHTML === 'string') return node.outerHTML;
  throw new Error('当前环境不支持 SVG 序列化。');
}
