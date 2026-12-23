import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronRight,
  Copy,
  Download,
  ImageDown,
  LoaderCircle,
  RotateCcw,
} from 'lucide-react';
import { JellyRadio } from '../../design-system/primitives/index.js';
import { dsFeedbackToast } from '../../design-system/patterns/index.js';
import { STUDIO_FOCUS_CLASS, StudioButton, copyText } from '../StudioFrame.jsx';
import { resolveCssColorForExport } from '../../lib/kubai/exportColor.js';
import {
  buildExportFileName,
  buildExportJson,
  getExportConfigKey,
  normalizeExportConfig,
} from '../../lib/kubai/exportConfig.js';
import { triggerDownload } from '../../lib/kubai/exportDownload.js';
import { buildOfficialJsx, buildTimYuJsx } from '../../lib/kubai/exportJsx.js';
import { svgToPngBlob } from '../../lib/kubai/exportPng.js';
import {
  getPreviewSvg,
  serializeStandaloneSvg,
  watchPreviewRestState,
} from '../../lib/kubai/exportSvg.js';

const COPY_FEEDBACK_MS = 1600;

/**
 * @param {Object} props
 * @param {{ icon?: string, className?: string }} props
 */
function SpinnerIcon({ className = '' }) {
  return (
    <LoaderCircle
      className={`${className} motion-safe:animate-spin`}
      aria-hidden="true"
    />
  );
}

/**
 * @param {unknown} error
 * @param {string} fallback
 * @returns {string}
 */
function toErrorMessage(error, fallback) {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = String(error.message ?? '').trim();
    if (message) return message;
  }
  return fallback;
}

/**
 * Kubai 动态图标导出面板（紧凑版）。
 *
 * 接收父级传入的契约配置与仅包裹主图的 `previewRef`：
 * - 复制官方 `kubai-icons-react` React JSX 与 TimYu `@/components/KubaiIcon` JSX
 * - 复制参数 JSON，并可展开查看三种代码
 * - 下载独立静态 SVG（解析 CSS 颜色/变量，保留 defs 渐变阴影）
 * - 下载透明背景 PNG（等待新图加载完成，避免占位或过期图）
 *
 * 在布局阶段开始监听主图容器的静止姿态快照，确保页面动画播放中途导出的
 * SVG/PNG 仍是完整静止图标，而不是被裁剪、半透明或变形的中间帧。
 *
 * @param {Object} props
 * @param {Partial<import('../../lib/kubai/exportConfig.js').KubaiExportConfig>} [props.config]
 * @param {import('react').RefObject<Element | null>} [props.previewRef]
 */
