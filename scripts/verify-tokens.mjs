#!/usr/bin/env node
/**
 * My Design System - Standalone Template Token & Guardrail Verifier
 *
 * 用法：
 *   node scripts/verify-tokens.mjs                 # 源码级校验（默认，npm run verify:tokens）
 *   node scripts/verify-tokens.mjs --runtime <json> # 浏览器运行时采样复核
 *
 * 默认校验：
 * 1. JS 单一数据源 Token 与 tokens.css 全量声明的一致性（46 项镜像 Token）。
 * 2. `--ds-*` 前缀隔离、`:root` / `.dark` 作用域与重复声明。
 * 3. `src/design-system/patterns/` 业务文案隔离。
 * 4. 文档核心消费端样式校验：颜色、圆角、字号、间距不得写死，不得使用默认 Tailwind 尺度。
 *
 * 运行时 JSON 结构（--runtime）：
 * {
 *   "dashboardRootVars": { "--background": "#ffffff", ... }, // 必填，需覆盖 46 项镜像 Token
 *   "computedChecks": [
 *     { "selector": ".dashboard-root", "property": "color", "actual": "#18181b", "tokenPath": "colors.text.primary" }
 *   ]
 * }
 * `actual` 与 `tokenPath` 解析值按统一规则比较（#fff 等价 #ffffff，rgb() 等价十六进制），
 * 缺项、漂移、结构错误一律以非零退出码结束。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  ALL_DASHBOARD_MIRROR_MAPS,
  DESIGN_TOKENS,
  getTokenByPath,
} from '../src/design-system/tokens/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const TOKENS_CSS_PATH = path.join(ROOT, 'src', 'design-system', 'tokens', 'tokens.css');
const PATTERNS_DIR = path.join(ROOT, 'src', 'design-system', 'patterns');

const FORBIDDEN_PATTERN_COPY = [
  '总销售额',
  '总订单数',
  '总利润',
  '收藏额',
  '总收入',
  '周报概览',
  '每周动态',
  '月度营销活动状态',
  '社交访客',
  '邮件发送',
  '已退订',
  '总收益',
  '总营收',
  '成功支付',
  '退款',
  '面向商业精英',
  '品牌设计',
  '营销推广',
  '网站开发',
  '应用开发',
  '立即支付',
  '车辆状况',
  '故障停用',
  '报废',
  '24 辆车',
  '182 项任务',
  '每日客户',
  '$13.4k',
  '155K',
  '$89.34k',
  '$1,200',
  '7.58k',
  'shadcn/studio',
];

/**
 * 本轮纳入样式写死校验的文档核心消费端文件。
 * 冻结目录（backup/、public/、docs/cases/）与 src/styles/dashboard.css 一律不扫描。
 * 其余示例板块仍含旧版样式，留待各自负责人整理后再逐个纳入。
 * @type {string[]}
 */
export const CONSUMER_STYLE_FILES = [
  'src/playground/DocsLayout.jsx',
  'src/playground/CasePreviewDialog.jsx',
  'src/design-system/patterns/FloatingSidebar.jsx',
  'src/playground/ComponentPreviewBox.jsx',
  'src/playground/DocSearch.jsx',
  'src/playground/StudioFrame.jsx',
  'src/playground/sections/PrinciplesSection.jsx',
  'src/playground/sections/ComponentsSection.jsx',
  'src/playground/sections/HomeSection.jsx',
  'src/playground/sections/LabSection.jsx',
  'src/playground/PaletteSculpture.jsx',
  'src/playground/CrystalStage.jsx',
  'src/playground/sections/TemplatesSection.jsx',
  'src/playground/sections/TypographySection.jsx',
  'src/playground/sections/PrimitivesSection.jsx',
  'src/playground/sections/PatternsSection.jsx',
  'src/playground/sections/ChartsSection.jsx',
  'src/playground/sections/MotionSection.jsx',
  'src/playground/sections/BackgroundStudioSection.jsx',
  'src/playground/sections/MorphIconStudioSection.jsx',
];

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

