/**
 * Kubai 导出用的 CSS 颜色解析工具（纯 JS，不依赖样式引擎）。
 *
 * 支持十六进制、rgb()/rgba()、hsl()/hsla()、color(srgb …)、常用 CSS 命名色、
 * `currentColor`、`var(--x, fallback)` 嵌套回退以及 `color-mix(in srgb, …)`。
 * 静态 SVG / 官方 JSX 需要独立可运行的颜色值，因此统一输出具体色值。
 */

/**
 * @typedef {{ r: number, g: number, b: number, a: number }} RgbaColor
 * @typedef {{ currentColor?: RgbaColor | string, vars?: Record<string, string>, getVar?: (name: string) => string }} ColorContext
 */

const NAMED_COLORS = {
  transparent: '#00000000',
  black: '#000000',
  silver: '#c0c0c0',
  gray: '#808080',
  grey: '#808080',
  white: '#ffffff',
  maroon: '#800000',
  red: '#ff0000',
  purple: '#800080',
  fuchsia: '#ff00ff',
  magenta: '#ff00ff',
  green: '#008000',
  lime: '#00ff00',
  olive: '#808000',
  yellow: '#ffff00',
  navy: '#000080',
  blue: '#0000ff',
  teal: '#008080',
  aqua: '#00ffff',
  cyan: '#00ffff',
  orange: '#ffa500',
  pink: '#ffc0cb',
  brown: '#a52a2a',
  gold: '#ffd700',
  indigo: '#4b0082',
  violet: '#ee82ee',
  coral: '#ff7f50',
  salmon: '#fa8072',
  tomato: '#ff6347',
  crimson: '#dc143c',
  khaki: '#f0e68c',
  lavender: '#e6e6fa',
  beige: '#f5f5dc',
  ivory: '#fffff0',
  linen: '#faf0e6',
  snow: '#fffafa',
  tan: '#d2b48c',
  turquoise: '#40e0d0',
  orchid: '#da70d6',
  plum: '#dda0dd',
  skyblue: '#87ceeb',
  steelblue: '#4682b4',
  royalblue: '#4169e1',
  slategray: '#708090',
  slategrey: '#708090',
  darkgray: '#a9a9a9',
  darkgrey: '#a9a9a9',
  lightgray: '#d3d3d3',
  lightgrey: '#d3d3d3',
  dimgray: '#696969',
  dimgrey: '#696969',
  whitesmoke: '#f5f5f5',
  gainsboro: '#dcdcdc',
  rebeccapurple: '#663399',
  seagreen: '#2e8b57',
  forestgreen: '#228b22',
  limegreen: '#32cd32',
  springgreen: '#00ff7f',
  mediumseagreen: '#3cb371',
  dodgerblue: '#1e90ff',
  deepskyblue: '#00bfff',
  cornflowerblue: '#6495ed',
  midnightblue: '#191970',
  darkblue: '#00008b',
  darkgreen: '#006400',
  darkred: '#8b0000',
  darkorange: '#ff8c00',
  darkviolet: '#9400d3',
  deeppink: '#ff1493',
  hotpink: '#ff69b4',
  lightpink: '#ffb6c1',
  palegoldenrod: '#eee8aa',
  peachpuff: '#ffdab9',
  peru: '#cd853f',
  sienna: '#a0522d',
  chocolate: '#d2691e',
  firebrick: '#b22222',
  indianred: '#cd5c5c',
  rosybrown: '#bc8f8f',
  lightcoral: '#f08080',
  lightblue: '#add8e6',
  lightcyan: '#e0ffff',
  lightgreen: '#90ee90',
  lightyellow: '#ffffe0',
};

const DEFAULT_CURRENT_COLOR = Object.freeze({ r: 0, g: 0, b: 0, a: 1 });

/**
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * 按顶层分隔符切分（忽略括号内部的分隔符）。
 *
 * @param {string} text
 * @param {string} delimiter 单字符分隔符
 * @returns {string[]}
 */
