import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Bookmark, Check, Copy, Maximize2, Play, Sparkles, Star } from 'lucide-react';
import { Shapes as LucideShapes, Sparkles as LucideSparkles } from 'lucide';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  JellyRadio,
  MorphIcon,
} from '../../design-system/primitives/index.js';
import { MOTION_TOKENS } from '../../design-system/tokens/motion.js';
import {
  LAB_ASSET_IDS,
  LAB_EXPERIMENTS,
  LAB_PALETTES,
} from '../../design-system/fixtures/lab.fixtures.js';
import { createDocLinkHandler } from '../docLink.js';
import {
  filterLabItems,
  getNextFocusId,
  loadLabCollection,
  saveLabCollection,
  toggleLabCollection,
} from '../labCollection.js';

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

const MONO_LABEL_STYLE = {
  fontFamily: 'var(--ds-font-mono)',
  fontSize: 'var(--ds-font-xs)',
  letterSpacing: '0.1em',
  color: 'var(--ds-text-muted)',
};

const COPY_FEEDBACK_MS = MOTION_TOKENS.presets.cursorFeedback.holdLongMs;
const COPY_LABEL = '复制 CSS';
const COPIED_LABEL = '已复制';

function isElementFocusable(node) {
  return Boolean(node && node.isConnected && node.getClientRects().length > 0);
}

function BackgroundArtworkPreview() {
  return (
    <div
      aria-hidden="true"
      className="[--ds-lab-ink:var(--ds-text-primary)] dark:[--ds-lab-ink:var(--ds-surface-page)] relative h-[calc(var(--ds-space-12)*4.5)] w-full overflow-hidden border-b sm:h-[calc(var(--ds-space-12)*5)]"
      style={{
        borderColor: 'var(--ds-border-default)',
        backgroundImage: 'var(--ds-gradient-mist-peach)',
      }}
    >
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'var(--ds-gradient-mint-sky)',
          opacity: 0.58,
          maskImage: 'radial-gradient(ellipse 75% 85% at 82% 20%, black 15%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse 75% 85% at 82% 20%, black 15%, transparent 78%)',
        }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'var(--ds-gradient-apricot-ice)',
          opacity: 0.52,
          maskImage: 'radial-gradient(ellipse 65% 75% at 18% 88%, black 10%, transparent 74%)',
          WebkitMaskImage: 'radial-gradient(ellipse 65% 75% at 18% 88%, black 10%, transparent 74%)',
        }}
      />
      <svg
        viewBox="0 0 480 240"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full motion-safe:transition-transform motion-safe:duration-[var(--ds-duration-enter)] motion-safe:ease-out motion-safe:group-hover:scale-[1.03]"
        style={{ color: 'var(--ds-lab-ink)' }}
      >
        <defs>
          <pattern id="lab-bg-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="1" strokeOpacity="0.16" />
          </pattern>
        </defs>
        <rect width="480" height="240" fill="url(#lab-bg-grid)" opacity="0.95" />
        <g fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1">
          <rect x="96" y="64" width="32" height="32" rx="4" />
          <rect x="128" y="96" width="32" height="32" rx="4" fillOpacity="0.16" />
          <rect x="160" y="96" width="32" height="32" rx="4" fillOpacity="0.08" />
          <rect x="288" y="64" width="32" height="32" rx="4" fillOpacity="0.12" />
          <rect x="320" y="96" width="32" height="32" rx="4" fillOpacity="0.18" />
          <rect x="352" y="128" width="32" height="32" rx="4" fillOpacity="0.09" />
        </g>
        <g stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.2" fill="none">
          <path d="M240 108v24M228 120h24" />
          <circle cx="240" cy="120" r="18" strokeDasharray="3 4" />
          <polygon points="144,104 152,112 144,120 136,112" fill="currentColor" fillOpacity="0.22" />
          <polygon points="336,104 344,112 336,120 328,112" fill="currentColor" fillOpacity="0.22" />
        </g>
      </svg>
    </div>
  );
}

/**
 * 液态玻璃入口的静态原创预览：只用站内渐变令牌、SVG 光带与半透明卡面示意材质，
 * 不加载 iframe、WebGL 引擎、上游脚本或任何 Apple 壁纸图片。
 */
