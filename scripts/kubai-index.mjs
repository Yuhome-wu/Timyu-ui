#!/usr/bin/env node
/**
 * Kubai Icons 官方索引 → 本地离线元数据生成与校验脚本。
 *
 * 用法：
 *   node scripts/kubai-index.mjs --write [--source <url|file>]
 *   node scripts/kubai-index.mjs --check [--source <url|file>] [--package <dir>]
 *
 * 只使用 Node 内置模块；--check 会同时对比官方索引与已安装的 kubai-icons 包。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_SOURCE = 'https://icons.kubai.design/data/index.json';
export const METADATA_FILE = path.join(ROOT, 'src/design-system/fixtures/kubai.metadata.js');
export const STYLE_TYPES = ['layered', 'duotone', 'line'];
export const STYLE_LABELS = { layered: '分层', duotone: '双色', line: '线性' };

function parseArgs(argv) {
  const args = { write: false, check: false, source: DEFAULT_SOURCE, packageDir: '' };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--write') args.write = true;
    else if (token === '--check') args.check = true;
    else if (token === '--source') args.source = argv[++i] ?? '';
    else if (token === '--package') args.packageDir = argv[++i] ?? '';
    else if (token === '--help' || token === '-h') args.help = true;
    else throw new Error(`未知参数：${token}`);
  }
  if (!args.write && !args.check) args.check = true;
  return args;
}

async function loadSource(source) {
  if (/^https?:\/\//i.test(source)) {
    const response = await fetch(source, {
      signal: AbortSignal.timeout(30000),
      headers: { accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`请求官方索引失败：HTTP ${response.status}`);
    return response.json();
  }
  const filePath = path.resolve(source);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function pickStyleEntries(index, styleType) {
  if (styleType === 'layered') return index.icons ?? [];
  return index[styleType] ?? [];
}

function normalizeTuple(item, categoryIndex) {
  const name = String(item.name);
  const category = categoryIndex.get(item.category) ?? 0;
  const tags = Array.isArray(item.tags) ? item.tags.join('|') : '';
  const tuple = [name, category, tags];
  if (item.zh) tuple.push(String(item.zh));
  return tuple;
}

/** 把官方索引转成紧凑、可离线使用的本地数据结构。 */
export function buildMetadata(index) {
  const categories = (index.categories ?? []).map((category) => ({
    id: category.id,
    zh: category.zh ?? category.en ?? category.id,
    en: category.en ?? category.id,
  }));
  const categoryIndex = new Map(categories.map((category, i) => [category.id, i]));
  const styles = {};
  const counts = {};

  for (const styleType of STYLE_TYPES) {
    const entries = pickStyleEntries(index, styleType);
    styles[styleType] = entries.map((item) => normalizeTuple(item, categoryIndex));
    counts[styleType] = entries.length;
  }

  return {
    version: String(index.version ?? ''),
    source: DEFAULT_SOURCE,
    categories,
    counts,
    styles,
  };
}

function serializeMetadata(metadata) {
  const lines = [
    '/**',
    ' * 自动生成，请勿手改。',
    ' * 生成命令：node scripts/kubai-index.mjs --write',
    ` * 官方索引：${metadata.source}`,
    ` * 版本：${metadata.version}`,
    ' * 元组格式：[name, categoryIndex, "tag1|tag2", zh?]',
    ' */',
    '',
    `export const KUBAI_VERSION = ${JSON.stringify(metadata.version)};`,
    `export const KUBAI_SOURCE_URL = ${JSON.stringify(metadata.source)};`,
    `export const KUBAI_CATEGORIES = ${JSON.stringify(metadata.categories)};`,
    `export const KUBAI_COUNTS = ${JSON.stringify(metadata.counts)};`,
    'export const KUBAI_RAW_STYLES = {',
  ];
  for (const styleType of STYLE_TYPES) {
    lines.push(`  ${styleType}: [`);
    for (const tuple of metadata.styles[styleType]) {
      lines.push(`    ${JSON.stringify(tuple)},`);
    }
    lines.push('  ],');
  }
  lines.push('};', '');
  return lines.join('\n');
}