/**
 * 去掉 JS/JSX 注释，避免注释里的历史像素说明误报。
 * @param {string} content
 */
export function stripJsComments(content) {
  return content
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');
}

/**
 * 颜色统一化：3 位十六进制展开、6 位小写、不透明 rgb()/rgba() 转十六进制。
 * @param {string | number | null | undefined} raw
 * @returns {string}
 */
export function normalizeColorValue(raw) {
  const val = String(raw).trim();
  const rgb = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(val);
  if (rgb) {
    const alpha = rgb[4] === undefined ? 1 : Number(rgb[4]);
    if (alpha !== 1) return val.replace(/\s*,\s*/g, ', ');
    const hex = rgb
      .slice(1, 4)
      .map((channel) => Math.round(Number(channel)).toString(16).padStart(2, '0'))
      .join('');
    return `#${hex}`;
  }
  if (/^#[0-9a-fA-F]{3}$/.test(val)) {
    return `#${val[1]}${val[1]}${val[2]}${val[2]}${val[3]}${val[3]}`.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{6}$/.test(val)) return val.toLowerCase();
  return val;
}

export function normalizeValue(raw) {
  if (raw == null) return '';
  const val = normalizeColorValue(String(raw).trim().replace(/;$/, '').trim());
  return val.replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ');
}

function parseTopLevelCssBlocks(cssContent) {
  const cleaned = stripCssComments(cssContent);
  const blocks = [];
  let i = 0;
  const len = cleaned.length;
  while (i < len) {
    const openIdx = cleaned.indexOf('{', i);
    if (openIdx === -1) break;
    const selector = cleaned.slice(i, openIdx).trim();
    let depth = 1;
    let j = openIdx + 1;
    while (j < len && depth > 0) {
      if (cleaned[j] === '{') depth++;
      else if (cleaned[j] === '}') depth--;
      j++;
    }
    const body = cleaned.slice(openIdx + 1, j - 1);
    blocks.push({ selector, body });
    i = j;
  }
  return blocks;
}

function extractVarsFromBody(body) {
  const entries = [];
  const propRegex = /(--[a-zA-Z0-9-_]+)\s*:\s*([^;]+);/g;
  let match;
  while ((match = propRegex.exec(body)) !== null) {
    entries.push({ name: match[1].trim(), value: match[2].trim() });
  }
  return entries;
}

/*
 * 消费端样式规则。
 * 说明：
 * - 间距只拦截默认 Tailwind 数值尺度（如 p-4 / mt-2 / gap-1.5 / size-4），
 *   `*-0`（无间距）、`w-1/2` 之类结构性比例、`inset-0` 等布局类一律豁免。
 * - 圆角拦截 bare `rounded`、方向变体、`rounded-sm|md|lg|xl|2xl|3xl` 与 `rounded-full`；
 *   `rounded-none` 表示无圆角，与 `*-0` 一致豁免。
 * - 字号拦截默认尺度与含 px/rem/em 的任意值；用 --ds-font-* 变量绑定任意值字号的写法合法。
 * - 颜色拦截十六进制、rgb()/hsl() 与 Tailwind 调色板类名。
 */
const SPACING_SCALE_RE =
  /(?<![\w-])(?:-?(?:p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|right|bottom|left|size|w|h|min-w|min-h|max-w|max-h|basis))-([0-9]+(?:\.[0-9]+)?)(?![\w/.:[])/g;
const RADIUS_SCALE_RE =
  /(?<![\w-])rounded(?:-(?:t|r|b|l|s|e|tl|tr|br|bl|ss|se|ee))?(?:-(?:sm|md|lg|xl|2xl|3xl|full))?(?![\w-])/g;
const FONT_SCALE_RE = /(?<![\w-])text-(?:xs|sm|base|lg|xl|2xl|3xl|4xl|5xl)(?![\w-])/g;
// 任意值里带 px/rem/em 的字面长度：p-[12px] / rounded-[12px] / text-[15px] / max-h-[300px]
const ARBITRARY_LENGTH_RE = /(?<![\w-])[\w-]*-\[[^\]]*\d+(?:\.\d+)?(?:px|rem|em)[^\]]*\]/g;
// 内联 fontSize / padding / borderRadius 直接写死数值或像素
const INLINE_LENGTH_RE =
  /(?<![\w$])(?:fontSize|padding|paddingTop|paddingRight|paddingBottom|paddingLeft|paddingInline|paddingBlock|borderRadius)\s*:\s*([^,}\n]+)/g;