function GlassworkArtworkPreview() {
  return (
    <div
      aria-hidden="true"
      className="relative h-[calc(var(--ds-space-12)*4.5)] w-full overflow-hidden border-b sm:h-[calc(var(--ds-space-12)*5)]"
      style={{
        borderColor: 'var(--ds-border-default)',
        backgroundColor: 'var(--ds-surface-soft)',
      }}
    >
      <span
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'var(--ds-gradient-aqua-blush)', opacity: 0.9 }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'var(--ds-gradient-mist-peach)',
          opacity: 0.72,
          maskImage: 'radial-gradient(ellipse 68% 82% at 16% 18%, black 10%, transparent 76%)',
          WebkitMaskImage: 'radial-gradient(ellipse 68% 82% at 16% 18%, black 10%, transparent 76%)',
        }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'var(--ds-gradient-apricot-ice)',
          opacity: 0.64,
          maskImage: 'radial-gradient(ellipse 62% 76% at 88% 84%, black 8%, transparent 74%)',
          WebkitMaskImage: 'radial-gradient(ellipse 62% 76% at 88% 84%, black 8%, transparent 74%)',
        }}
      />

      <svg
        viewBox="0 0 480 240"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full motion-safe:transition-transform motion-safe:duration-[var(--ds-duration-enter)] motion-safe:ease-out motion-safe:group-hover:scale-[1.03]"
        style={{ color: 'var(--ds-text-primary)' }}
      >
        <defs>
          <linearGradient id="lab-glasswork-rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.34" />
            <stop offset="48%" stopColor="currentColor" stopOpacity="0.06" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.26" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#lab-glasswork-rim)" strokeWidth="1.2">
          <path d="M40 168 C 128 96, 208 196, 304 118 S 424 84, 452 132" />
          <path d="M28 198 C 132 132, 228 218, 328 154 S 430 122, 460 162" strokeOpacity="0.55" />
          <path d="M74 74 C 156 32, 238 96, 332 54 S 416 42, 446 64" strokeOpacity="0.5" />
        </g>
        <g fill="currentColor" fillOpacity="0.12">
          <circle cx="86" cy="58" r="24" />
          <circle cx="392" cy="178" r="30" fillOpacity="0.09" />
        </g>
      </svg>

      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-[var(--ds-space-3)] px-[var(--ds-space-4)]">
        <div
          className="flex w-full max-w-[calc(var(--ds-space-12)*5.5)] items-center gap-[var(--ds-space-3)] rounded-[var(--ds-radius-pill)] border px-[var(--ds-space-3)] py-[var(--ds-space-2)]"
          style={{
            borderColor: 'var(--ds-border-default)',
            backgroundColor: 'var(--ds-surface-glass-card)',
            boxShadow: 'var(--ds-shadow-float)',
          }}
        >
          <span
            className="grid size-[var(--ds-space-6)] shrink-0 place-items-center rounded-[var(--ds-radius-pill)] border"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-card)',
              color: 'var(--ds-text-primary)',
            }}
          >
            <Sparkles className="size-[var(--ds-space-3)]" strokeWidth={1.7} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-[var(--ds-space-1)]">
            <span
              className="block h-[var(--ds-space-1)] w-3/5 rounded-[var(--ds-radius-pill)]"
              style={{ backgroundColor: 'var(--ds-text-primary)', opacity: 0.72 }}
            />
            <span
              className="block h-[var(--ds-space-1)] w-4/5 rounded-[var(--ds-radius-pill)]"
              style={{ backgroundColor: 'var(--ds-text-muted)', opacity: 0.34 }}
            />
          </span>
          <span
            className="grid size-[var(--ds-space-6)] shrink-0 place-items-center rounded-[var(--ds-radius-pill)] border"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-glass-card)',
              color: 'var(--ds-text-subtle)',
            }}
          >
            <Play className="size-[var(--ds-space-3)]" strokeWidth={1.7} />
          </span>
        </div>

        <div className="flex w-full max-w-[calc(var(--ds-space-12)*5.5)] items-center justify-between gap-[var(--ds-space-3)]">
          <div
            className="flex min-w-0 flex-1 items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-inner)] border px-[var(--ds-space-3)] py-[var(--ds-space-2)]"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-glass-card)',
              boxShadow: 'var(--ds-shadow-float)',
            }}
          >
            <span
              className="block size-[var(--ds-space-3)] shrink-0 rounded-[var(--ds-radius-pill)] border"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundImage: 'var(--ds-gradient-mint-sky)',
              }}
            />
            <span className="min-w-0 flex-1">
              <span
                className="block h-[var(--ds-space-1)] w-full rounded-[var(--ds-radius-pill)]"
                style={{ backgroundColor: 'var(--ds-text-muted)', opacity: 0.28 }}
              />
              <span
                className="mt-[var(--ds-space-1)] block h-[var(--ds-space-1)] w-2/3 rounded-[var(--ds-radius-pill)]"
                style={{ backgroundColor: 'var(--ds-text-muted)', opacity: 0.2 }}
              />
            </span>
          </div>
          <span
            className="shrink-0 rounded-[var(--ds-radius-pill)] border px-[var(--ds-space-2)] py-[var(--ds-space-1)]"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-glass-card)',
              color: 'var(--ds-text-subtle)',
              fontFamily: 'var(--ds-font-mono)',
              fontSize: 'var(--ds-font-ring)',
              letterSpacing: '0.08em',
            }}
          >
            GLASS
          </span>
        </div>
      </div>
    </div>
  );
}

