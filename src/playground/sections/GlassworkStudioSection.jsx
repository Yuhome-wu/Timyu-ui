import './GlassworkStudioSection.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, Link2, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import usePrefersReducedMotion from '../../lib/usePrefersReducedMotion.js';
import { Button } from '../../design-system/primitives/index.js';
import { dsFeedbackToast } from '../../design-system/patterns/index.js';
import {
  STUDIO_FOCUS_CLASS,
  StudioButton,
  StudioCard,
  StudioFrame,
  StudioHeading,
  StudioToolbar,
  copyText,
  useStudioFullscreen,
} from '../StudioFrame.jsx';

/** Glasswork 独立页相对入口路径。 */
export const GLASSWORK_RELATIVE_ENTRY = 'glasswork/index.html';

/** 触发同源子页立即同步 URL 参数的事件名。 */
export const GLASSWORK_FLUSH_EVENT = 'glasswork:flush';

/** 内部重试参数名，对外复制或独立打开前自动剥离。 */
export const GLASSWORK_RETRY_PARAM = '_gw_retry';

/** iframe 加载超时时间（毫秒）。 */
export const GLASSWORK_LOAD_TIMEOUT_MS = 12000;

const COPY_FEEDBACK_MS = 1600;
const COPY_LABEL = '复制当前配置链接';
const COPIED_LABEL = '已复制链接';
const COPY_SHORT_LABEL = '复制链接';
const COPIED_SHORT_LABEL = '已复制';

function normalizeSearch(search) {
  const value = String(search ?? '').trim();
  if (!value || value === '?') return '';
  return value.startsWith('?') ? value : `?${value}`;
}

/**
 * 剥离内部重试参数，保持其余原版 query 参数不变。
 *
 * @param {string} rawUrl
 * @returns {string}
 */
export function stripInternalRetryParam(rawUrl) {
  const value = String(rawUrl ?? '').trim();
  if (!value) return '';
  try {
    const parsed = new URL(value);
    parsed.searchParams.delete(GLASSWORK_RETRY_PARAM);
    return parsed.href;
  } catch {
    return value;
  }
}

/**
 * 基于 `document.baseURI` 与相对 `glasswork/index.html` 解析同源独立页地址。
 * 兼容 `/`、GitHub Pages `/Timyu-ui/` 与 `/playground`（含尾斜杠），并保留原版 query 参数。
 *
 * @param {string} [baseURI]
 * @param {string} [search='']
 * @returns {string}
 */
export function resolveGlassworkUrl(baseURI, search = '') {
  const rawBase =
    typeof baseURI === 'string' && baseURI.trim()
      ? baseURI.trim()
      : typeof document !== 'undefined' && document.baseURI
        ? document.baseURI
        : typeof window !== 'undefined' && window.location?.href
          ? window.location.href
          : '';

  const explicitSearch = normalizeSearch(search);
  if (!rawBase) return `./${GLASSWORK_RELATIVE_ENTRY}${explicitSearch}`;

  try {
    const base = new URL(rawBase);
    if (/\/playground\/$/i.test(base.pathname)) {
      base.pathname = base.pathname.replace(/\/playground\/$/i, '/');
    }
    const target = new URL(GLASSWORK_RELATIVE_ENTRY, base);
    const preservedSearch = explicitSearch || normalizeSearch(base.search);
    if (preservedSearch) target.search = preservedSearch;
    target.searchParams.delete(GLASSWORK_RETRY_PARAM);
    return target.href;
  } catch {
    return `./${GLASSWORK_RELATIVE_ENTRY}${explicitSearch}`;
  }
}

/**
 * 为失败重试构造新的 iframe 地址，不破坏原版 query 参数。
 *
 * @param {string} baseUrl
 * @param {number} attempt
 * @returns {string}
 */