function splitTopLevel(text, delimiter) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '(') depth += 1;
    else if (char === ')') depth = Math.max(0, depth - 1);
    else if (char === delimiter && depth === 0) {
      parts.push(text.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}

/**
 * 按顶层空白切分。
 *
 * @param {string} text
 * @returns {string[]}
 */
function splitWhitespaceTopLevel(text) {
  const tokens = [];
  let depth = 0;
  let current = '';
  for (const char of text) {
    if (char === '(') depth += 1;
    else if (char === ')') depth = Math.max(0, depth - 1);
    if (/\s/.test(char) && depth === 0) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += char;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

/**
 * 找到与 openIndex 处 `(` 匹配的 `)`。
 *
 * @param {string} text
 * @param {number} openIndex
 * @returns {number}
 */
function findMatchingParen(text, openIndex) {
  let depth = 0;
  for (let index = openIndex; index < text.length; index += 1) {
    if (text[index] === '(') depth += 1;
    else if (text[index] === ')') {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

/**
 * @param {string} token
 * @param {number} scale
 * @returns {number | null}
 */
function parseColorChannel(token, scale = 255) {
  const text = token.trim();
  if (!text) return null;
  if (text.endsWith('%')) {
    const value = Number.parseFloat(text.slice(0, -1));
    return Number.isFinite(value) ? clamp((value / 100) * scale, 0, scale) : null;
  }
  const value = Number.parseFloat(text);
  return Number.isFinite(value) ? clamp(value, 0, scale) : null;
}

/**
 * @param {string} token
 * @returns {number | null}
 */
function parseAlpha(token) {
  if (token === undefined || token === null) return 1;
  const text = String(token).trim();
  if (!text) return 1;
  if (text.endsWith('%')) {
    const value = Number.parseFloat(text.slice(0, -1));
    return Number.isFinite(value) ? clamp(value / 100, 0, 1) : null;
  }
  const value = Number.parseFloat(text);
  return Number.isFinite(value) ? clamp(value, 0, 1) : null;
}

/**
 * @param {number} hue
 * @param {number} saturation 0..1
 * @param {number} lightness 0..1
 * @returns {{ r: number, g: number, b: number }}
 */
function hslToRgb(hue, saturation, lightness) {
  const h = ((hue % 360) + 360) % 360;
  const s = clamp(saturation, 0, 1);
  const l = clamp(lightness, 0, 1);
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const x = chroma * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - chroma / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [chroma, x, 0];
  else if (h < 120) [r, g, b] = [x, chroma, 0];
  else if (h < 180) [r, g, b] = [0, chroma, x];
  else if (h < 240) [r, g, b] = [0, x, chroma];
  else if (h < 300) [r, g, b] = [x, 0, chroma];
  else [r, g, b] = [chroma, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

/**
 * 解析单个 CSS 颜色（不含 var / color-mix / currentColor）。
 *
 * @param {unknown} input
 * @returns {RgbaColor | null}
 */
export function parseCssColor(input) {
  if (typeof input !== 'string') return null;
  let value = input.trim().toLowerCase();
  if (!value) return null;

  if (Object.hasOwn(NAMED_COLORS, value)) {
    value = NAMED_COLORS[value];
  }

  if (value.startsWith('#')) {
    const hex = value.slice(1);
    if (![3, 4, 6, 8].includes(hex.length) || !/^[0-9a-f]+$/.test(hex)) return null;
    const expanded =
      hex.length <= 4
        ? hex
            .split('')
            .map((char) => char + char)
            .join('')
        : hex;
    const r = Number.parseInt(expanded.slice(0, 2), 16);
    const g = Number.parseInt(expanded.slice(2, 4), 16);
    const b = Number.parseInt(expanded.slice(4, 6), 16);
    const a = expanded.length === 8 ? Number.parseInt(expanded.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  const rgbMatch = /^rgba?\(\s*([^)]*)\)$/.exec(value);
  if (rgbMatch) {
    const inner = rgbMatch[1];
    const slashParts = splitTopLevel(inner, '/');
    if (slashParts.length > 2) return null;
    const colorPart = slashParts[0];
    let alphaToken = slashParts.length === 2 ? slashParts[1] : undefined;
    let tokens = splitTopLevel(colorPart, ',');
    if (tokens.length === 1) tokens = splitWhitespaceTopLevel(colorPart);
    tokens = tokens.map((token) => token.trim()).filter(Boolean);
    if (tokens.length === 4 && alphaToken === undefined) {
      alphaToken = tokens[3];
      tokens = tokens.slice(0, 3);
    }
    if (tokens.length !== 3) return null;
    const r = parseColorChannel(tokens[0]);
    const g = parseColorChannel(tokens[1]);
    const b = parseColorChannel(tokens[2]);
    const a = parseAlpha(alphaToken);
    if (r === null || g === null || b === null || a === null) return null;
    return { r, g, b, a };
  }

  const hslMatch = /^hsla?\(\s*([^)]*)\)$/.exec(value);
  if (hslMatch) {
    const inner = hslMatch[1];
    const slashParts = splitTopLevel(inner, '/');
    if (slashParts.length > 2) return null;
    const colorPart = slashParts[0];
    let alphaToken = slashParts.length === 2 ? slashParts[1] : undefined;
    let tokens = splitTopLevel(colorPart, ',');
    if (tokens.length === 1) tokens = splitWhitespaceTopLevel(colorPart);
    tokens = tokens.map((token) => token.trim()).filter(Boolean);
    if (tokens.length === 4 && alphaToken === undefined) {
      alphaToken = tokens[3];
      tokens = tokens.slice(0, 3);
    }
    if (tokens.length !== 3) return null;
    const hueText = tokens[0].replace(/deg$/i, '');
    const hue = Number.parseFloat(hueText);
    const saturationText = tokens[1];
    const lightnessText = tokens[2];
    const saturation = saturationText.endsWith('%')
      ? Number.parseFloat(saturationText.slice(0, -1)) / 100
      : Number.parseFloat(saturationText) / 100;
    const lightness = lightnessText.endsWith('%')
      ? Number.parseFloat(lightnessText.slice(0, -1)) / 100
      : Number.parseFloat(lightnessText) / 100;
    const alpha = parseAlpha(alphaToken);
    if (
      !Number.isFinite(hue) ||
      !Number.isFinite(saturation) ||
      !Number.isFinite(lightness) ||
      alpha === null
    ) {
      return null;
    }
    const rgb = hslToRgb(hue, saturation, lightness);
    return { ...rgb, a: alpha };
  }

  const colorFnMatch = /^color\(\s*srgb\s+([^)]*)\)$/.exec(value);
  if (colorFnMatch) {
    const inner = colorFnMatch[1];
    const slashParts = splitTopLevel(inner, '/');
    if (slashParts.length > 2) return null;
    const tokens = splitWhitespaceTopLevel(slashParts[0]).filter(Boolean);
    if (tokens.length !== 3) return null;
    const channels = tokens.map((token) => {
      if (token.endsWith('%')) {
        const value = Number.parseFloat(token.slice(0, -1));
        return Number.isFinite(value) ? clamp((value / 100) * 255, 0, 255) : null;
      }
      const value = Number.parseFloat(token);
      return Number.isFinite(value) ? clamp(value * 255, 0, 255) : null;
    });
    const alpha = parseAlpha(slashParts.length === 2 ? slashParts[1] : undefined);
    if (channels.some((channel) => channel === null) || alpha === null) return null;
    return { r: channels[0], g: channels[1], b: channels[2], a: alpha };
  }

  return null;
}

/**
 * 将 RGBA 对象格式化为独立的 CSS 色值（不透明输出小写 hex，透明输出 rgba）。
 *
 * @param {RgbaColor | null | undefined} color
 * @returns {string}
 */
export function formatCssColor(color) {
  if (!color) return '';
  const r = Math.round(clamp(color.r, 0, 255));
  const g = Math.round(clamp(color.g, 0, 255));
  const b = Math.round(clamp(color.b, 0, 255));
  const a = clamp(color.a ?? 1, 0, 1);
  if (a >= 0.999) {
    return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
  }
  const alpha = Number(a.toFixed(3));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * 在 sRGB 空间按权重混合两个颜色（alpha 采用预乘插值）。
 *
 * @param {RgbaColor} color1
 * @param {RgbaColor} color2
 * @param {number} weight1 0..1
 * @returns {RgbaColor}
 */
export function mixSrgbColors(color1, color2, weight1) {
  const w1 = clamp(weight1, 0, 1);
  const w2 = 1 - w1;
  const a1 = color1.a * w1;
  const a2 = color2.a * w2;
  const alpha = a1 + a2;
  if (alpha <= 0) return { r: 0, g: 0, b: 0, a: 0 };
  return {
    r: (color1.r * a1 + color2.r * a2) / alpha,
    g: (color1.g * a1 + color2.g * a2) / alpha,
    b: (color1.b * a1 + color2.b * a2) / alpha,
    a: alpha,
  };
}

/**
 * @param {string} name
 * @param {ColorContext} context
 * @returns {string}
 */
function lookupVar(name, context) {
  if (context && typeof context.getVar === 'function') {
    try {
      const value = context.getVar(name);
      if (typeof value === 'string' && value.trim()) return value.trim();
    } catch {
      // 忽略读取异常，继续使用静态回退表
    }
  }
  const vars = context && context.vars;
  if (vars && typeof vars[name] === 'string' && vars[name].trim()) return vars[name].trim();
  return '';
}

/**
 * 递归替换表达式中的 `var(--name, fallback)`。
 *
 * @param {string} expression
 * @param {ColorContext} context
 * @param {number} depth
 * @returns {string | null}
 */
function substituteVars(expression, context, depth) {
  if (depth > 20) return null;
  let text = expression;
  for (let guard = 0; guard < 64; guard += 1) {
    const match = /var\(/i.exec(text);
    if (!match) return text;
    const start = match.index;
    const open = start + 3;
    const close = findMatchingParen(text, open);
    if (close === -1) return null;
    const inner = text.slice(open + 1, close);
    const parts = splitTopLevel(inner, ',');
    const name = parts[0].trim();
    const fallback = parts.length > 1 ? parts.slice(1).join(',').trim() : '';
    if (!name.startsWith('--')) return null;
    let value = lookupVar(name, context);
    if (value && /^(?:initial|inherit|unset|revert|revert-layer)$/i.test(value)) value = '';
    if (!value && fallback) value = fallback;
    if (!value) return null;
    const resolvedValue = substituteVars(value, context, depth + 1);
    if (resolvedValue === null) return null;
    text = `${text.slice(0, start)}${resolvedValue}${text.slice(close + 1)}`;
  }
  return null;
}

/**
 * @param {string} inner
 * @param {ColorContext} context
 * @param {number} depth
 * @returns {RgbaColor | null}
 */
function resolveColorMix(inner, context, depth) {
  const head = /^\s*in\s+srgb\s*,/i.exec(inner);
  if (!head) return null;
  const rest = inner.slice(head[0].length);
  const parts = splitTopLevel(rest, ',');
  if (parts.length !== 2) return null;

  const parsePart = (raw) => {
    const text = raw.trim();
    if (!text) return null;
    const percentMatch = /\s+([0-9]*\.?[0-9]+)%\s*$/.exec(text);
    let percent = null;
    let colorText = text;
    if (percentMatch) {
      percent = Number(percentMatch[1]);
      colorText = text.slice(0, percentMatch.index).trim();
    }
    if (!Number.isFinite(percent ?? 0)) return null;
    const color = resolveCssColorExpression(colorText, context, depth + 1);
    if (!color) return null;
    return { color, percent };
  };

  const first = parsePart(parts[0]);
  const second = parsePart(parts[1]);
  if (!first || !second) return null;

  let p1 = first.percent;
  let p2 = second.percent;
  if (p1 === null && p2 === null) {
    p1 = 50;
    p2 = 50;
  } else if (p1 === null) {
    p1 = 100 - p2;
  } else if (p2 === null) {
    p2 = 100 - p1;
  }
  if (p1 < 0 || p2 < 0 || p1 + p2 <= 0) return null;

  const total = p1 + p2;
  const w1 = p1 / total;
  const w2 = p2 / total;
  const alphaScale = total < 100 ? total / 100 : 1;
  const a1 = first.color.a * w1;
  const a2 = second.color.a * w2;
  const combined = a1 + a2;
  if (combined <= 0) return { r: 0, g: 0, b: 0, a: 0 };
  return {
    r: (first.color.r * a1 + second.color.r * a2) / combined,
    g: (first.color.g * a1 + second.color.g * a2) / combined,
    b: (first.color.b * a1 + second.color.b * a2) / combined,
    a: combined * alphaScale,
  };
}

/**
 * 解析颜色表达式（支持 currentColor、var()、color-mix(in srgb) 与普通 CSS 颜色）。
 *
 * @param {unknown} input
 * @param {ColorContext} [context]
 * @param {number} [depth]
 * @returns {RgbaColor | null}
 */
export function resolveCssColorExpression(input, context = {}, depth = 0) {
  if (depth > 24 || typeof input !== 'string') return null;
  const text = input.trim();
  if (!text) return null;

  if (/^currentcolor$/i.test(text)) {
    const current = context.currentColor;
    if (!current) return { ...DEFAULT_CURRENT_COLOR };
    if (typeof current === 'string') {
      return resolveCssColorExpression(current, { ...context, currentColor: undefined }, depth + 1);
    }
    return { ...current };
  }

  if (/var\(/i.test(text)) {
    const substituted = substituteVars(text, context, depth);
    if (substituted === null) return null;
    if (substituted.trim() === text) return null;
    return resolveCssColorExpression(substituted, context, depth + 1);
  }

  if (/^color-mix\(/i.test(text)) {
    const open = text.indexOf('(');
    const close = findMatchingParen(text, open);
    if (close !== text.length - 1) return null;
    return resolveColorMix(text.slice(open + 1, close), context, depth);
  }

  return parseCssColor(text);
}

/**
 * 为导出解析配置颜色：浏览器里先用隐藏探针解析 CSS 变量/主题色，
 * 纯逻辑环境退回到颜色表达式解析；无法解析时保留原始字符串。
 *
 * @param {unknown} rawColor
 * @param {{ document?: Document | null, window?: Window | null, currentColor?: RgbaColor, vars?: Record<string, string> }} [env]
 * @returns {string} `currentColor`、具体色值或原始回退值
 */
export function resolveCssColorForExport(rawColor, env = {}) {
  const raw = String(rawColor ?? '').trim();
  if (!raw) return '';
  if (/^currentcolor$/i.test(raw)) return 'currentColor';

  const doc = env.document ?? (typeof document !== 'undefined' ? document : null);
  const win = env.window ?? (typeof window !== 'undefined' ? window : null);
  const baseContext = {
    currentColor: env.currentColor ?? DEFAULT_CURRENT_COLOR,
    vars: env.vars ?? {},
  };

  // 先用纯解析器处理常见 CSS 颜色、var() 与 color-mix()，避免渲染期间改 DOM。
  const rootVars = {};
  let rootStyle = null;
  if (doc && win && doc.documentElement) {
    try {
      rootStyle = win.getComputedStyle(doc.documentElement);
    } catch {
      rootStyle = null;
    }
  }
  const pureContext = {
    ...baseContext,
    getVar: (name) => {
      if (rootVars[name] !== undefined) return rootVars[name];
      let value = '';
      if (rootStyle && typeof rootStyle.getPropertyValue === 'function') {
        try {
          value = rootStyle.getPropertyValue(name).trim();
        } catch {
          value = '';
        }
      }
      if (!value && baseContext.vars && typeof baseContext.vars[name] === 'string') {
        value = baseContext.vars[name].trim();
      }
      rootVars[name] = value;
      return value;
    },
  };
  const parsed = resolveCssColorExpression(raw, pureContext);
  if (parsed) return formatCssColor(parsed);

  // 浏览器支持但纯解析器不认识的 CSS 颜色函数，用隐藏探针兜底。
  if (doc && win && doc.body && typeof doc.createElement === 'function') {
    const probe = doc.createElement('span');
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    probe.style.pointerEvents = 'none';
    probe.style.color = raw;
    if (probe.style.color) {
      try {
        doc.body.appendChild(probe);
        const computed = win.getComputedStyle(probe).color;
        const probeColor = parseCssColor(computed);
        if (probeColor) return formatCssColor(probeColor);
      } catch {
        // 探针失败时保留原始字符串
      } finally {
        probe.remove?.();
      }
    }
  }

  return raw;
}