/** @param {{ morphed: boolean }} props */
function MorphIconArtworkPreview({ morphed }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-[calc(var(--ds-space-12)*4.5)] w-full flex-col items-center justify-center overflow-hidden border-b px-[var(--ds-space-4)] sm:h-[calc(var(--ds-space-12)*5)]"
      style={{
        borderColor: 'var(--ds-border-default)',
        backgroundColor: 'var(--ds-surface-soft)',
      }}
    >
      <div className="relative flex w-full max-w-[calc(var(--ds-space-12)*6)] items-center justify-between gap-[var(--ds-space-3)]">
        <svg
          viewBox="0 0 260 40"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-[var(--ds-space-8)] w-full -translate-y-1/2"
          style={{ color: 'var(--ds-border-hover)' }}
        >
          <path d="M 24 20 Q 130 4 236 20" fill="none" stroke="currentColor" strokeWidth="1.25" strokeDasharray="4 5" />
          <path d="M 24 20 Q 130 36 236 20" fill="none" stroke="currentColor" strokeWidth="1" strokeOpacity="0.45" />
        </svg>

        <span
          className="relative z-10 grid size-[var(--ds-space-10)] shrink-0 place-items-center rounded-[var(--ds-radius-inner)] border"
          style={{
            borderColor: 'var(--ds-border-default)',
            backgroundColor: 'var(--ds-surface-card)',
            color: 'var(--ds-text-muted)',
          }}
        >
          <Play className="size-[var(--ds-space-4)]" strokeWidth={1.7} />
        </span>

        <span
          className="relative z-10 grid size-[calc(var(--ds-space-12)+var(--ds-space-4))] shrink-0 place-items-center rounded-[var(--ds-radius-card)] border motion-safe:transition-transform motion-safe:duration-[var(--ds-duration-normal)] motion-safe:group-hover:-translate-y-[var(--ds-space-1)]"
          style={{
            borderColor: 'var(--ds-border-hover)',
            backgroundColor: 'var(--ds-surface-card)',
            color: 'var(--ds-text-primary)',
            boxShadow: 'var(--ds-shadow-float)',
          }}
        >
          <MorphIcon
            icon={morphed ? LucideSparkles : LucideShapes}
            size={28}
            strokeWidth={1.75}
            spring="snappy"
            reducedMotion="user"
          />
        </span>

        <span
          className="relative z-10 grid size-[var(--ds-space-10)] shrink-0 place-items-center rounded-[var(--ds-radius-inner)] border"
          style={{
            borderColor: 'var(--ds-border-default)',
            backgroundColor: 'var(--ds-surface-card)',
            color: 'var(--ds-text-muted)',
          }}
        >
          <Check className="size-[var(--ds-space-4)]" strokeWidth={1.7} />
        </span>
      </div>

      <div
        className="mt-[var(--ds-space-4)] flex w-full max-w-[calc(var(--ds-space-12)*6)] items-center justify-between px-[var(--ds-space-1)]"
        style={{
          fontFamily: 'var(--ds-font-mono)',
          fontSize: 'var(--ds-font-ring)',
          letterSpacing: '0.08em',
          color: 'var(--ds-text-muted)',
        }}
      >
        <span>0.00</span>
        <span>SPRING · 0.50</span>
        <span>1.00</span>
      </div>
    </div>
  );
}

/**
 * @param {Object} props
 * @param {boolean} props.collected
 * @param {string} props.itemName
 * @param {() => void} props.onToggle
 * @param {(node: HTMLButtonElement | null) => void} [props.buttonRef]
 * @param {boolean} [props.showLabel]
 */
function FavoriteToggleButton({ collected, itemName, onToggle, buttonRef, showLabel = false }) {
  const label = collected ? `取消收藏${itemName}` : `收藏${itemName}`;
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-pressed={collected}
      aria-label={label}
      title={label}
      onClick={onToggle}
      className={`inline-flex min-h-[var(--ds-space-8)] shrink-0 cursor-pointer items-center justify-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-pill)] border text-[length:var(--ds-font-sm)] transition-[background-color,border-color,color,box-shadow,transform] duration-[var(--ds-duration-fast)] motion-reduce:transition-none hover:border-[color:var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)] hover:text-[color:var(--ds-text-primary)] hover:shadow-[var(--ds-shadow-float)] motion-safe:active:scale-[0.97] ${
        collected
          ? 'border-[color:var(--ds-border-hover)] bg-[var(--ds-surface-option-active)] text-[color:var(--ds-text-primary)]'
          : 'border-[color:var(--ds-border-default)] bg-[var(--ds-surface-card)] text-[color:var(--ds-text-muted)]'
      } ${
        showLabel ? 'px-[var(--ds-space-3)]' : 'min-w-[var(--ds-space-8)] px-[var(--ds-space-2)]'
      } ${FOCUS_RING_CLASS}`}
    >
      <Star
        className="size-[var(--ds-space-4)] shrink-0"
        strokeWidth={1.7}
        fill={collected ? 'currentColor' : 'none'}
        aria-hidden="true"
      />
      {showLabel ? <span>{collected ? '已收藏' : '收藏'}</span> : null}
    </button>
  );
}

/**
 * @param {Object} props
 * @param {boolean} props.copied
 * @param {string} props.paletteName
 * @param {() => void} props.onCopy
 */
/**
 * @param {Object} props
 * @param {boolean} props.copied
 * @param {string} props.paletteName
 * @param {() => void} props.onCopy
 * @param {import('react').Ref<HTMLButtonElement>} [props.buttonRef]
 */