const COLOR_RE =
  /#[0-9a-fA-F]{3,8}(?![\w-])|\b(?:rgba?|hsla?)\s*\(|(?<![\w-])(?:bg|text|border|ring|fill|stroke|from|via|to|outline)-(?:white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-(?:50|[1-9]00|950))?(?![\w-])/g;

/**
 * 扫描消费端样式写死问题。
 * @param {Array<{ file: string, content: string }>} entries
 * @returns {string[]} 违规描述（空数组表示通过）
 */
export function scanConsumerStyles(entries) {
  const errors = [];
  for (const { file, content } of entries) {
    const cleaned = stripJsComments(content);
    const lines = cleaned.split('\n');
    lines.forEach((line, index) => {
      const found = [];
      for (const match of line.matchAll(SPACING_SCALE_RE)) {
        if (match[1] === '0') continue;
        found.push(`默认 Tailwind 间距尺度 "${match[0]}"`);
      }
      for (const match of line.matchAll(RADIUS_SCALE_RE)) found.push(`默认 Tailwind 圆角尺度 "${match[0]}"`);
      for (const match of line.matchAll(FONT_SCALE_RE)) found.push(`默认 Tailwind 字号尺度 "${match[0]}"`);
      for (const match of line.matchAll(ARBITRARY_LENGTH_RE)) found.push(`写死长度像素值 "${match[0]}"`);
      for (const match of line.matchAll(COLOR_RE)) found.push(`写死颜色 "${match[0]}"`);
      for (const match of line.matchAll(INLINE_LENGTH_RE)) {
        const value = match[1].trim();
        if (/var\(--ds-/.test(value)) continue;
        if (/^['"]?0['"]?$/.test(value)) continue;
        if (!/\d/.test(value)) continue;
        found.push(`写死内联长度 "${match[0].trim()}"`);
      }
      for (const issue of found) {
        errors.push(`[Consumer Style] ${file}:${index + 1} ${issue}`);
      }
    });
  }
  return errors;
}

/**
 * 读取并校验必检消费端文件；缺失必检源视为失败，不静默跳过。
 * @param {string[]} [files]
 * @param {string} [root]
 * @returns {{ errors: string[], checked: number }}
 */
export function scanConsumerFiles(files = CONSUMER_STYLE_FILES, root = ROOT) {
  const errors = [];
  const entries = [];
  for (const rel of files) {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) {
      errors.push(`[Consumer Guard] 缺少必检文件：${rel}`);
      continue;
    }
    entries.push({ file: rel, content: fs.readFileSync(abs, 'utf8') });
  }
  if (entries.length === 0) errors.push('[Consumer Guard] 未找到任何必检消费端文件');
  errors.push(...scanConsumerStyles(entries));
  return { errors, checked: entries.length };
}

/**
 * 运行时采样校验（--runtime）。
 * @param {unknown} payload 已解析的 JSON
 * @returns {{ errors: string[], checks: string[] }}
 */
export function verifyRuntime(payload) {
  const errors = [];
  const checks = [];

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { errors: ['[Runtime Invalid] JSON 顶层必须是对象'], checks };
  }

  const vars = payload.dashboardRootVars;
  const computed = payload.computedChecks;

  if (!vars || typeof vars !== 'object' || Array.isArray(vars)) {
    errors.push('[Runtime Invalid] dashboardRootVars 必须是对象');
  }
  if (!Array.isArray(computed) || computed.length === 0) {
    errors.push('[Runtime Invalid] computedChecks 必须是非空数组');
  }

  const varsMap = vars && typeof vars === 'object' && !Array.isArray(vars) ? vars : {};
  let covered = 0;
  for (const entry of ALL_DASHBOARD_MIRROR_MAPS) {
    const raw = varsMap[entry.dashboardVar];
    if (raw === undefined || raw === null || String(raw).trim() === '') {
      errors.push(
        `[Runtime Missing Var] ${entry.dashboardVar}（${entry.dsVar}）未在 dashboardRootVars 中采样`
      );
      continue;
    }
    covered += 1;
    if (normalizeValue(raw) !== normalizeValue(entry.value)) {
      errors.push(
        `[Runtime Var Drift] ${entry.dashboardVar}: expected "${entry.value}", got "${raw}"`
      );
    }
  }
  checks.push(
    `Runtime dashboardRootVars coverage (${covered}/${ALL_DASHBOARD_MIRROR_MAPS.length})`
  );

  if (Array.isArray(computed) && computed.length > 0) {
    computed.forEach((item, index) => {
      const label = `computedChecks[${index}]`;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(`[Runtime Invalid] ${label} 必须是对象`);
        return;
      }
      const fields = ['selector', 'property', 'actual', 'tokenPath'];
      let complete = true;
      for (const field of fields) {
        if (typeof item[field] !== 'string' || item[field].trim() === '') {
          errors.push(`[Runtime Invalid] ${label}.${field} 不能为空`);
          complete = false;
        }
      }
      if (!complete) return;

      const expected = getTokenByPath(item.tokenPath.trim());
      if (expected === undefined) {
        errors.push(
          `[Runtime Invalid TokenPath] ${label}.tokenPath "${item.tokenPath}" 无法从 DESIGN_TOKENS 解析`
        );
        return;
      }
      if (normalizeValue(item.actual) !== normalizeValue(expected)) {
        errors.push(
          `[Runtime Drift] ${label} ${item.selector} { ${item.property} }: expected "${expected}", got "${item.actual}"`
        );
      }
    });
    checks.push(`Runtime computedChecks (${computed.length} 项)`);
  }

  return { errors, checks };
}

