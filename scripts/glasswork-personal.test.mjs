#!/usr/bin/env node
/**
 * Glasswork 本机个人壁纸隔离回归测试。
 *
 * 覆盖：
 * - 正式静态入口与 public 目录不启用、不携带 Apple macOS 壁纸
 * - .local/glasswork/ 被 Git 忽略
 * - 本地 Vite 服务仅在 loopback 且 14 个素材齐备时注入开关并提供白名单媒体
 * - dev / preview 的路径隔离、Host 限制、非白名单与路径穿越拒绝
 * - 正式构建输出不注入本地开关、不包含本地素材
 *
 * 运行：node --test scripts/glasswork-personal.test.mjs
 * 测试使用临时目录与随机 loopback 端口，不依赖本机 .local/glasswork 素材，
 * 也不启动全站服务或全站构建。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, createServer, preview } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLUGIN_PATH = path.join(ROOT, 'scripts', 'glasswork-local-server.mjs');

const LOCAL_MARKER = /window\.__GLASSWORK_LOCAL_WALLPAPERS__\s*=\s*true\b/;

// 上游 media/ 中用户要求的 14 个 macOS 壁纸原文件名（不含演示图）。
const WALLPAPER_FILES = [
  'bigsur-dark.jpg',
  'bigsur-light.jpg',
  'monterey-dark.jpg',
  'monterey-light.jpg',
  'sonoma-dark.jpg',
  'sonoma-dark.mp4',
  'sonoma-light.jpg',
  'sonoma-light.mp4',
  'tahoe-dark.mp4',
  'tahoe-dark.webp',
  'tahoe-light.mp4',
  'tahoe-light.webp',
  'ventura-dark.jpg',
  'ventura-light.jpg',
];

const FIXTURE_HTML = `<!doctype html>
<html lang="zh-Hans">
<head>
  <meta charset="utf-8">
</head>
<body>
  <script type="module" src="./playground.js"></script>
</body>
</html>
`;

const fixtureContent = (file) => Buffer.from(`glasswork-personal-fixture:${file}\n`, 'utf8');

function fixtureHtmlWithMain() {
  return `<!doctype html>
<html>
<head><meta charset="utf-8"></head>
<body><script type="module" src="./main.js"></script></body>
</html>
`;
}

async function loadPluginFactory() {
  assert.ok(fs.existsSync(PLUGIN_PATH), '缺少 scripts/glasswork-local-server.mjs');
  const mod = await import(pathToFileURL(PLUGIN_PATH).href);
  assert.equal(typeof mod.glassworkLocalWallpapers, 'function', '插件需导出命名函数 glassworkLocalWallpapers');
  return mod.glassworkLocalWallpapers;
}

function makePlugin(factory, root) {
  return factory({
    rootDir: root,
    localDir: path.join(root, '.local', 'glasswork'),
  });
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close((error) => (error ? reject(error) : resolve(port)));
    });
  });
}

function request(port, pathname, { host, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: pathname,
        method: 'GET',
        headers: { ...headers, ...(host ? { Host: host } : {}) },
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function createFixture(localMode = 'complete') {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'glasswork-personal-'));
  const localDir = path.join(root, '.local', 'glasswork');

  await fsp.mkdir(path.join(root, 'public', 'glasswork'), { recursive: true });
  await fsp.mkdir(path.join(root, 'dist', 'glasswork'), { recursive: true });
  await fsp.writeFile(path.join(root, 'public', 'glasswork', 'index.html'), FIXTURE_HTML);
  await fsp.writeFile(path.join(root, 'dist', 'glasswork', 'index.html'), FIXTURE_HTML);
  await fsp.mkdir(path.join(root, '.local'), { recursive: true });
  await fsp.writeFile(path.join(root, '.local', 'secret.txt'), 'OUTSIDE_SECRET');
  await fsp.writeFile(path.join(root, 'secret.txt'), 'ROOT_SECRET');

  if (localMode !== 'absent') {
    await fsp.mkdir(localDir, { recursive: true });
    const files = localMode === 'partial' ? WALLPAPER_FILES.slice(1) : WALLPAPER_FILES;
    for (const file of files) {
      await fsp.writeFile(path.join(localDir, file), fixtureContent(file));
    }
    await fsp.writeFile(path.join(localDir, 'NOTICE'), 'local fixture notice');
    await fsp.writeFile(path.join(localDir, 'unlisted.txt'), 'private fixture');
  }

  return { root, localDir };
}

async function withFixture(localMode, fn) {
  const fixture = await createFixture(localMode);
  try {
    return await fn(fixture);
  } finally {
    await fsp.rm(fixture.root, { recursive: true, force: true });
  }
}

async function withServer(kind, fixture, fn) {
  const factory = await loadPluginFactory();
  const plugin = makePlugin(factory, fixture.root);
  const port = await freePort();
  let server;
  if (kind === 'dev') {
    server = await createServer({
      root: fixture.root,
      configFile: false,
      logLevel: 'silent',
      plugins: [plugin],
      server: {
        host: '127.0.0.1',
        port,
        strictPort: true,
        hmr: false,
      },
    });
    await server.listen();
  } else {
    server = await preview({
      root: fixture.root,
      configFile: false,
      logLevel: 'silent',
      plugins: [plugin],
      preview: {
        host: '127.0.0.1',
        port,
        strictPort: true,
      },
    });
  }

  try {
    return await fn({ port, server });
  } finally {
    await server.close();
  }
}

function assertInjected(html, label) {
  const marker = LOCAL_MARKER.exec(html);
  assert.ok(marker, `${label} 应注入本地壁纸开关`);

  const scripts = [...html.matchAll(/<script\b[^>]*>/gi)];
  const main = scripts.find((match) => /playground\.js/.test(match[0]));
  assert.ok(main, `${label} 应保留 playground 主模块`);
  assert.match(main[0], /type=["']module["']/i, `${label} 主模块应为 module 脚本`);
  assert.ok(marker.index < main.index, `${label} 本地壁纸开关必须在主模块之前`);

  // 开关必须位于已打开的脚本内，而不是普通文本或注释中。
  const beforeMarker = html.slice(0, marker.index);
  const scriptOpen = beforeMarker.lastIndexOf('<script');
  assert.ok(scriptOpen >= 0, `${label} 本地壁纸开关应放在 script 标签内`);
  assert.ok(
    beforeMarker.indexOf('</script>', scriptOpen) === -1,
    `${label} 本地壁纸开关应位于 script 标签内`
  );
}

function assertNotInjected(html, label) {
  assert.doesNotMatch(html, /__GLASSWORK_LOCAL_WALLPAPERS__/, `${label} 不应注入本地壁纸开关`);
}

async function assertLocalServerIsolation(port, fixture, kind) {
  const label = `${kind} 齐备素材`;
  const index = await request(port, '/glasswork/index.html');
  assert.equal(index.status, 200, `${label} 入口应可访问`);
  assertInjected(index.body.toString('utf8'), label);

  const queryIndex = await request(port, '/glasswork/index.html?wallpaper=tahoe&lang=zh');
  assert.equal(queryIndex.status, 200, `${label} 带 query 入口应可访问`);
  assertInjected(queryIndex.body.toString('utf8'), `${label} 带 query`);

  for (const host of [`localhost:${port}`, `[::1]:${port}`]) {
    const res = await request(port, '/glasswork/index.html', { host });
    assert.equal(res.status, 200, `${label} ${host} 入口应可访问`);
    assertInjected(res.body.toString('utf8'), `${label} ${host}`);
  }

  // 14 个白名单文件按原文件名提供，内容与本地文件一致。
  for (const file of WALLPAPER_FILES) {
    const res = await request(port, `/glasswork/local-media/${file}`);
    assert.equal(res.status, 200, `${label} 应提供 ${file}`);
    assert.deepEqual(res.body, fixtureContent(file), `${label} ${file} 内容应一致`);
  }

  const queryMedia = await request(port, '/glasswork/local-media/tahoe-light.mp4?cache=1');
  assert.equal(queryMedia.status, 200, `${label} 带 query 媒体应可访问`);
  assert.deepEqual(queryMedia.body, fixtureContent('tahoe-light.mp4'));

  for (const host of [`localhost:${port}`, `[::1]:${port}`]) {
    const res = await request(port, '/glasswork/local-media/tahoe-light.webp', { host });
    assert.equal(res.status, 200, `${label} ${host} 媒体应可访问`);
    assert.deepEqual(res.body, fixtureContent('tahoe-light.webp'));
  }

  // 非 loopback Host 不得获得注入或媒体。
  for (const pathname of ['/glasswork/index.html', '/glasswork/local-media/tahoe-light.mp4']) {
    const res = await request(port, pathname, { host: `evil.example:${port}` });
    assert.notEqual(res.status, 200, `${label} 非 loopback Host 不应提供 ${pathname}`);
    assert.ok(!res.body.includes(fixtureContent('tahoe-light.mp4')));
    assert.doesNotMatch(res.body.toString('utf8'), /__GLASSWORK_LOCAL_WALLPAPERS__/);
  }

  // 带反向代理转发头时也不能启用本机素材（即使 Host 看似回环）。
  const proxiedIndex = await request(port, '/glasswork/index.html', {
    host: `localhost:${port}`,
    headers: { 'X-Forwarded-For': '203.0.113.10' },
  });
  assert.equal(proxiedIndex.status, 200, `${label} 代理入口仍可回退静态页`);
  assertNotInjected(proxiedIndex.body.toString('utf8'), `${label} 代理入口`);
  const proxiedMedia = await request(port, '/glasswork/local-media/tahoe-light.mp4', {
    host: `localhost:${port}`,
    headers: { 'X-Forwarded-For': '203.0.113.10' },
  });
  assert.notEqual(proxiedMedia.status, 200, `${label} 代理请求不应获得媒体`);

  // 通用 URL 不得直接读取 .local 目录。
  for (const pathname of [
    '/.local/glasswork/tahoe-light.mp4',
    '/%2elocal/glasswork/tahoe-light.mp4',
    '/.local/secret.txt',
  ]) {
    const res = await request(port, pathname);
    assert.notEqual(res.status, 200, `${label} 不应通过通用 URL 暴露 ${pathname}`);
    assert.ok(!res.body.includes(fixtureContent('tahoe-light.mp4')));
    assert.ok(!res.body.includes(Buffer.from('OUTSIDE_SECRET')));
  }

  // 白名单外文件（同目录 NOTICE / 额外文件、目录本身）不可访问。
  for (const file of ['NOTICE', 'unlisted.txt', 'secret.txt', 'package.json']) {
    const res = await request(port, `/glasswork/local-media/${file}`);
    assert.notEqual(res.status, 200, `${label} 不应提供白名单外文件 ${file}`);
    assert.ok(!res.body.includes(Buffer.from('local fixture notice')));
    assert.ok(!res.body.includes(Buffer.from('private fixture')));
    assert.ok(!res.body.includes(Buffer.from('OUTSIDE_SECRET')));
  }
  const dir = await request(port, '/glasswork/local-media/');
  assert.notEqual(dir.status, 200, `${label} 不应列出媒体目录`);

  // 路径穿越不可读取 .local 外的文件。
  const traversals = [
    '/glasswork/local-media/..%2fsecret.txt',
    '/glasswork/local-media/%2e%2e%2fsecret.txt',
    '/glasswork/local-media/%2e%2e%2f%2e%2e%2fsecret.txt',
    '/glasswork/local-media/..%5csecret.txt',
    '/glasswork/local-media/%2e%2e%5csecret.txt',
    '/glasswork/local-media/..%2f..%2fpackage.json',
  ];
  for (const pathname of traversals) {
    const res = await request(port, pathname);
    assert.notEqual(res.status, 200, `${label} 路径穿越不应成功: ${pathname}`);
    assert.ok(!res.body.includes(Buffer.from('OUTSIDE_SECRET')));
    assert.ok(!res.body.includes(Buffer.from('ROOT_SECRET')));
    assert.ok(!res.body.includes(Buffer.from('"name": "my-design-system-starter"')));
  }

  // 服务端注入不得改写正式静态文件。
  if (kind === 'preview') {
    const disk = await fsp.readFile(path.join(fixture.root, 'dist', 'glasswork', 'index.html'), 'utf8');
    assert.equal(disk, FIXTURE_HTML, 'preview 注入不应写回 dist 静态文件');
  } else {
    const disk = await fsp.readFile(path.join(fixture.root, 'public', 'glasswork', 'index.html'), 'utf8');
    assert.equal(disk, FIXTURE_HTML, 'dev 注入不应改写 public 静态文件');
  }
}

async function assertLocalDisabled(port, kind) {
  const label = `${kind} 素材不齐备`;
  const index = await request(port, '/glasswork/index.html');
  assert.equal(index.status, 200, `${label} 入口仍应可访问`);
  assertNotInjected(index.body.toString('utf8'), label);

  for (const file of WALLPAPER_FILES) {
    const res = await request(port, `/glasswork/local-media/${file}`);
    assert.notEqual(res.status, 200, `${label} 不应提供 ${file}`);
    assert.ok(!res.body.includes(fixtureContent(file)));
  }
}

test('正式 public/glasswork/index.html 不含启用本地私有素材的代码', () => {
  const html = fs.readFileSync(path.join(ROOT, 'public', 'glasswork', 'index.html'), 'utf8');
  assert.doesNotMatch(html, /__GLASSWORK_LOCAL_WALLPAPERS__/);
  assert.doesNotMatch(html, /local-media/);
  assert.doesNotMatch(html, /\.local[\\/]glasswork/);
  for (const file of WALLPAPER_FILES) {
    assert.equal(html.includes(file), false, `正式 index.html 不应引用 ${file}`);
  }
});

test('public 不包含所述 Apple macOS 壁纸与本地媒体目录', () => {
  const publicDir = path.join(ROOT, 'public');
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(path.relative(publicDir, full).split(path.sep).join('/'));
    }
  };
  walk(publicDir);

  for (const file of WALLPAPER_FILES) {
    const hits = files.filter((relative) => path.posix.basename(relative) === file);
    assert.deepEqual(hits, [], `public 不应包含 ${file}`);
  }
  assert.deepEqual(
    files.filter((relative) => relative.includes('local-media')),
    [],
    'public 不应包含 local-media 目录'
  );
});

test('.gitignore 包含根目录 /.local/glasswork/ 忽略规则', () => {
  const lines = fs
    .readFileSync(path.join(ROOT, '.gitignore'), 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim());
  assert.ok(lines.includes('/.local/glasswork/'), '.gitignore 需忽略 /.local/glasswork/');
});

test('dev 服务在 loopback 且素材齐备时注入开关并隔离白名单媒体', async () => {
  await withFixture('complete', async (fixture) => {
    await withServer('dev', fixture, async ({ port }) => {
      await assertLocalServerIsolation(port, fixture, 'dev');
    });
  });
});

test('preview 服务在 loopback 且素材齐备时注入开关并隔离白名单媒体', async () => {
  await withFixture('complete', async (fixture) => {
    await withServer('preview', fixture, async ({ port }) => {
      await assertLocalServerIsolation(port, fixture, 'preview');
    });
  });
});

test('dev 与 preview 在本地素材缺失或不齐备时不注入、不提供媒体', async () => {
  for (const localMode of ['partial', 'absent']) {
    for (const kind of ['dev', 'preview']) {
      await withFixture(localMode, async (fixture) => {
        await withServer(kind, fixture, async ({ port }) => {
          await assertLocalDisabled(port, `${kind}/${localMode}`);
        });
      });
    }
  }
});

test('正式构建输出不注入本地开关，也不复制本地素材', async () => {
  await withFixture('complete', async (fixture) => {
    const factory = await loadPluginFactory();
    const outDir = path.join(fixture.root, 'build-out');
    await fsp.writeFile(path.join(fixture.root, 'index.html'), fixtureHtmlWithMain());
    await fsp.writeFile(path.join(fixture.root, 'main.js'), 'export const ok = true;\n');

    await build({
      root: fixture.root,
      configFile: false,
      logLevel: 'silent',
      plugins: [makePlugin(factory, fixture.root)],
      build: {
        outDir,
        emptyOutDir: true,
        minify: false,
      },
    });

    const builtHtml = await fsp.readFile(path.join(outDir, 'index.html'), 'utf8');
    assertNotInjected(builtHtml, '正式构建');
    assert.doesNotMatch(builtHtml, /local-media/);

    const builtGlassworkHtml = await fsp.readFile(
      path.join(outDir, 'glasswork', 'index.html'),
      'utf8'
    );
    assertNotInjected(builtGlassworkHtml, '正式构建 Glasswork 入口');
    assert.doesNotMatch(builtGlassworkHtml, /local-media/);

    const builtFiles = [];
    const walk = async (dir) => {
      for (const entry of await fsp.readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) await walk(full);
        else builtFiles.push(path.relative(outDir, full).split(path.sep).join('/'));
      }
    };
    await walk(outDir);
    for (const file of WALLPAPER_FILES) {
      assert.deepEqual(
        builtFiles.filter((relative) => path.posix.basename(relative) === file),
        [],
        `正式构建不应输出 ${file}`
      );
    }
    assert.deepEqual(
      builtFiles.filter((relative) => relative.includes('local-media')),
      [],
      '正式构建不应输出 local-media'
    );
  });
});