function CopyCssButton({ copied, paletteName, onCopy, buttonRef }) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onCopy}
      aria-label={copied ? `已复制${paletteName}的 CSS 声明` : `复制${paletteName}的 CSS 声明`}
      className={`inline-flex min-h-[var(--ds-space-8)] shrink-0 cursor-pointer items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-pill)] border border-[color:var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-3)] text-[length:var(--ds-font-sm)] text-[color:var(--ds-text-subtle)] transition-[background-color,border-color,color,box-shadow,transform] duration-[var(--ds-duration-fast)] motion-reduce:transition-none hover:border-[color:var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)] hover:text-[color:var(--ds-text-primary)] hover:shadow-[var(--ds-shadow-float)] motion-safe:active:scale-[0.97] ${FOCUS_RING_CLASS}`}
    >
      {copied ? (
        <Check className="size-[var(--ds-space-3)] shrink-0" aria-hidden="true" />
      ) : (
        <Copy className="size-[var(--ds-space-3)] shrink-0" aria-hidden="true" />
      )}
      <span className="grid">
        <span aria-hidden="true" className="invisible col-start-1 row-start-1">
          {COPY_LABEL}
        </span>
        <span className="col-start-1 row-start-1">{copied ? COPIED_LABEL : COPY_LABEL}</span>
      </span>
    </button>
  );
}

/**
 * @param {Object} props
 * @param {string} props.declaration
 * @param {string} props.paletteName
 * @param {() => void} props.onDismiss
 */
