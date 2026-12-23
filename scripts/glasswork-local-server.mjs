import fs from 'node:fs';
import path from 'node:path';

/** 本机私用 5 套 macOS 壁纸精确白名单（共 14 个上游 media 原文件名，不含 NOTICE 与截图）。 */
export const LOCAL_WALLPAPER_FILES = Object.freeze([
  'tahoe-light.mp4',
  'tahoe-dark.mp4',
  'tahoe-light.webp',
  'tahoe-dark.webp',
  'sonoma-light.mp4',
  'sonoma-dark.mp4',
  'sonoma-light.jpg',
  'sonoma-dark.jpg',
  'ventura-light.jpg',
  'ventura-dark.jpg',
  'monterey-light.jpg',
  'monterey-dark.jpg',
  'bigsur-light.jpg',
  'bigsur-dark.jpg',
]);

const EXT_MIME = Object.freeze({
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
});

/** 白名单文件名 -> MIME 映射。 */
export const LOCAL_WALLPAPER_MIME = Object.freeze(
  Object.fromEntries(LOCAL_WALLPAPER_FILES.map((name) => [name, EXT_MIME[path.extname(name)]]))
);

const VITE_DEFAULT_FS_DENY = ['.env', '.env.*', '*.{crt,pem}', '**/.git/**'];
const LOCAL_FLAG_SCRIPT = '<script>window.__GLASSWORK_LOCAL_WALLPAPERS__ = true;</script>';
const MEDIA_CACHE_CONTROL = 'private, max-age=0, must-revalidate';