export function buildGlassworkRetryUrl(baseUrl, attempt) {
  const cleanUrl = stripInternalRetryParam(baseUrl);
  if (!Number.isFinite(attempt) || attempt <= 0) return cleanUrl;
  try {
    const parsed = new URL(cleanUrl);
    parsed.searchParams.set(GLASSWORK_RETRY_PARAM, String(attempt));
    return parsed.href;
  } catch {
    const joiner = cleanUrl.includes('?') ? '&' : '?';
    return `${cleanUrl}${joiner}${GLASSWORK_RETRY_PARAM}=${attempt}`;
  }
}

function parseSameOriginGlassworkHref(href, expectedOrigin) {
  if (!href || href === 'about:blank' || !/^https?:/i.test(href)) return null;
  const parsed = new URL(href);
  if (expectedOrigin && parsed.origin !== expectedOrigin) return null;
  if (!/\/glasswork(?:\/index\.html|\/)?$/i.test(parsed.pathname)) return null;
  return parsed;
}

/**
 * 读取同源 iframe 当前独立页地址：读取前同步向子窗口派发 `glasswork:flush`，
 * 让子页绕过 200ms 防抖立即写入最新 query，同时保留调用方的剪贴板/跳转用户激活态。
 *
 * @param {{ contentWindow?: any } | null | undefined} iframe
 * @param {string} fallbackUrl
 * @param {string} [expectedOrigin]
 * @returns {string}
 */
export function readIframeGlassworkUrl(iframe, fallbackUrl, expectedOrigin) {
  const cleanFallback = stripInternalRetryParam(fallbackUrl);
  if (!iframe) return cleanFallback;

  try {
    const win = iframe.contentWindow;
    const origin =
      expectedOrigin ||
      (cleanFallback && /^https?:/i.test(cleanFallback) ? new URL(cleanFallback).origin : '');

    if (!parseSameOriginGlassworkHref(win?.location?.href, origin)) {
      return cleanFallback;
    }

    const FlushEvent = typeof win.Event === 'function' ? win.Event : globalThis.Event;
    if (typeof win.dispatchEvent === 'function' && typeof FlushEvent === 'function') {
      win.dispatchEvent(new FlushEvent(GLASSWORK_FLUSH_EVENT));
    }

    const latest = parseSameOriginGlassworkHref(win?.location?.href, origin);
    if (!latest) return cleanFallback;
    latest.searchParams.delete(GLASSWORK_RETRY_PARAM);
    return latest.href;
  } catch {
    return cleanFallback;
  }
}

/**
 * 校验同源 iframe 载入的文档是否为 Glasswork 页面（排除错误页与 SPA 回退）。
 *
 * @param {{ contentWindow?: { document?: any }, contentDocument?: any } | null | undefined} iframe
 * @returns {{ ok: boolean, reason?: 'inaccessible' | 'empty' | 'unexpected-document' }}
 */
export function inspectIframeGlassworkDocument(iframe) {
  if (!iframe) return { ok: false, reason: 'inaccessible' };
  try {
    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!doc || !doc.body) return { ok: false, reason: 'empty' };
    if (doc.querySelector?.('.stage') && doc.querySelector?.('.surfaces')) {
      return { ok: true };
    }
    return { ok: false, reason: 'unexpected-document' };
  } catch {
    return { ok: false, reason: 'inaccessible' };
  }
}

/**
 * 判断同源 iframe 内是否已打开弹窗（如 Copy CSS `<dialog open>`）。
 *
 * @param {{ querySelector?: (selector: string) => any } | null | undefined} iframeDoc
 * @returns {boolean}
 */
export function hasOpenIframeOverlay(iframeDoc) {
  if (!iframeDoc?.querySelector) return false;
  try {
    return Boolean(
      iframeDoc.querySelector(
        'dialog[open], [role="dialog"]:not([hidden]), [role="alertdialog"]:not([hidden])'
      )
    );
  } catch {
    return false;
  }
}

/**
 * 判断同源 iframe 内的 keydown 是否应退出外层页内全屏。
 *
 * @param {{ key?: string, defaultPrevented?: boolean } | null | undefined} event
 * @param {{ querySelector?: (selector: string) => any } | null | undefined} iframeDoc
 * @returns {boolean}
 */