function ManualCopyFallback({ declaration, paletteName, onDismiss }) {
  const codeRef = useRef(null);

  useEffect(() => {
    const node = codeRef.current;
    if (!node) return;
    node.scrollIntoView?.({ block: 'nearest' });
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    node.focus({ preventScroll: true });
  }, [declaration]);

  return (
    <div
      className="mt-[var(--ds-space-3)] border-t pt-[var(--ds-space-3)]"
      style={{ borderColor: 'var(--ds-border-default)' }}
    >
      <div className="flex items-center justify-between gap-[var(--ds-space-2)]">
        <p style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}>
          剪贴板不可用，请手动复制声明
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className={`cursor-pointer rounded-[var(--ds-radius-item)] px-[var(--ds-space-1)] transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
          style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}
        >
          收起
        </button>
      </div>
      <code
        ref={codeRef}
        tabIndex={0}
        role="region"
        aria-label={`${paletteName}的 CSS 声明`}
        className={`mt-[var(--ds-space-2)] block cursor-text rounded-[var(--ds-radius-control)] p-[var(--ds-space-2)] select-text ${FOCUS_RING_CLASS}`}
        style={{
          backgroundColor: 'var(--ds-surface-soft)',
          color: 'var(--ds-text-primary)',
          fontFamily: 'var(--ds-font-mono)',
          fontSize: 'var(--ds-font-xs)',
          overflowWrap: 'anywhere',
        }}
      >
        {declaration}
      </code>
    </div>
  );
}

/**
 * @param {Object} props
 * @param {import('../../design-system/fixtures/lab.fixtures.js').LabPaletteItem | null} props.palette
 * @param {boolean} props.collected
 * @param {'idle' | 'copied' | 'manual'} props.copyState
 * @param {() => void} props.onCopy
 * @param {() => void} props.onDismissManual
 * @param {() => void} props.onToggleCollect
 * @param {() => void} props.onClose
 * @param {() => void} props.onRestoreFocus
 */
function PaletteDetailDialog({
  palette,
  collected,
  copyState,
  onCopy,
  onDismissManual,
  onToggleCollect,
  onClose,
  onRestoreFocus,
}) {
  const copyButtonRef = useRef(null);

  const handleDismiss = () => {
    onDismissManual();
    copyButtonRef.current?.focus();
  };

  return (
    <Dialog
      open={Boolean(palette)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="flex flex-col gap-0 overflow-hidden p-0"
        style={{
          maxWidth: 'min(calc(100vw - var(--ds-space-6)), calc(var(--ds-space-12) * 11))',
          maxHeight: 'calc(100dvh - var(--ds-space-6))',
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onRestoreFocus();
        }}
      >
        <div
          className="flex shrink-0 items-start justify-between gap-[var(--ds-space-3)] border-b px-[var(--ds-space-4)] py-[var(--ds-space-3)] sm:px-[var(--ds-space-5)]"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <div className="min-w-0 flex-1">
            <DialogTitle className="break-words" style={{ fontSize: 'var(--ds-font-heading)' }}>
              {palette ? palette.name : '配色预览'}
            </DialogTitle>
            <DialogDescription
              className="mt-[var(--ds-space-1)] break-words"
              style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-muted)' }}
            >
              {palette ? palette.source : ''}
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <Button size="sm" variant="outline" className="shrink-0">
              关闭
            </Button>
          </DialogClose>
        </div>

        {palette ? (
          <>
            <div className="min-h-0 flex-1 space-y-[var(--ds-space-3)] overflow-y-auto px-[var(--ds-space-4)] py-[var(--ds-space-4)] sm:px-[var(--ds-space-5)]">
              <div
                className="w-full rounded-[var(--ds-radius-inner)] border"
                style={{
                  height: 'clamp(calc(var(--ds-space-12) * 1.75), 24dvh, calc(var(--ds-space-12) * 3))',
                  backgroundImage: `var(${palette.cssVar})`,
                  borderColor: 'var(--ds-border-default)',
                }}
              />

              <div className="grid grid-cols-1 gap-[var(--ds-space-2)] sm:grid-cols-2">
                {[
                  { label: '起始色', value: palette.from },
                  { label: '终止色', value: palette.to },
                ].map((stop) => (
                  <div
                    key={stop.label}
                    className="flex items-center justify-between gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] border px-[var(--ds-space-3)] py-[var(--ds-space-2)]"
                    style={{
                      borderColor: 'var(--ds-border-default)',
                      backgroundColor: 'var(--ds-surface-soft)',
                    }}
                  >
                    <span style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}>
                      {stop.label}
                    </span>
                    <span className="inline-flex items-center gap-[var(--ds-space-2)]">
                      <span
                        aria-hidden="true"
                        className="size-[var(--ds-space-4)] rounded-[var(--ds-radius-pill)] border"
                        style={{ backgroundColor: stop.value, borderColor: 'var(--ds-border-default)' }}
                      />
                      <code style={{ fontFamily: 'var(--ds-font-mono)', fontSize: 'var(--ds-font-xs)' }}>
                        {stop.value}
                      </code>
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-[var(--ds-space-2)]">
                {/* 可独立复制使用的渐变声明，不依赖站内变量 */}
                <p style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}>
                  CSS
                </p>
                <code
                  className="block rounded-[var(--ds-radius-control)] border p-[var(--ds-space-3)] select-all"
                  style={{
                    borderColor: 'var(--ds-border-default)',
                    backgroundColor: 'var(--ds-surface-soft)',
                    color: 'var(--ds-text-primary)',
                    fontFamily: 'var(--ds-font-mono)',
                    fontSize: 'var(--ds-font-xs)',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {palette.declaration}
                </code>
                <p
                  className="break-words"
                  style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}
                >
                  令牌：
                  <code style={{ fontFamily: 'var(--ds-font-mono)' }}>
                    {`background: var(${palette.cssVar});`}
                  </code>
                </p>
              </div>

              {copyState === 'manual' ? (
                <ManualCopyFallback
                  declaration={palette.declaration}
                  paletteName={palette.name}
                  onDismiss={handleDismiss}
                />
              ) : null}
            </div>

            <div
              className="flex shrink-0 flex-wrap items-center justify-between gap-[var(--ds-space-2)] border-t px-[var(--ds-space-4)] py-[var(--ds-space-3)] sm:px-[var(--ds-space-5)]"
              style={{ borderColor: 'var(--ds-border-default)' }}
            >
              <CopyCssButton
                buttonRef={copyButtonRef}
                copied={copyState === 'copied'}
                paletteName={palette.name}
                onCopy={onCopy}
              />
              <FavoriteToggleButton
                collected={collected}
                itemName={`${palette.name}配色`}
                onToggle={onToggleCollect}
                showLabel
              />
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/**
 * 实验室首页（`#lab`）：交互实验浏览台 + 四色渐变收藏 + 本机收藏筛选。
 *
 * @param {Object} props
 * @param {(section: string, target?: string) => void} [props.onNavigate] 站内跳转
 */
export default function LabSection({ onNavigate }) {
  const [collection, setCollection] = useState(() => loadLabCollection(LAB_ASSET_IDS));
  const [view, setView] = useState('all');
  const [morphHovered, setMorphHovered] = useState(false);
  const [activePaletteId, setActivePaletteId] = useState(null);
  const [copyStates, setCopyStates] = useState({});
  const [copyAnnouncement, setCopyAnnouncement] = useState('');

  const paletteTriggerRef = useRef(null);
  const openedPaletteIdRef = useRef(null);
  const dialogFallbackFocusRef = useRef(null);
  const itemFocusRefs = useRef(new Map());
  const palettePreviewRefs = useRef(new Map());
  const emptyResetBtnRef = useRef(null);
  const viewGroupRef = useRef(null);
  const pendingFocusRef = useRef(null);
  const copyTimersRef = useRef(new Map());
  const copyVersionsRef = useRef(new Map());

  const {
    ids: collectedIds,
    available: storageAvailable,
    corrupted: storageCorrupted,
  } = collection;
  const collectedSet = useMemo(() => new Set(collectedIds), [collectedIds]);

  const visibleExperiments = useMemo(
    () => filterLabItems(LAB_EXPERIMENTS, collectedSet, view),
    [collectedSet, view]
  );
  const visiblePalettes = useMemo(
    () => filterLabItems(LAB_PALETTES, collectedSet, view),
    [collectedSet, view]
  );
  const orderedVisibleIds = useMemo(
    () => [...visibleExperiments.map((item) => item.id), ...visiblePalettes.map((item) => item.id)],
    [visibleExperiments, visiblePalettes]
  );

  const activePalette = useMemo(
    () => LAB_PALETTES.find((item) => item.id === activePaletteId) ?? null,
    [activePaletteId]
  );

  const viewItems = useMemo(
    () => [
      { value: 'all', label: '全部探索' },
      { value: 'saved', label: `我的收藏 (${collectedIds.length})` },
    ],
    [collectedIds.length]
  );

  const focusViewRadio = () => {
    const container = viewGroupRef.current;
    if (!container) return;
    const target =
      container.querySelector('[role="radio"][aria-checked="true"]') ??
      container.querySelector('[role="radio"]');
    if (isElementFocusable(target)) {
      target.focus();
    }
  };

  const isSavedEmpty = view === 'saved' && orderedVisibleIds.length === 0;
  // 读写异常始终提示；正常状态下仅在「我的收藏」视图提示本地保存范围
  const storageNotice = !storageAvailable
    ? '本地存储不可用，当前收藏仅本次浏览有效。'
    : storageCorrupted
      ? '收藏记录无法读取，重新收藏后会保存新记录。'
      : view === 'saved'
        ? '仅保存在此浏览器'
        : '';

  useEffect(
    () => () => {
      for (const timer of copyTimersRef.current.values()) window.clearTimeout(timer);
      copyTimersRef.current.clear();
      copyVersionsRef.current.clear();
    },
    []
  );

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;

    if (pending.type === 'item') {
      const target = itemFocusRefs.current.get(pending.id);
      if (isElementFocusable(target)) {
        target.focus();
        return;
      }
    }
    if (pending.type === 'empty' && isElementFocusable(emptyResetBtnRef.current)) {
      emptyResetBtnRef.current.focus();
      return;
    }
    if (pending.type === 'all-view') {
      focusViewRadio();
    }
  }, [collectedIds, view]);

  const registerRef = (mapRef, id) => (node) => {
    if (node) mapRef.current.set(id, node);
    else mapRef.current.delete(id);
  };

  const handleToggleCollect = (id, fromDialog = false) => {
    const wasCollected = collectedSet.has(id);
    if (view === 'saved') {
      if (wasCollected) {
        const nextId = getNextFocusId(orderedVisibleIds, id);
        const target = nextId ? { type: 'item', id: nextId } : { type: 'empty' };
        if (fromDialog) dialogFallbackFocusRef.current = target;
        else pendingFocusRef.current = target;
      } else if (fromDialog) {
        dialogFallbackFocusRef.current = null;
      }
    }

    const nextIds = toggleLabCollection(collectedIds, id);
    const saved = saveLabCollection(nextIds);
    setCollection({ ids: nextIds, available: saved, corrupted: false });
  };

  const handleRestoreDialogFocus = () => {
    const fallback = dialogFallbackFocusRef.current;
    dialogFallbackFocusRef.current = null;

    const trigger = paletteTriggerRef.current;
    if (isElementFocusable(trigger)) {
      trigger.focus();
      return;
    }

    const preview = openedPaletteIdRef.current
      ? palettePreviewRefs.current.get(openedPaletteIdRef.current)
      : null;
    if (isElementFocusable(preview)) {
      preview.focus();
      return;
    }

    if (fallback?.type === 'item') {
      const neighbor = itemFocusRefs.current.get(fallback.id);
      if (isElementFocusable(neighbor)) {
        neighbor.focus();
        return;
      }
    }

    if (isElementFocusable(emptyResetBtnRef.current)) {
      emptyResetBtnRef.current.focus();
      return;
    }

    const firstVisible = orderedVisibleIds[0] ? itemFocusRefs.current.get(orderedVisibleIds[0]) : null;
    if (isElementFocusable(firstVisible)) {
      firstVisible.focus();
      return;
    }

    focusViewRadio();
  };

  const handleBackToAll = () => {
    pendingFocusRef.current = { type: 'all-view' };
    setView('all');
  };

  const clearPaletteCopyTimer = (copyKey) => {
    const existing = copyTimersRef.current.get(copyKey);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      copyTimersRef.current.delete(copyKey);
    }
  };

  const handleDismissManual = (copyKey) => {
    clearPaletteCopyTimer(copyKey);
    setCopyStates((prev) => ({ ...prev, [copyKey]: 'idle' }));
  };

  const handleCopyPalette = async (palette, copyKey = palette.id) => {
    clearPaletteCopyTimer(copyKey);
    const nextVersion = (copyVersionsRef.current.get(copyKey) ?? 0) + 1;
    copyVersionsRef.current.set(copyKey, nextVersion);

    const clipboard = navigator.clipboard;
    if (!clipboard?.writeText) {
      setCopyStates((prev) => ({ ...prev, [copyKey]: 'manual' }));
      setCopyAnnouncement(`剪贴板不可用，请手动复制「${palette.name}」的 CSS 声明`);
      return;
    }

    try {
      await clipboard.writeText(palette.declaration);
      if (copyVersionsRef.current.get(copyKey) !== nextVersion) return;
      setCopyStates((prev) => ({ ...prev, [copyKey]: 'copied' }));
      setCopyAnnouncement(`已复制「${palette.name}」的 CSS 声明`);
      const timer = window.setTimeout(() => {
        copyTimersRef.current.delete(copyKey);
        setCopyStates((prev) => ({ ...prev, [copyKey]: 'idle' }));
      }, COPY_FEEDBACK_MS);
      copyTimersRef.current.set(copyKey, timer);
    } catch {
      if (copyVersionsRef.current.get(copyKey) !== nextVersion) return;
      setCopyStates((prev) => ({ ...prev, [copyKey]: 'manual' }));
      setCopyAnnouncement(`剪贴板不可用，请手动复制「${palette.name}」的 CSS 声明`);
    }
  };

  const openPaletteDialog = (palette, event) => {
    paletteTriggerRef.current = event.currentTarget;
    openedPaletteIdRef.current = palette.id;
    dialogFallbackFocusRef.current = null;
    setActivePaletteId(palette.id);
  };

  return (
    <div className="min-w-0 space-y-[var(--ds-space-8)]">
      <header className="space-y-[var(--ds-space-3)]">
        <div className="flex flex-wrap items-center justify-between gap-x-[var(--ds-space-6)] gap-y-[var(--ds-space-4)]">
          <h1
            className={`w-fit max-w-full rounded-[var(--ds-radius-item)] font-bold tracking-tight break-words ${FOCUS_RING_CLASS}`}
            style={{ fontSize: 'var(--ds-font-large)' }}
          >
            实验室
          </h1>

          <div ref={viewGroupRef} className="max-w-full">
            <JellyRadio
              items={viewItems}
              value={view}
              onChange={(nextView) => setView(String(nextView))}
              compact
              ariaLabel="实验室内容筛选"
              className="max-w-full flex-wrap"
            />
          </div>
        </div>

        {storageNotice ? (
          <p style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}>
            {storageNotice}
          </p>
        ) : null}
      </header>

      <p role="status" aria-live="polite" className="sr-only">
        {copyAnnouncement}
      </p>

      {isSavedEmpty ? (
        <section
          aria-labelledby="lab-empty-heading"
          className="flex flex-col items-center justify-center gap-[var(--ds-space-4)] rounded-[var(--ds-radius-card)] border px-[var(--ds-space-5)] py-[var(--ds-space-12)] text-center"
          style={{
            borderColor: 'var(--ds-border-default)',
            backgroundColor: 'var(--ds-surface-soft)',
          }}
        >
          <span
            aria-hidden="true"
            className="grid size-[var(--ds-space-10)] place-items-center rounded-[var(--ds-radius-pill)] border"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-card)',
              color: 'var(--ds-text-muted)',
            }}
          >
            <Bookmark className="size-[var(--ds-space-4)]" strokeWidth={1.7} />
          </span>
          <h2
            id="lab-empty-heading"
            className="font-semibold"
            style={{ fontSize: 'var(--ds-font-heading)' }}
          >
            还没有收藏项目
          </h2>
          <Button ref={emptyResetBtnRef} variant="outline" size="sm" onClick={handleBackToAll}>
            返回全部探索
          </Button>
        </section>
      ) : null}

      {visibleExperiments.length > 0 ? (
        <section aria-labelledby="lab-experiments-heading" className="space-y-[var(--ds-space-4)]">
          <h2
            id="lab-experiments-heading"
            className="flex items-baseline gap-[var(--ds-space-2)] font-semibold"
            style={{ fontSize: 'var(--ds-font-metric)' }}
          >
            <span aria-hidden="true" style={MONO_LABEL_STYLE}>
              01 /
            </span>
            交互实验
          </h2>

          <div
            className={`grid gap-[var(--ds-space-5)] ${
              visibleExperiments.length === 1
                ? 'grid-cols-1'
                : visibleExperiments.length === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {visibleExperiments.map((entry, index) => {
              const isCollected = collectedSet.has(entry.id);
              const isBackground = entry.id === 'backgrounds';
              const isGlasswork = entry.id === 'glasswork';
              const isMorphIcon = entry.id === 'morphicons';
              const spanClass =
                visibleExperiments.length === 3 && index === 2
                  ? 'md:col-span-2 lg:col-span-1'
                  : '';

              return (
                <article
                  key={entry.id}
                  className={`flex min-w-0 flex-col overflow-hidden rounded-[var(--ds-radius-card)] border transition-colors motion-reduce:transition-none hover:border-[var(--ds-border-hover)] ${spanClass}`}
                  style={{
                    borderColor: 'var(--ds-border-default)',
                    backgroundColor: 'var(--ds-surface-card)',
                  }}
                >
                  <a
                    href={`#${entry.section}`}
                    onClick={createDocLinkHandler(onNavigate, entry.section)}
                    onMouseEnter={isMorphIcon ? () => setMorphHovered(true) : undefined}
                    onMouseLeave={isMorphIcon ? () => setMorphHovered(false) : undefined}
                    onFocus={isMorphIcon ? () => setMorphHovered(true) : undefined}
                    onBlur={isMorphIcon ? () => setMorphHovered(false) : undefined}
                    className={`group flex flex-1 flex-col rounded-t-[var(--ds-radius-card)] ${FOCUS_RING_CLASS}`}
                  >
                    {isBackground ? (
                      <BackgroundArtworkPreview />
                    ) : isGlasswork ? (
                      <GlassworkArtworkPreview />
                    ) : (
                      <MorphIconArtworkPreview morphed={morphHovered} />
                    )}

                    <div className="flex flex-1 flex-wrap items-center justify-between gap-x-[var(--ds-space-2)] gap-y-[var(--ds-space-1)] px-[var(--ds-space-5)] py-[var(--ds-space-4)]">
                      <h3
                        className="font-semibold"
                        style={{
                          fontSize: 'var(--ds-font-heading)',
                          color: 'var(--ds-text-primary)',
                        }}
                      >
                        {entry.label}
                      </h3>
                      <span
                        className="inline-flex shrink-0 items-center gap-[var(--ds-space-1)]"
                        style={{
                          fontSize: 'var(--ds-font-sm)',
                          color: 'var(--ds-text-muted)',
                        }}
                      >
                        <span>{entry.actionLabel}</span>
                        <ArrowRight
                          className="size-[var(--ds-space-4)] motion-safe:transition-transform motion-safe:duration-[var(--ds-duration-fast)] motion-safe:group-hover:translate-x-[var(--ds-space-1)]"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </a>

                  <div
                    className="flex flex-wrap items-center justify-between gap-x-[var(--ds-space-3)] gap-y-[var(--ds-space-2)] border-t px-[var(--ds-space-5)] py-[var(--ds-space-3)]"
                    style={{ borderColor: 'var(--ds-border-default)' }}
                  >
                    <span className="min-w-0 break-words" style={MONO_LABEL_STYLE}>
                      {entry.meta}
                    </span>
                    <FavoriteToggleButton
                      collected={isCollected}
                      itemName={entry.label}
                      onToggle={() => handleToggleCollect(entry.id)}
                      buttonRef={registerRef(itemFocusRefs, entry.id)}
                      showLabel
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {visiblePalettes.length > 0 ? (
        <section
          aria-labelledby="lab-palettes-heading"
          className="space-y-[var(--ds-space-4)] border-t pt-[var(--ds-space-6)]"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <h2
            id="lab-palettes-heading"
            className="flex items-baseline gap-[var(--ds-space-2)] font-semibold"
            style={{ fontSize: 'var(--ds-font-metric)' }}
          >
            <span aria-hidden="true" style={MONO_LABEL_STYLE}>
              02 /
            </span>
            渐变收藏
          </h2>

          <div className="grid grid-cols-1 gap-[var(--ds-space-4)] sm:grid-cols-2 lg:grid-cols-4">
            {visiblePalettes.map((palette) => {
              const isCollected = collectedSet.has(palette.id);
              const copyState = copyStates[palette.id] ?? 'idle';

              return (
                <article
                  key={palette.id}
                  className="flex min-w-0 flex-col overflow-hidden rounded-[var(--ds-radius-card)] border transition-colors motion-reduce:transition-none hover:border-[var(--ds-border-hover)]"
                  style={{
                    borderColor: 'var(--ds-border-default)',
                    backgroundColor: 'var(--ds-surface-card)',
                  }}
                >
                  <button
                    ref={registerRef(palettePreviewRefs, palette.id)}
                    type="button"
                    onClick={(event) => openPaletteDialog(palette, event)}
                    aria-label={`放大预览${palette.name}渐变，查看色值与 CSS 变量`}
                    className={`group relative block h-[calc(var(--ds-space-12)*2.75)] w-full cursor-pointer border-b text-left ${FOCUS_RING_CLASS}`}
                    style={{
                      backgroundImage: `var(${palette.cssVar})`,
                      borderColor: 'var(--ds-border-default)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute right-[var(--ds-space-3)] bottom-[var(--ds-space-3)] inline-flex size-[var(--ds-space-7)] items-center justify-center rounded-[var(--ds-radius-pill)] border opacity-80 transition-opacity motion-reduce:transition-none group-hover:opacity-100 group-focus-visible:opacity-100"
                      style={{
                        borderColor: 'var(--ds-border-default)',
                        backgroundColor: 'var(--ds-surface-glass-card)',
                        color: 'var(--ds-text-primary)',
                      }}
                    >
                      <Maximize2 className="size-[var(--ds-space-3)]" strokeWidth={1.75} />
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-[var(--ds-space-4)]">
                    <h3
                      className="font-semibold"
                      style={{
                        fontSize: 'var(--ds-font-heading)',
                        color: 'var(--ds-text-primary)',
                      }}
                    >
                      {palette.name}
                    </h3>

                    <div className="mt-[var(--ds-space-3)] flex items-center justify-between gap-[var(--ds-space-2)]">
                      <CopyCssButton
                        copied={copyState === 'copied'}
                        paletteName={palette.name}
                        onCopy={() => handleCopyPalette(palette)}
                      />
                      <FavoriteToggleButton
                        collected={isCollected}
                        itemName={`${palette.name}配色`}
                        onToggle={() => handleToggleCollect(palette.id)}
                        buttonRef={registerRef(itemFocusRefs, palette.id)}
                      />
                    </div>

                    {copyState === 'manual' ? (
                      <ManualCopyFallback
                        declaration={palette.declaration}
                        paletteName={palette.name}
                        onDismiss={() => handleDismissManual(palette.id)}
                      />
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      <PaletteDetailDialog
        palette={activePalette}
        collected={activePalette ? collectedSet.has(activePalette.id) : false}
        copyState={activePalette ? copyStates[`dialog:${activePalette.id}`] ?? 'idle' : 'idle'}
        onCopy={() => {
          if (activePalette) handleCopyPalette(activePalette, `dialog:${activePalette.id}`);
        }}
        onDismissManual={() => {
          if (activePalette) handleDismissManual(`dialog:${activePalette.id}`);
        }}
        onToggleCollect={() => {
          if (activePalette) handleToggleCollect(activePalette.id, true);
        }}
        onClose={() => {
          if (activePalette) handleDismissManual(`dialog:${activePalette.id}`);
          setActivePaletteId(null);
        }}
        onRestoreFocus={handleRestoreDialogFocus}
      />
    </div>
  );
}