const LOOPBACK_ADDR_RE = /^(?:127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/i;
const LOOPBACK_HOST_RE = /^(?:127\.0\.0\.1|localhost|\[::1\])(?::(\d{1,5}))?$/i;

function normalizeBasePrefix(base) {
  if (!base || base === '/' || base === './') return '';
  const trimmed = String(base).replace(/^\./, '').replace(/\/+$/, '');
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

/**
 * 判断客户端远程地址是否为本机回环（127.0.0.1 / ::1 / ::ffff:127.0.0.1）。
 *
 * @param {string | undefined} address
 * @returns {boolean}
 */
export function isLoopbackAddress(address) {
  return typeof address === 'string' && LOOPBACK_ADDR_RE.test(address.trim());
}

/**
 * 严格校验 Host 请求头仅允许 127.0.0.1 / localhost / [::1]（可带合法端口）。
 *
 * @param {string | undefined} hostHeader
 * @returns {boolean}
 */
export function isLoopbackHost(hostHeader) {
  if (typeof hostHeader !== 'string') return false;
  const match = LOOPBACK_HOST_RE.exec(hostHeader.trim());
  if (!match) return false;
  if (!match[1]) return true;
  const port = Number(match[1]);
  return Number.isInteger(port) && port >= 1 && port <= 65535;
}

/**
 * 同时校验直连回环地址、回环 Host 且无反向代理转发头。
 *
 * @param {{ headers?: Record<string, any>, socket?: { remoteAddress?: string }, connection?: { remoteAddress?: string } } | null | undefined} req
 * @returns {boolean}
 */
export function isLoopbackRequest(req) {
  if (!req) return false;
  const headers = req.headers ?? {};
  if (headers['x-forwarded-for'] || headers['x-forwarded-host'] || headers.forwarded) {
    return false;
  }
  const remoteAddress = req.socket?.remoteAddress ?? req.connection?.remoteAddress;
  const hostHeader = headers.host ?? headers[':authority'];
  return isLoopbackAddress(remoteAddress) && isLoopbackHost(hostHeader);
}

/**
 * 检测经 Vite 通用 URL 访问 `.local` 目录的请求（含大小写、反斜杠与编码绕过）。
 *
 * @param {string | undefined} rawUrl
 * @returns {boolean}
 */
export function isBlockedLocalPath(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl) return false;
  const rawPath = rawUrl.split('?', 1)[0];
  const candidates = [rawPath];
  let current = rawPath;
  for (let i = 0; i < 2; i += 1) {
    try {
      const decoded = decodeURIComponent(current);
      if (decoded === current) break;
      candidates.push(decoded);
      current = decoded;
    } catch {
      break;
    }
  }
  return candidates.some((candidate) =>
    candidate
      .replace(/\\/g, '/')
      .split('/')
      .some((segment) => segment.toLowerCase() === '.local')
  );
}

/**
 * 检查 `.local/glasswork/` 下全部 14 个白名单素材文件是否齐全且非空。
 *
 * @param {string} localDir
 * @returns {boolean}
 */
export function hasAllLocalWallpapers(localDir) {
  if (!localDir) return false;
  try {
    for (const filename of LOCAL_WALLPAPER_FILES) {
      const stat = fs.statSync(path.join(localDir, filename));
      if (!stat.isFile() || stat.size <= 0) return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * 在 `/glasswork/index.html` 主模块 `<script type="module" src="./playground.js">` 之前插入本机标记。
 *
 * @param {string} html
 * @returns {string}
 */
export function injectLocalWallpapersFlag(html) {
  if (typeof html !== 'string' || html.includes('__GLASSWORK_LOCAL_WALLPAPERS__')) {
    return html;
  }
  const mainModuleRe = /<script\b[^>]*type=["']module["'][^>]*src=["']\.\/playground\.js["'][^>]*>/i;
  if (mainModuleRe.test(html)) {
    return html.replace(mainModuleRe, (match) => `${LOCAL_FLAG_SCRIPT}\n  ${match}`);
  }
  const anyModuleRe = /<script\b[^>]*type=["']module["'][^>]*>/i;
  if (anyModuleRe.test(html)) {
    return html.replace(anyModuleRe, (match) => `${LOCAL_FLAG_SCRIPT}\n  ${match}`);
  }
  return html.replace(/<\/head>/i, `  ${LOCAL_FLAG_SCRIPT}\n</head>`);
}

/**
 * 解析单段 HTTP `Range: bytes=...` 请求头。
 * 返回 `{ start, end }`、`{ unsatisfiable: true }`（416）或 `null`（忽略多段/非 bytes）。
 *
 * @param {string | undefined} rangeHeader
 * @param {number} size
 * @returns {{ start: number, end: number } | { unsatisfiable: true } | null}
 */
export function parseByteRange(rangeHeader, size) {
  if (typeof rangeHeader !== 'string' || !rangeHeader.startsWith('bytes=')) return null;
  const spec = rangeHeader.slice(6).trim();
  if (spec.includes(',')) return null;
  const match = /^(\d*)-(\d*)$/.exec(spec);
  if (!match || (!match[1] && !match[2])) return { unsatisfiable: true };

  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix <= 0 || size <= 0) {
      return { unsatisfiable: true };
    }
    return { start: Math.max(0, size - suffix), end: size - 1 };
  }

  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start < 0 ||
    start >= size ||
    start > end
  ) {
    return { unsatisfiable: true };
  }
  return { start, end };
}

function isEtagMatch(ifNoneMatch, etag) {
  if (typeof ifNoneMatch !== 'string' || !ifNoneMatch.trim()) return false;
  const stripWeak = (tag) => tag.trim().replace(/^W\//i, '');
  const target = stripWeak(etag);
  return ifNoneMatch.split(',').some((raw) => {
    const candidate = raw.trim();
    return candidate === '*' || stripWeak(candidate) === target;
  });
}

function sendText(res, status, body, extraHeaders = {}) {
  const payload = Buffer.from(body, 'utf8');
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': payload.length,
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(payload);
}

function serveMediaFile(req, res, filePath, mime) {
  let stat;
  try {
    stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size <= 0) {
      sendText(res, 404, 'Not Found');
      return;
    }
  } catch {
    sendText(res, 404, 'Not Found');
    return;
  }

  const etag = `W/"${stat.size}-${Math.trunc(stat.mtimeMs)}"`;
  const lastModified = stat.mtime.toUTCString();
  const baseHeaders = {
    'Content-Type': mime,
    'Accept-Ranges': 'bytes',
    ETag: etag,
    'Last-Modified': lastModified,
    'Cache-Control': MEDIA_CACHE_CONTROL,
    Vary: 'Host',
  };

  const rangeHeader = req.headers?.range;
  if (!rangeHeader) {
    const inm = req.headers?.['if-none-match'];
    const ims = req.headers?.['if-modified-since'];
    const notModified =
      (inm && isEtagMatch(inm, etag)) ||
      (!inm &&
        typeof ims === 'string' &&
        Number.isFinite(Date.parse(ims)) &&
        Math.floor(stat.mtimeMs / 1000) <= Math.floor(Date.parse(ims) / 1000));

    if (notModified) {
      res.writeHead(304, {
        ETag: etag,
        'Last-Modified': lastModified,
        'Cache-Control': MEDIA_CACHE_CONTROL,
        Vary: 'Host',
      });
      res.end();
      return;
    }
  }

  const isHead = req.method === 'HEAD';
  let status = 200;
  let streamOpts;
  let contentLength = stat.size;

  if (rangeHeader) {
    const parsed = parseByteRange(rangeHeader, stat.size);
    if (parsed && 'unsatisfiable' in parsed) {
      res.writeHead(416, {
        'Content-Range': `bytes */${stat.size}`,
        'Cache-Control': 'no-store',
      });
      res.end();
      return;
    }
    if (parsed) {
      status = 206;
      streamOpts = { start: parsed.start, end: parsed.end };
      contentLength = parsed.end - parsed.start + 1;
      baseHeaders['Content-Range'] = `bytes ${parsed.start}-${parsed.end}/${stat.size}`;
    }
  }

  res.writeHead(status, {
    ...baseHeaders,
    'Content-Length': contentLength,
  });

  if (isHead) {
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath, streamOpts);
  res.on('close', () => stream.destroy());
  stream.on('error', () => {
    if (!res.headersSent) sendText(res, 500, 'Internal Server Error');
    else res.destroy();
  });
  stream.pipe(res);
}

/**
 * 创建 dev / preview 共用的本机 Glasswork 壁纸中间件。
 *
 * @param {Object} options
 * @param {string} options.localDir `.local/glasswork` 目录路径
 * @param {() => string} options.getHtmlPath 返回当前模式下的 `glasswork/index.html` 路径
 * @param {string} [options.basePrefix='']
 * @returns {(req: any, res: any, next: () => void) => void}
 */
export function createGlassworkLocalMiddleware({ localDir, getHtmlPath, basePrefix = '' }) {
  const htmlPaths = new Set([`${basePrefix}/glasswork/index.html`, `${basePrefix}/glasswork/`]);
  const mediaPrefix = `${basePrefix}/glasswork/local-media/`;
  const mediaRoot = `${basePrefix}/glasswork/local-media`;

  return function glassworkLocalMiddleware(req, res, next) {
    const rawUrl = req.url ?? '';
    if (isBlockedLocalPath(rawUrl)) {
      sendText(res, 403, 'Forbidden');
      return;
    }

    const rawPath = rawUrl.split('?', 1)[0];
    if (rawPath.includes('#')) {
      next();
      return;
    }

    // 1. 白名单本地素材路由：绝不落入 SPA fallback
    if (rawPath === mediaRoot || rawPath.startsWith(mediaPrefix)) {
      if (!isLoopbackRequest(req)) {
        sendText(res, 403, 'Forbidden');
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendText(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
        return;
      }
      const filename = rawPath.startsWith(mediaPrefix) ? rawPath.slice(mediaPrefix.length) : '';
      if (
        !filename ||
        filename.includes('/') ||
        filename.includes('\\') ||
        filename.includes('%') ||
        !Object.hasOwn(LOCAL_WALLPAPER_MIME, filename) ||
        !hasAllLocalWallpapers(localDir)
      ) {
        sendText(res, 404, 'Not Found');
        return;
      }
      serveMediaFile(req, res, path.join(localDir, filename), LOCAL_WALLPAPER_MIME[filename]);
      return;
    }

    // 2. 精确 /glasswork/index.html（及 /glasswork/）在回环且素材齐备时注入本机标记
    if (htmlPaths.has(rawPath) && (req.method === 'GET' || req.method === 'HEAD')) {
      if (!isLoopbackRequest(req) || !hasAllLocalWallpapers(localDir)) {
        next();
        return;
      }
      let html;
      try {
        html = fs.readFileSync(getHtmlPath(), 'utf8');
      } catch {
        next();
        return;
      }
      const injected = Buffer.from(injectLocalWallpapersFlag(html), 'utf8');
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': injected.length,
        'Cache-Control': 'no-store',
        Vary: 'Host',
      });
      res.end(req.method === 'HEAD' ? undefined : injected);
      return;
    }

    next();
  };
}

/**
 * Vite 本机专用插件：仅在 dev 与 preview 的回环入口且 `.local/glasswork/` 14 个素材齐备时启用；
 * 正式构建输出保持纯净，且禁止 `.local` 经 Vite 通用 URL 暴露。
 *
 * @param {Object} [options]
 * @param {string} [options.rootDir]
 * @param {string} [options.localDir]
 * @returns {import('vite').Plugin}
 */
export function glassworkLocalWallpapers(options = {}) {
  let resolvedConfig = null;

  const getContext = (server, mode) => {
    const cfg = server?.config ?? resolvedConfig ?? {};
    const rootDir = options.rootDir ?? cfg.root ?? process.cwd();
    const localDir = options.localDir ?? path.resolve(rootDir, '.local', 'glasswork');
    const basePrefix = normalizeBasePrefix(cfg.base);
    const getHtmlPath = () => {
      if (mode === 'preview') {
        const outDir = cfg.build?.outDir ?? 'dist';
        return path.resolve(rootDir, outDir, 'glasswork', 'index.html');
      }
      const publicDir = cfg.publicDir ?? path.resolve(rootDir, 'public');
      return path.resolve(rootDir, publicDir, 'glasswork', 'index.html');
    };
    return { localDir, getHtmlPath, basePrefix };
  };

  return {
    name: 'glasswork-local-wallpapers',
    config(userConfig) {
      const existingDeny = userConfig?.server?.fs?.deny;
      const baseDeny = Array.isArray(existingDeny) ? existingDeny : VITE_DEFAULT_FS_DENY;
      return {
        server: {
          fs: {
            deny: [...new Set([...baseDeny, '.local', '**/.local/**'])],
          },
        },
      };
    },
    configResolved(config) {
      resolvedConfig = config;
    },
    configureServer(server) {
      server.middlewares.use(createGlassworkLocalMiddleware(getContext(server, 'dev')));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createGlassworkLocalMiddleware(getContext(server, 'preview')));
    },
  };
}