export function shouldExitFullscreenOnIframeKeydown(event, iframeDoc) {
  if (!event || event.key !== 'Escape' || event.defaultPrevented) return false;
  return !hasOpenIframeOverlay(iframeDoc);
}

/**
 * 在同源 iframe 上绑定捕获阶段 Esc 监听以退出页内全屏，返回卸载清理函数。
 *
 * @param {{ contentWindow?: any, contentDocument?: any } | null | undefined} iframe
 * @param {() => void} onExit
 * @returns {() => void}
 */
export function attachIframeEscapeListener(iframe, onExit) {
  if (!iframe || typeof onExit !== 'function') return () => {};
  try {
    const win = iframe.contentWindow;
    if (!win || typeof win.addEventListener !== 'function') return () => {};

    const handleKeyDown = (event) => {
      const doc = iframe.contentDocument ?? win.document;
      if (!shouldExitFullscreenOnIframeKeydown(event, doc)) return;
      event.preventDefault?.();
      event.stopPropagation?.();
      onExit();
    };

    win.addEventListener('keydown', handleKeyDown, true);
    return () => {
      try {
        win.removeEventListener('keydown', handleKeyDown, true);
      } catch {}
    };
  } catch {
    return () => {};
  }
}

/**
 * 液态玻璃工坊（`#glasswork`）站内精简外壳。
 * 返回实验室入口由外层 DocsLayout 提供；外壳仅负责标题、复制配置链接、独立打开、页内全屏及失败重试。
 */