export function parseMetadataModule(text) {
  const readJson = (name) => {
    const match = text.match(new RegExp(`export const ${name} = (.+);`));
    if (!match) throw new Error(`本地元数据缺少 ${name}`);
    return JSON.parse(match[1]);
  };
  const rawMatch = text.match(/export const KUBAI_RAW_STYLES = \{([\s\S]*?)\n\};/);
  if (!rawMatch) throw new Error('本地元数据缺少 KUBAI_RAW_STYLES');
  const styles = {};
  for (const styleType of STYLE_TYPES) {
    const block = rawMatch[1].match(new RegExp(`${styleType}: \\[([\\s\\S]*?)\\n  \\],`));
    if (!block) throw new Error(`本地元数据缺少 ${styleType} 列表`);
    styles[styleType] = block[1]
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => JSON.parse(line.replace(/,$/, '')));
  }
  return {
    version: readJson('KUBAI_VERSION'),
    categories: readJson('KUBAI_CATEGORIES'),
    counts: readJson('KUBAI_COUNTS'),
    styles,
  };
}

function expandEntries(rawEntries, categories) {
  return rawEntries.map(([name, categoryIndex, tags, zh]) => ({
    name,
    category: categories[categoryIndex]?.id ?? categories[0]?.id ?? '',
    tags: tags ? String(tags).split('|') : [],
    ...(zh ? { zh: String(zh) } : {}),
  }));
}

function compareEntryLists(label, localRaw, packageRaw, categories) {
  const local = new Map(expandEntries(localRaw, categories).map((item) => [item.name, item]));
  const remote = new Map(packageRaw.map((item) => [item.name, item]));
  const missingInPackage = [...local.keys()].filter((name) => !remote.has(name));
  const extraInPackage = [...remote.keys()].filter((name) => !local.has(name));
  const fieldDiffs = [];
  for (const [name, localItem] of local) {
    const remoteItem = remote.get(name);
    if (!remoteItem) continue;
    const localTags = localItem.tags.join('|');
    const remoteTags = (remoteItem.tags ?? []).join('|');
    if (localItem.category !== remoteItem.category || localTags !== remoteTags) {
      fieldDiffs.push(name);
    }
  }
  return {
    label,
    localCount: local.size,
    packageCount: remote.size,
    missingInPackage,
    extraInPackage,
    fieldDiffs,
    ok: missingInPackage.length === 0 && extraInPackage.length === 0 && fieldDiffs.length === 0,
  };
}

function findPackageDir(explicit) {
  if (explicit) {
    const resolved = path.resolve(explicit);
    return fs.existsSync(resolved) ? resolved : '';
  }
  const candidates = [
    path.join(ROOT, 'node_modules/kubai-icons'),
    path.join(ROOT, 'node_modules/kubai-icons-react/node_modules/kubai-icons'),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) ?? '';
}

export function compareWithInstalledPackage(localMetadata, packageDir) {
  const dir = findPackageDir(packageDir);
  if (!dir) {
    return { installed: false, packageDir: '', ok: true, problems: [], reports: [] };
  }
  const pkgJson = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const problems = [];
  if (pkgJson.version !== localMetadata.version) {
    problems.push(`版本不一致：本地 ${localMetadata.version} / 已安装 ${pkgJson.version}`);
  }
  const reports = [];
  const packageFiles = {
    layered: 'dist/icons.json',
    duotone: 'dist/duotone/icons.json',
    line: 'dist/line/icons.json',
  };
  for (const styleType of STYLE_TYPES) {
    const file = path.join(dir, packageFiles[styleType]);
    if (!fs.existsSync(file)) {
      problems.push(`已安装包缺少 ${packageFiles[styleType]}`);
      continue;
    }
    const packageRaw = JSON.parse(fs.readFileSync(file, 'utf8'));
    const report = compareEntryLists(
      styleType,
      localMetadata.styles[styleType],
      packageRaw,
      localMetadata.categories
    );
    reports.push(report);
    if (!report.ok) {
      problems.push(
        `${styleType} 与已安装包不一致：缺 ${report.missingInPackage.length}、多 ${report.extraInPackage.length}、字段差异 ${report.fieldDiffs.length}`
      );
    }
  }
  return {
    installed: true,
    packageDir: dir,
    version: pkgJson.version,
    ok: problems.length === 0,
    problems,
    reports,
  };
}

