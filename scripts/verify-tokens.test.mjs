#!/usr/bin/env node
/**
 * verify-tokens.mjs 的聚焦测试：好样本必须通过，坏样本必须失败。
 *
 * 运行：node scripts/verify-tokens.test.mjs
 * 只用内置 node:test / node:assert，不引入任何依赖。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  ALL_DASHBOARD_MIRROR_MAPS,
  getTokenByPath,
} from '../src/design-system/tokens/index.js';
import {
  CONSUMER_STYLE_FILES,
  normalizeValue,
  scanConsumerFiles,
  scanConsumerStyles,
  verifyRuntime,
  verifyTokenSources,
} from './verify-tokens.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SCRIPT = path.join(__dirname, 'verify-tokens.mjs');

const scan = (content) => scanConsumerStyles([{ file: 'sample.jsx', content }]);

test('normalizeValue 归一化十六进制与 rgb，半透明保持原样', () => {
  assert.equal(normalizeValue('#fff'), '#ffffff');
  assert.equal(normalizeValue('#FFFFFF'), '#ffffff');
  assert.equal(normalizeValue('rgb(24, 24, 27)'), '#18181b');
  assert.equal(normalizeValue('rgba(248, 249, 250, 0.88)'), 'rgba(248, 249, 250, 0.88)');
});

test('token 化的样式样本不报错', () => {
  const sample = `
    <div
      className="flex min-w-0 items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-card)] px-[var(--ds-space-4)] text-[length:var(--ds-font-sm)] outline-2 outline-offset-2"
      style={{ backgroundColor: 'var(--ds-surface-card)', color: 'var(--ds-text-primary)' }}
    />
    <span className="w-full max-w-none inset-0 top-1/2 p-0 m-0 gap-0 rounded-none" />
    <div className="max-h-[50vh]" style={{ padding: 'var(--ds-space-2)', fontSize: 'var(--ds-font-sm)', borderRadius: 'var(--ds-radius-card)' }} />
  `;
  assert.deepEqual(scan(sample), []);
});

test('写死颜色必失败', () => {
  for (const bad of ["style={{ color: '#18181b' }}", 'className="bg-white text-gray-700"', "style={{ borderColor: 'rgb(0, 0, 0)' }}", 'className="fill-zinc-100"']) {
    assert.ok(scan(bad).length > 0, `应当失败：${bad}`);
  }
});

test('默认 Tailwind 圆角 / 字号 / 间距尺度必失败', () => {
  const badSamples = [
    'className="rounded"',
    'className="rounded-lg"',
    'className="rounded-t-md"',
    'className="text-sm"',
    'className="text-2xl"',
    'className="text-[15px]"',
    'className="mt-2"',
    'className="px-5"',
    'className="p-1.5"',
    'className="gap-3"',
    'className="size-4"',
    'className="-mt-2"',
    'className="p-[12px]"',
    'className="rounded-[12px]"',
    'className="rounded-full"',
    'className="text-[15px]"',
    'style={{ fontSize: 14 }}',
    "style={{ fontSize: '12px' }}",
    "style={{ padding: '8px' }}",
    'style={{ borderRadius: 12 }}',
  ];
  for (const bad of badSamples) {
    assert.ok(scan(bad).length > 0, `应当失败：${bad}`);
  }
});

test('注释中的历史像素说明不误报', () => {
  const sample = `
    // 旧实现：46px 图标轨道与 p-4 内距
    {/* 兼容说明：rounded-lg / text-sm 已迁移 */}
    <div className="gap-[var(--ds-space-2)]" />
  `;
  assert.deepEqual(scan(sample), []);
});

test('仓库内文档核心文件当前无写死样式', () => {
  const entries = CONSUMER_STYLE_FILES.map((rel) => ({
    file: rel,
    content: fs.readFileSync(path.join(ROOT, rel), 'utf8'),
  }));
  assert.deepEqual(scanConsumerStyles(entries), []);
});

test('源码级校验在仓库当前状态通过', () => {
  const result = verifyTokenSources();
  assert.deepEqual(result.errors, []);
  assert.ok(result.checks.length >= 4);
});

function validRuntimePayload() {
  const dashboardRootVars = {};
  for (const entry of ALL_DASHBOARD_MIRROR_MAPS) {
    dashboardRootVars[entry.dashboardVar] = entry.value;
  }
  // #fff 与 #ffffff 等价
  dashboardRootVars['--background'] = '#fff';
  return {
    dashboardRootVars,
    computedChecks: [
      {
        selector: '.dashboard-root',
        property: 'color',
        actual: 'rgb(24, 24, 27)',
        tokenPath: 'colors.text.primary',
      },
      {
        selector: '.dashboard-root .card',
        property: 'background-color',
        actual: getTokenByPath('colors.surface.card'),
        tokenPath: 'colors.surface.card',
      },
    ],
  };
}

test('运行时采样：合法输入通过（46 项覆盖 + #fff 等价）', () => {
  const result = verifyRuntime(validRuntimePayload());
  assert.deepEqual(result.errors, []);
  assert.match(result.checks[0], /46\/46/);
});

test('运行时采样：缺项必失败', () => {
  const payload = validRuntimePayload();
  delete payload.dashboardRootVars['--ink'];
  const result = verifyRuntime(payload);
  assert.ok(result.errors.some((err) => err.includes('[Runtime Missing Var]') && err.includes('--ink')));
});

test('运行时采样：数值漂移必失败', () => {
  const payload = validRuntimePayload();
  payload.dashboardRootVars['--background'] = '#eeeeee';
  payload.computedChecks[0].actual = '#000000';
  const result = verifyRuntime(payload);
  assert.ok(result.errors.some((err) => err.includes('[Runtime Var Drift]')));
  assert.ok(result.errors.some((err) => err.includes('[Runtime Drift]')));
});

test('运行时采样：非法 tokenPath 与空字段必失败', () => {
  const payload = validRuntimePayload();
  payload.computedChecks.push({
    selector: '.x',
    property: 'color',
    actual: '#18181b',
    tokenPath: 'colors.not.exist',
  });
  payload.computedChecks.push({ selector: '', property: 'color', actual: '#18181b', tokenPath: 'colors.text.primary' });
  const result = verifyRuntime(payload);
  assert.ok(result.errors.some((err) => err.includes('[Runtime Invalid TokenPath]')));
  assert.ok(result.errors.some((err) => err.includes('selector 不能为空')));
});

test('运行时采样：结构错误必失败', () => {
  assert.ok(verifyRuntime(null).errors.length > 0);
  assert.ok(verifyRuntime([]).errors.length > 0);
  assert.ok(verifyRuntime({ dashboardRootVars: {}, computedChecks: [] }).errors.length > 0);
  assert.ok(verifyRuntime({ dashboardRootVars: [], computedChecks: [{}] }).errors.length > 0);
});

test('必检消费端文件缺失时不得静默跳过', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-consumer-'));
  fs.writeFileSync(path.join(dir, 'exists.jsx'), '<div className="gap-[var(--ds-space-2)]" />', 'utf8');
  const result = scanConsumerFiles(['exists.jsx', 'missing.jsx'], dir);
  assert.equal(result.checked, 1);
  assert.ok(result.errors.some((err) => err.includes('缺少必检文件') && err.includes('missing.jsx')));
  const empty = scanConsumerFiles([], dir);
  assert.ok(empty.errors.some((err) => err.includes('未找到任何必检消费端文件')));
});

test('仓库必检消费端文件全部存在', () => {
  const result = scanConsumerFiles();
  assert.equal(result.checked, CONSUMER_STYLE_FILES.length);
  assert.deepEqual(result.errors, []);
});

function runCli(args) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { cwd: ROOT, encoding: 'utf8' });
}

test('CLI：默认模式退出码为 0', () => {
  const result = runCli([]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /PASSED/);
  assert.match(result.stdout, /My Design System v\d+\.\d+\.\d+/);
});

test('CLI：--runtime 合法 / 缺项 / 坏 JSON 的退出码', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-runtime-'));
  const goodPath = path.join(dir, 'good.json');
  const badPath = path.join(dir, 'bad.json');
  const brokenPath = path.join(dir, 'broken.json');

  fs.writeFileSync(goodPath, JSON.stringify(validRuntimePayload()), 'utf8');

  const badPayload = validRuntimePayload();
  delete badPayload.dashboardRootVars['--page'];
  fs.writeFileSync(badPath, JSON.stringify(badPayload), 'utf8');
  fs.writeFileSync(brokenPath, '{ not json', 'utf8');

  const good = runCli(['--runtime', goodPath]);
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /Runtime Token Verification PASSED/);

  const bad = runCli(['--runtime', badPath]);
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /Runtime Missing Var/);

  const broken = runCli(['--runtime', brokenPath]);
  assert.notEqual(broken.status, 0);
  assert.match(broken.stderr, /JSON 解析失败/);

  const missingArg = runCli(['--runtime']);
  assert.notEqual(missingArg.status, 0);
  assert.match(missingArg.stderr, /需要指定 JSON 文件路径/);

  const emptyInline = runCli(['--runtime=']);
  assert.notEqual(emptyInline.status, 0);
  assert.match(emptyInline.stderr, /不能为空/);

  const inlineGood = runCli([`--runtime=${goodPath}`]);
  assert.equal(inlineGood.status, 0, inlineGood.stderr);
  assert.match(inlineGood.stdout, /Runtime Token Verification PASSED/);

  const missingFile = runCli(['--runtime', path.join(dir, 'nope.json')]);
  assert.notEqual(missingFile.status, 0);

  const dirPath = runCli(['--runtime', dir]);
  assert.notEqual(dirPath.status, 0);
});