export default function KubaiExport({ config, previewRef }) {
  const panelId = useId();
  const codePanelId = useId();
  const codeRef = useRef(null);
  const copyTimerRef = useRef(0);
  const downloadTimerRef = useRef(0);
  const copyRequestRef = useRef(0);

  const [codeOpen, setCodeOpen] = useState(false);
  const [view, setView] = useState('official');
  const [copied, setCopied] = useState('');
  const [downloaded, setDownloaded] = useState('');
  const [busy, setBusy] = useState('');
  const [failure, setFailure] = useState(null);
  const [selectToken, setSelectToken] = useState(0);

  const normalized = useMemo(() => normalizeExportConfig(config), [config]);
  const configKey = getExportConfigKey(normalized);
  const latestConfigRef = useRef(normalized);
  latestConfigRef.current = normalized;

  const codeViews = useMemo(() => {
    let officialText = '';
    let officialError = '';
    try {
      const resolvedColor = resolveCssColorForExport(normalized.color);
      officialText = buildOfficialJsx(normalized, { resolvedColor });
    } catch (error) {
      officialError = toErrorMessage(error, '无法生成官方 React JSX。');
    }

    let timyuText = '';
    let timyuError = '';
    try {
      timyuText = buildTimYuJsx(normalized);
    } catch (error) {
      timyuError = toErrorMessage(error, '无法生成 TimYu JSX。');
    }

    return [
      {
        id: 'official',
        label: 'React JSX',
        copyLabel: '复制 React JSX',
        text: officialText,
        error: officialError,
        toast: '已复制官方 React JSX',
      },
      {
        id: 'timyu',
        label: 'TimYu JSX',
        copyLabel: '复制 TimYu JSX',
        text: timyuText,
        error: timyuError,
        toast: '已复制 TimYu JSX',
      },
      {
        id: 'json',
        label: 'JSON',
        copyLabel: '复制 JSON',
        text: buildExportJson(normalized),
        error: '',
        toast: '已复制参数 JSON',
      },
    ];
  }, [normalized]);

  const activeView = codeViews.find((item) => item.id === view) ?? codeViews[0];
  const activeText = activeView.error ? `// ${activeView.error}` : activeView.text;

  // 参数变更后清除旧操作反馈，避免把旧结果标到新配置上。
  useEffect(() => {
    setFailure(null);
    setDownloaded('');
    setCopied('');
  }, [configKey]);

  // 布局阶段先于官方运行时 passive effect 记录静止姿态，动画中途导出也能还原完整图标。
  // watchPreviewRestState 只监听预览容器/图标的 childList 增删（不监听动画逐帧写入的属性），
  // 卸载时自动断开，不会在动画播放期间产生持续回调。
  useLayoutEffect(() => watchPreviewRestState(previewRef), [previewRef]);

  // 复制失败后才选中文本：等当前视图渲染完成再框选。
  useEffect(() => {
    if (!selectToken) return;
    const node = codeRef.current;
    if (!node || typeof window === 'undefined' || typeof window.getSelection !== 'function') {
      return;
    }
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, [selectToken]);

  useEffect(
    () => () => {
      if (typeof window === 'undefined') return;
      window.clearTimeout(copyTimerRef.current);
      window.clearTimeout(downloadTimerRef.current);
    },
    []
  );

  const scheduleDownloadReset = (kind) => {
    if (typeof window === 'undefined') return;
    window.clearTimeout(downloadTimerRef.current);
    downloadTimerRef.current = window.setTimeout(() => {
      setDownloaded((current) => (current === kind ? '' : current));
    }, COPY_FEEDBACK_MS);
  };

  const handleCopy = async (viewId) => {
    const item = codeViews.find((entry) => entry.id === viewId) ?? codeViews[0];
    if (item.error || !item.text) {
      const message = item.error || '当前没有可复制的内容。';
      setFailure({ action: { type: 'copy', view: item.id }, message });
      dsFeedbackToast.warning(message);
      return;
    }

    const requestId = copyRequestRef.current + 1;
    copyRequestRef.current = requestId;
    const startKey = configKey;
    setView(item.id);
    const ok = await copyText(item.text);
    if (requestId !== copyRequestRef.current) return;

    if (getExportConfigKey(latestConfigRef.current) !== startKey) {
      dsFeedbackToast.info('参数已变更，请重新复制当前内容');
      return;
    }

    if (!ok) {
      setCopied('');
      setCodeOpen(true);
      setSelectToken((token) => token + 1);
      const message = '复制失败，已选中文本，可用 Ctrl/Cmd + C 手动复制';
      setFailure({ action: { type: 'copy', view: item.id }, message });
      dsFeedbackToast.warning(message);
      return;
    }

    setFailure(null);
    setCopied(item.id);
    dsFeedbackToast.success(item.toast);
    if (typeof window !== 'undefined') {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopied((current) => (current === item.id ? '' : current));
      }, COPY_FEEDBACK_MS);
    }
  };

  const handleDownload = async (kind) => {
    if (busy) return;
    const snapshot = latestConfigRef.current;
    const snapshotKey = getExportConfigKey(snapshot);
    setFailure(null);
    setDownloaded('');
    setBusy(kind);

    try {
      const svgElement = getPreviewSvg(previewRef, snapshot);
      const svgMarkup = serializeStandaloneSvg(svgElement, { size: snapshot.size });

      if (kind === 'svg') {
        const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
        triggerDownload(buildExportFileName(snapshot, 'svg'), blob);
        setDownloaded('svg');
        dsFeedbackToast.success('已下载独立静态 SVG');
        scheduleDownloadReset('svg');
        return;
      }

      const blob = await svgToPngBlob(svgMarkup, { size: snapshot.size });
      // PNG 编码是异步的：期间参数若已变更则放弃旧图，避免保存过期文件。
      if (getExportConfigKey(latestConfigRef.current) !== snapshotKey) {
        dsFeedbackToast.warning('参数已变更，请重新下载当前图标');
        return;
      }
      triggerDownload(buildExportFileName(snapshot, 'png'), blob);
      setDownloaded('png');
      dsFeedbackToast.success('已下载透明 PNG');
      scheduleDownloadReset('png');
    } catch (error) {
      const fallback =
        kind === 'svg' ? 'SVG 导出失败，请稍后重试。' : 'PNG 导出失败，请稍后重试。';
      const message = toErrorMessage(error, fallback);
      setFailure({ action: { type: 'download', kind }, message });
      dsFeedbackToast.warning(message);
    } finally {
      setBusy('');
    }
  };

  const handleRetry = () => {
    const action = failure?.action;
    if (!action) return;
    if (action.type === 'copy') handleCopy(action.view);
    else if (action.type === 'download') handleDownload(action.kind);
  };

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-space-2)]">
      <div
        role="group"
        aria-label="复制导出代码"
        className="grid min-w-0 grid-cols-2 gap-[var(--ds-space-1)]"
      >
        {codeViews.map((item) => (
          <StudioButton
            key={item.id}
            type="button"
            icon={copied === item.id ? Check : Copy}
            className={`w-full min-w-0 px-[var(--ds-space-2)] ${
              item.id === 'json' ? 'col-span-2' : ''
            }`}
            onClick={() => handleCopy(item.id)}
          >
            {item.copyLabel}
          </StudioButton>
        ))}
      </div>

      <div
        role="group"
        aria-label="下载导出文件"
        className="grid min-w-0 grid-cols-2 gap-[var(--ds-space-1)]"
      >
        <StudioButton
          type="button"
          icon={busy === 'svg' ? SpinnerIcon : downloaded === 'svg' ? Check : Download}
          disabled={Boolean(busy)}
          aria-busy={busy === 'svg' ? true : undefined}
          className="w-full min-w-0 px-[var(--ds-space-2)]"
          onClick={() => handleDownload('svg')}
        >
          下载 SVG
        </StudioButton>
        <StudioButton
          type="button"
          icon={busy === 'png' ? SpinnerIcon : downloaded === 'png' ? Check : ImageDown}
          disabled={Boolean(busy)}
          aria-busy={busy === 'png' ? true : undefined}
          className="w-full min-w-0 px-[var(--ds-space-2)]"
          onClick={() => handleDownload('png')}
        >
          下载 PNG
        </StudioButton>
      </div>

      {failure ? (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] border px-[var(--ds-space-2)] py-[var(--ds-space-1)]"
          style={{
            backgroundColor: 'var(--ds-status-warning-bg)',
            borderColor: 'var(--ds-status-warning-border)',
            color: 'var(--ds-status-warning-text)',
            fontSize: 'var(--ds-font-xs)',
            lineHeight: 1.5,
          }}
        >
          <span className="min-w-0 break-words">{failure.message}</span>
          <StudioButton
            type="button"
            icon={RotateCcw}
            disabled={Boolean(busy)}
            onClick={handleRetry}
          >
            重试
          </StudioButton>
        </div>
      ) : null}

      <div className="flex min-w-0 items-center justify-between gap-[var(--ds-space-2)]">
        <button
          type="button"
          onClick={() => setCodeOpen((value) => !value)}
          aria-expanded={codeOpen}
          aria-controls={panelId}
          className={`inline-flex shrink-0 items-center gap-[var(--ds-space-1)] whitespace-nowrap rounded-[var(--ds-radius-item)] bg-transparent p-0 font-semibold ${STUDIO_FOCUS_CLASS}`}
          style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-primary)' }}
        >
          <ChevronRight
            className="size-[var(--ds-space-3)] shrink-0 transition-transform duration-[var(--ds-duration-fast)] motion-reduce:transition-none"
            style={{
              transform: codeOpen ? 'rotate(90deg)' : 'none',
              color: 'var(--ds-text-muted)',
            }}
            aria-hidden="true"
          />
          代码预览
        </button>
        <span
          className="min-w-0 flex-1 truncate text-right"
          title={`${normalized.name} · ${normalized.styleType}`}
          style={{
            fontSize: 'var(--ds-font-xs)',
            fontFamily: 'var(--ds-font-mono)',
            color: 'var(--ds-text-muted)',
          }}
        >
          {normalized.name} · {normalized.styleType}
        </span>
      </div>

      {codeOpen ? (
        <div
          id={panelId}
          className="min-w-0 max-w-full overflow-hidden rounded-[var(--ds-radius-control)] border"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-[var(--ds-space-1)] px-[var(--ds-space-2)] py-[var(--ds-space-2)]">
            <JellyRadio
              items={codeViews.map((item) => ({
                value: item.id,
                label: item.label,
                ariaControls: codePanelId,
              }))}
              value={activeView.id}
              onChange={(nextView) => setView(String(nextView))}
              compact
              ariaLabel="导出代码类型"
            />
          </div>
          <pre
            id={codePanelId}
            ref={codeRef}
            tabIndex={0}
            aria-label={`导出代码 · ${activeView.label}`}
            className={`ds-code-scroll w-full max-w-full overflow-x-hidden overflow-y-auto px-[var(--ds-space-3)] py-[var(--ds-space-2)] ${STUDIO_FOCUS_CLASS}`}
            style={{
              maxHeight: '42vh',
              minWidth: 0,
              margin: 0,
              tabSize: 2,
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              wordBreak: 'break-word',
              backgroundColor: 'var(--ds-surface-soft)',
              color: 'var(--ds-text-primary)',
              fontFamily: 'var(--ds-font-mono)',
              fontSize: 'var(--ds-font-xs)',
              lineHeight: 1.7,
            }}
          >
            <code
              className="block min-w-0 whitespace-pre-wrap"
              style={{ overflowWrap: 'inherit', wordBreak: 'inherit' }}
            >
              {activeText}
            </code>
          </pre>
        </div>
      ) : null}
    </div>
  );
}