/**
 * 源码级校验（JS Token / tokens.css / 业务文案隔离 / 消费端样式）。
 * @returns {{ errors: string[], checks: string[] }}
 */
export function verifyTokenSources() {
  const errors = [];
  const checks = [];

  const tokensCss = fs.readFileSync(TOKENS_CSS_PATH, 'utf8');
  const blocks = parseTopLevelCssBlocks(tokensCss);
  const dsVars = new Map();
  const darkVars = new Map();
  let rootBlockCount = 0;

  for (const block of blocks) {
    const selectors = block.selector.split(',').map((s) => s.trim());
    const isRoot = selectors.includes(':root');
    const isDark = selectors.includes('.dark');
    if (isRoot) rootBlockCount++;

    for (const { name, value } of extractVarsFromBody(block.body)) {
      if (!name.startsWith('--ds-')) {
        errors.push(`[Prefix Violation] tokens.css (${block.selector}) defines non-"--ds-" variable "${name}"`);
      }
      if (!isRoot && !isDark) {
        errors.push(`[Scope Violation] tokens.css defines "${name}" outside :root/.dark (${block.selector})`);
        continue;
      }
      if (isRoot) {
        if (dsVars.has(name)) {
          errors.push(`[Duplicate Token Declaration] tokens.css :root redeclares "${name}"`);
        }
        dsVars.set(name, value);
      } else if (isDark) {
        if (darkVars.has(name)) {
          errors.push(`[Duplicate Token Declaration] tokens.css .dark redeclares "${name}"`);
        }
        darkVars.set(name, value);
      }
    }
  }

  for (const name of darkVars.keys()) {
    if (!dsVars.has(name)) {
      errors.push(`[Orphan Dark Token] tokens.css .dark defines "${name}" which does not exist in :root`);
    }
  }

  if (rootBlockCount === 0) {
    errors.push('[Missing :root] tokens.css does not define a :root block');
  }

  for (const entry of ALL_DASHBOARD_MIRROR_MAPS) {
    const jsResolved = getTokenByPath(entry.tokenPath);
    if (normalizeValue(jsResolved) !== normalizeValue(entry.value)) {
      errors.push(`[JS Path Mismatch] ${entry.tokenPath}: "${jsResolved}" != "${entry.value}"`);
    }
    if (!dsVars.has(entry.dsVar)) {
      errors.push(`[Missing in tokens.css] ${entry.dsVar} (expected "${entry.value}")`);
    } else if (normalizeValue(dsVars.get(entry.dsVar)) !== normalizeValue(entry.value)) {
      errors.push(`[tokens.css Drift] ${entry.dsVar}: expected "${entry.value}", got "${dsVars.get(entry.dsVar)}"`);
    }
  }
  checks.push(`Core token JS <-> CSS parity (${ALL_DASHBOARD_MIRROR_MAPS.length} tokens)`);
  checks.push(`tokens.css --ds-* prefix & uniqueness audit (${dsVars.size} vars)`);

  if (fs.existsSync(PATTERNS_DIR)) {
    const patternFiles = fs.readdirSync(PATTERNS_DIR).filter((f) => /\.(js|jsx)$/.test(f));
    for (const file of patternFiles) {
      const content = fs.readFileSync(path.join(PATTERNS_DIR, file), 'utf8');
      for (const phrase of FORBIDDEN_PATTERN_COPY) {
        if (content.includes(phrase)) {
          errors.push(`[Business Copy Leak] src/design-system/patterns/${file} contains "${phrase}"`);
        }
      }
    }
    checks.push(`Reusable patterns copy isolation (${patternFiles.length} files × ${FORBIDDEN_PATTERN_COPY.length} forbidden terms)`);
  }

  const consumer = scanConsumerFiles();
  errors.push(...consumer.errors);
  checks.push(`Consumer style guard (${consumer.checked}/${CONSUMER_STYLE_FILES.length} doc-core files)`);

  return { errors, checks };
}

