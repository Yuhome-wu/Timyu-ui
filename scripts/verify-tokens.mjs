#!/usr/bin/env node
/**
 * My Design System V1.0 - Standalone Template Token & Guardrail Verifier
 *
 * Checks:
 * 1. JS single-source-of-truth tokens (`src/design-system/tokens/index.js`)
 *    vs ALL custom property declarations across `src/design-system/tokens/tokens.css`.
 * 2. Strict `--ds-*` prefix isolation, `:root`-only scope, and duplicate rejection.
 * 3. Component decoupling guardrail: reusable patterns under `src/design-system/patterns/`
 *    must NOT contain reference-case business copy or hardcoded demo metrics.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALL_DASHBOARD_MIRROR_MAPS,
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

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function normalizeValue(raw) {
  if (raw == null) return '';
  let val = String(raw).trim().replace(/;$/, '').trim();
  if (/^#[0-9a-fA-F]{3}$/.test(val)) {
    val = `#${val[1]}${val[1]}${val[2]}${val[2]}${val[3]}${val[3]}`;
  }
  if (/^#[0-9a-fA-F]{6}$/.test(val)) {
    val = val.toLowerCase();
  }
  val = val.replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ');
  return val;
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

function main() {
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

  if (errors.length > 0) {
    console.error('Standalone Token Verification FAILED:\n');
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log('My Design System V1.0 (Standalone) - Token Verification PASSED');
  for (const line of checks) console.log(`  [OK] ${line}`);
}

main();