export default function GlassworkStudioSection() {
  const { frameRef, isFullscreen, toggleFullscreen } = useStudioFullscreen();
  const reducedMotion = usePrefersReducedMotion();
  const iframeRef = useRef(null);
  const copyBtnRef = useRef(null);
  const manualCodeRef = useRef(null);
  const mountedRef = useRef(true);
  const copyRequestRef = useRef(0);
  const copyTimerRef = useRef(null);

  const baseUrl = useMemo(() => resolveGlassworkUrl(), []);
  const [attempt, setAttempt] = useState(0);
  /** @type {['loading' | 'ready' | 'error', Function]} */
  const [phase, setPhase] = useState('loading');
  const [errorReason, setErrorReason] = useState('');
  const [iframeEpoch, setIframeEpoch] = useState(0);
  const [standaloneUrl, setStandaloneUrl] = useState(baseUrl);
  const [copyStatus, setCopyStatus] = useState('idle');
  const [manualCopyUrl, setManualCopyUrl] = useState('');
  const [manualSelectToken, setManualSelectToken] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  const iframeSrc = useMemo(() => buildGlassworkRetryUrl(baseUrl, attempt), [baseUrl, attempt]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (phase !== 'loading') return undefined;
    const timer = window.setTimeout(() => {
      setPhase((current) => {
        if (current !== 'loading') return current;
        setErrorReason('timeout');
        return 'error';
      });
    }, GLASSWORK_LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [phase, attempt]);

  const exitFullscreenFromIframe = useCallback(() => {
    if (!isFullscreen) return;
    window.focus?.();
    toggleFullscreen();
  }, [isFullscreen, toggleFullscreen]);

  useEffect(() => {
    if (!isFullscreen || phase === 'error') return undefined;
    return attachIframeEscapeListener(iframeRef.current, exitFullscreenFromIframe);
  }, [isFullscreen, phase, iframeEpoch, exitFullscreenFromIframe]);

  useEffect(() => {
    if (!manualSelectToken || !manualCopyUrl) return;
    const node = manualCodeRef.current;
    if (!node || typeof window.getSelection !== 'function') return;
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    node.focus({ preventScroll: true });
  }, [manualSelectToken, manualCopyUrl]);

  const readCurrentUrl = useCallback(
    () => readIframeGlassworkUrl(iframeRef.current, baseUrl),
    [baseUrl]
  );

  // 点击、悬停、聚焦、中键与右键前同步 flush 并更新 href，确保独立打开拿到最新配置。
  const syncStandaloneHref = useCallback(
    (event) => {
      const liveUrl = readCurrentUrl();
      if (event?.currentTarget) event.currentTarget.href = liveUrl;
      setStandaloneUrl(liveUrl);
    },
    [readCurrentUrl]
  );

  const handleCopyCurrentLink = useCallback(async () => {
    const currentUrl = readCurrentUrl();
    setStandaloneUrl(currentUrl);
    const requestId = copyRequestRef.current + 1;
    copyRequestRef.current = requestId;

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }

    const ok = await copyText(currentUrl);
    if (!mountedRef.current || copyRequestRef.current !== requestId) return;

    if (!ok) {
      setCopyStatus('idle');
      setManualCopyUrl(currentUrl);
      setManualSelectToken((token) => token + 1);
      setAnnouncement('剪贴板不可用，请手动复制当前配置链接');
      dsFeedbackToast.warning('复制失败，已选中链接，可用 Ctrl/Cmd + C 手动复制');
      return;
    }

    setManualCopyUrl('');
    setCopyStatus('copied');
    setAnnouncement('已复制当前配置链接');
    dsFeedbackToast.success('已复制当前配置链接');
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      if (mountedRef.current) setCopyStatus('idle');
    }, COPY_FEEDBACK_MS);
  }, [readCurrentUrl]);

  const handleDismissManualCopy = useCallback(() => {
    setManualCopyUrl('');
    copyBtnRef.current?.focus();
  }, []);

  const handleIframeLoad = useCallback(() => {
    const inspection = inspectIframeGlassworkDocument(iframeRef.current);
    if (!inspection.ok) {
      setErrorReason(inspection.reason ?? 'unexpected-document');
      setPhase('error');
      return;
    }
    setErrorReason('');
    setPhase('ready');
    setIframeEpoch((count) => count + 1);
    setStandaloneUrl(readIframeGlassworkUrl(iframeRef.current, baseUrl));
  }, [baseUrl]);

  const handleIframeError = useCallback(() => {
    setErrorReason('network');
    setPhase('error');
  }, []);

  const handleRetry = useCallback(() => {
    setErrorReason('');
    setPhase('loading');
    setAttempt((count) => count + 1);
  }, []);

  const standaloneLinkMotionClass = reducedMotion
    ? 'transition-none'
    : 'transition-[transform,box-shadow,background-color,border-color,color] duration-[var(--ds-duration-fast)] ease-out [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-[calc(var(--ds-space-1)/4)] active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100';

  const standaloneLinkClass = `h-[var(--ds-space-8)] cursor-pointer gap-[var(--ds-space-1)] rounded-[var(--ds-radius-control)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-3)] font-medium whitespace-nowrap text-[var(--ds-text-subtle)] hover:border-[var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)] hover:text-[var(--ds-text-primary)] hover:shadow-[var(--ds-shadow-float)] ${standaloneLinkMotionClass} ${STUDIO_FOCUS_CLASS}`;

  const copyAccessibleLabel = copyStatus === 'copied' ? COPIED_LABEL : COPY_LABEL;
  const fullscreenAccessibleLabel = isFullscreen ? '退出全屏' : '全屏预览';

  const errorMessage =
    errorReason === 'timeout'
      ? '液态玻璃预览加载超时，请重试或在新标签页独立打开。'
      : '液态玻璃预览加载失败，请重试或在新标签页独立打开。';

  return (
    <div className="glasswork-studio">
      <StudioHeading title="液态玻璃" english="Glasswork" />

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <StudioFrame frameRef={frameRef} isFullscreen={isFullscreen} label="液态玻璃工坊全屏预览">
        <StudioCard
          className="glasswork-studio-card"
          overflow={isFullscreen ? 'visible' : 'hidden'}
        >
          <StudioToolbar
            sticky={isFullscreen}
            title={isFullscreen ? '液态玻璃' : '材质预览'}
            actions={
              <div className="glasswork-toolbar-actions">
                <StudioButton
                  ref={copyBtnRef}
                  icon={copyStatus === 'copied' ? Check : Link2}
                  onClick={handleCopyCurrentLink}
                  aria-label={copyAccessibleLabel}
                  title={copyAccessibleLabel}
                  className="glasswork-toolbar-btn"
                >
                  <span className="glasswork-label-full">
                    <span aria-hidden="true" className="glasswork-label-spacer">
                      {COPY_LABEL}
                    </span>
                    <span className="glasswork-label-text">{copyAccessibleLabel}</span>
                  </span>
                  <span className="glasswork-label-short">
                    <span aria-hidden="true" className="glasswork-label-spacer">
                      {COPY_SHORT_LABEL}
                    </span>
                    <span className="glasswork-label-text">
                      {copyStatus === 'copied' ? COPIED_SHORT_LABEL : COPY_SHORT_LABEL}
                    </span>
                  </span>
                </StudioButton>

                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className={`${standaloneLinkClass} glasswork-toolbar-btn`}
                  style={{ fontSize: 'var(--ds-font-sm)' }}
                >
                  <a
                    href={standaloneUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="独立打开"
                    title="独立打开"
                    onPointerEnter={syncStandaloneHref}
                    onFocus={syncStandaloneHref}
                    onMouseDown={syncStandaloneHref}
                    onContextMenu={syncStandaloneHref}
                    onClick={syncStandaloneHref}
                  >
                    <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
                    <span className="glasswork-label-full">独立打开</span>
                    <span className="glasswork-label-short">独立打开</span>
                  </a>
                </Button>

                <StudioButton
                  icon={isFullscreen ? Minimize2 : Maximize2}
                  pressed={isFullscreen}
                  onClick={toggleFullscreen}
                  aria-label={fullscreenAccessibleLabel}
                  title={fullscreenAccessibleLabel}
                  className="glasswork-toolbar-btn"
                >
                  <span className="glasswork-label-full">{fullscreenAccessibleLabel}</span>
                  <span className="glasswork-label-short">{isFullscreen ? '退出' : '全屏'}</span>
                </StudioButton>
              </div>
            }
          />

          {manualCopyUrl ? (
            <div className="glasswork-manual-copy">
              <div className="glasswork-manual-copy-header">
                <span>剪贴板不可用，请手动复制当前配置链接</span>
                <button
                  type="button"
                  className="glasswork-manual-dismiss"
                  onClick={handleDismissManualCopy}
                >
                  收起
                </button>
              </div>
              <code
                ref={manualCodeRef}
                tabIndex={0}
                role="region"
                aria-label="当前配置链接"
                className="glasswork-manual-copy-code"
              >
                {manualCopyUrl}
              </code>
            </div>
          ) : null}

          <div
            className="glasswork-stage"
            aria-busy={phase === 'loading' || undefined}
          >
            {phase !== 'error' ? (
              <iframe
                key={attempt}
                ref={iframeRef}
                src={iframeSrc}
                title="液态玻璃材质工坊"
                allow="clipboard-write"
                className="glasswork-iframe"
                onLoad={handleIframeLoad}
                onError={handleIframeError}
              />
            ) : null}

            {phase === 'loading' ? (
              <div className="glasswork-stage-overlay" role="status" aria-live="polite">
                <span style={{ fontSize: 'var(--ds-font-sm)' }}>正在加载液态玻璃预览…</span>
              </div>
            ) : null}

            {phase === 'error' ? (
              <div className="glasswork-stage-overlay" role="alert">
                <p className="glasswork-error-title">{errorMessage}</p>
                <div className="glasswork-error-actions">
                  <StudioButton icon={RotateCcw} onClick={handleRetry}>
                    重试
                  </StudioButton>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className={standaloneLinkClass}
                    style={{ fontSize: 'var(--ds-font-sm)' }}
                  >
                    <a
                      href={baseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="独立打开"
                      title="独立打开"
                    >
                      <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
                      独立打开
                    </a>
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </StudioCard>
      </StudioFrame>
    </div>
  );
}