function printStyleCounts(title, metadata) {
  console.log(`${title}（版本 ${metadata.version}）`);
  for (const styleType of STYLE_TYPES) {
    const count = metadata.styles[styleType].length;
    console.log(`  ${STYLE_LABELS[styleType]} ${styleType}: ${count}`);
  }
  console.log(`  合计: ${STYLE_TYPES.reduce((sum, type) => sum + metadata.styles[type].length, 0)}`);
}

function printReportDiff(report) {
  if (report.ok) return;
  const preview = (list) =>
    `${list.slice(0, 8).join(', ')}${list.length > 8 ? ` …(+${list.length - 8})` : ''}`;
  if (report.missingInPackage.length) {
    console.log(`  本地有、安装包缺失：${preview(report.missingInPackage)}`);
  }
  if (report.extraInPackage.length) {
    console.log(`  安装包有、本地缺失：${preview(report.extraInPackage)}`);
  }
  if (report.fieldDiffs.length) {
    console.log(`  分类或标签差异：${preview(report.fieldDiffs)}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('用法：node scripts/kubai-index.mjs --write | --check [--source <url|file>] [--package <dir>]');
    return;
  }

  const localText = fs.existsSync(METADATA_FILE) ? fs.readFileSync(METADATA_FILE, 'utf8') : '';
  const localMetadata = localText ? parseMetadataModule(localText) : null;

  if (args.write) {
    const index = await loadSource(args.source);
    const metadata = buildMetadata(index);
    fs.writeFileSync(METADATA_FILE, serializeMetadata(metadata), 'utf8');
    printStyleCounts('已写入本地元数据', metadata);
    const report = compareWithInstalledPackage(metadata, args.packageDir);
    if (report.installed) {
      console.log(`已安装包：${report.packageDir}（版本 ${report.version}）`);
      for (const item of report.reports) {
        console.log(
          `  ${item.label}: 本地 ${item.localCount} / 安装包 ${item.packageCount}${
            item.ok ? ' ✓' : ' ✗'
          }`
        );
        printReportDiff(item);
      }
      console.log(`包校验：${report.ok ? '一致' : '存在差异'}`);
    } else {
      console.log('未找到已安装的 kubai-icons，跳过包校验');
    }
    if (!report.ok) process.exitCode = 1;
    return;
  }

  if (!localMetadata) {
    console.error(`缺少本地元数据：${path.relative(ROOT, METADATA_FILE)}，请先运行 --write`);
    process.exitCode = 1;
    return;
  }

  const index = await loadSource(args.source);
  const officialMetadata = buildMetadata(index);
  printStyleCounts('官方索引', officialMetadata);
  printStyleCounts('本地元数据', localMetadata);

  let ok = true;
  if (localMetadata.version !== officialMetadata.version) {
    ok = false;
    console.log(`版本差异：本地 ${localMetadata.version} / 官方 ${officialMetadata.version}`);
  }
  for (const styleType of STYLE_TYPES) {
    const report = compareEntryLists(
      styleType,
      localMetadata.styles[styleType],
      expandEntries(officialMetadata.styles[styleType], officialMetadata.categories),
      localMetadata.categories
    );
    console.log(
      `  ${styleType}：本地 ${report.localCount} / 官方 ${report.packageCount} ${report.ok ? '✓' : '✗'}`
    );
    printReportDiff(report);
    if (!report.ok) ok = false;
  }

  const packageReport = compareWithInstalledPackage(localMetadata, args.packageDir);
  if (packageReport.installed) {
    console.log(`已安装包：${packageReport.packageDir}（版本 ${packageReport.version}）`);
    for (const report of packageReport.reports) {
      console.log(
        `  ${report.label}：本地 ${report.localCount} / 安装包 ${report.packageCount} ${
          report.ok ? '✓' : '✗'
        }`
      );
      printReportDiff(report);
    }
    for (const problem of packageReport.problems) console.log(`  ${problem}`);
    if (!packageReport.ok) ok = false;
  } else {
    console.log('未找到已安装的 kubai-icons，跳过包校验');
  }

  console.log(`校验结果：${ok ? '一致' : '存在差异'}`);
  if (!ok) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