/**
 * 解析命令行参数。
 * @param {string[]} argv
 */
function parseArgs(argv) {
  const result = { runtimeRequested: false, runtimePath: null, error: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--runtime') {
      result.runtimeRequested = true;
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        result.error = '--runtime 需要指定 JSON 文件路径';
        return result;
      }
      result.runtimePath = next;
      i += 1;
    } else if (arg.startsWith('--runtime=')) {
      result.runtimeRequested = true;
      const inlinePath = arg.slice('--runtime='.length).trim();
      if (!inlinePath) {
        result.error = '--runtime= 后面的 JSON 路径不能为空';
        return result;
      }
      result.runtimePath = inlinePath;
    } else {
      result.error = `未知参数 "${arg}"`;
      return result;
    }
  }
  return result;
}

function readRuntimePayload(runtimePath) {
  const resolved = path.resolve(process.cwd(), runtimePath);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return { error: `[Runtime Invalid] 找不到运行时 JSON 文件：${runtimePath}` };
  }
  try {
    return { payload: JSON.parse(fs.readFileSync(resolved, 'utf8')) };
  } catch (error) {
    return { error: `[Runtime Invalid] JSON 解析失败：${error.message}` };
  }
}

function report({ errors, checks }, title) {
  if (errors.length > 0) {
    console.error(`${title} FAILED:\n`);
    for (const err of errors) console.error(`  - ${err}`);
    return false;
  }
  console.log(`${title} PASSED`);
  for (const line of checks) console.log(`  [OK] ${line}`);
  return true;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.error) {
    console.error(`Standalone Token Verification FAILED:\n\n  - [Runtime Invalid] ${args.error}`);
    process.exit(1);
  }

  if (args.runtimeRequested) {
    const { payload, error } = readRuntimePayload(args.runtimePath);
    const result = error ? { errors: [error], checks: [] } : verifyRuntime(payload);
    if (!report(result, 'Runtime Token Verification')) process.exit(1);
    return;
  }

  const title = `My Design System v${DESIGN_TOKENS.version} - Token Verification`;
  if (!report(verifyTokenSources(), title)) {
    process.exit(1);
  }
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main();
}
