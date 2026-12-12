import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion } from 'motion/react';

const spring = { type: 'spring', bounce: 0.08, duration: 0.3 };
const fade = { duration: 0.2, ease: 'easeOut' };

/**
 * @typedef {Object} MorphingPopoverProps
 * @property {import('react').ReactNode} trigger Visible contents of the trigger button.
 * @property {string} label Accessible name for the popover.
 * @property {import('react').ReactNode} children Popover contents.
 * @property {string} [layoutId] Shared layout ID scoped to this instance.
 * @property {boolean} [open] Controlled open state.
 * @property {boolean} [defaultOpen] Initial state when uncontrolled.
 * @property {(open: boolean) => void} [onOpenChange] Called when the open state is requested to change.
 */

/** @param {MorphingPopoverProps} props */
export default function MorphingPopover({
  trigger,
  label,
  children,
  layoutId = 'popover-surface',
  open,
  defaultOpen = false,
  onOpenChange,
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const restoreFocusRef = useRef(false);
  const focusInsideRef = useRef(false);
  const instanceId = useId();
  const reducedMotion = useReducedMotion();
  const isOpen = open ?? internalOpen;
  const sharedId = reducedMotion ? undefined : `${instanceId}-${layoutId}`;
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(6px)' };
  const visible = reducedMotion ? { opacity: 1 } : { opacity: 1, filter: 'blur(0px)' };

  const changeOpen = (nextOpen) => {
    if (open === undefined) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const onPointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        // 外部点击关闭：不抢焦点，也不在关闭后还焦。
        focusInsideRef.current = false;
        changeOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        restoreFocusRef.current = true;
        changeOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) {
      // 关闭后的首个 commit：触发按钮已真实挂载，此时还焦才生效（Esc / 表单保存）。
      if (restoreFocusRef.current) {
        restoreFocusRef.current = false;
        triggerRef.current?.focus();
      }
      return undefined;
    }

    const panel = panelRef.current;
    const first = panel?.querySelector(
      'input:not([type="hidden"]), select, textarea, button, [href], [tabindex]:not([tabindex="-1"])'
    );
    (first ?? panel)?.focus();
    focusInsideRef.current = true;

    return () => {
      if (focusInsideRef.current) restoreFocusRef.current = true;
      focusInsideRef.current = false;
    };
  }, [isOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={instanceId}>
        <div
          ref={containerRef}
          className="relative block w-full max-w-[calc(var(--ds-layout-sidebar-width)+var(--ds-space-8))]"
        >
          {/* Footprint spacer preserves layout height/width while open without duplicating layoutId */}
          {isOpen ? (
            <div
              aria-hidden="true"
              className="invisible inline-flex min-h-10 items-center justify-center gap-2 border px-3 text-sm font-medium"
            >
              {trigger}
            </div>
          ) : (
            <motion.button
              ref={triggerRef}
              type="button"
              layoutId={sharedId}
              transition={{ layout: spring }}
              onClick={() => changeOpen(true)}
              aria-expanded={false}
              aria-haspopup="dialog"
              style={{ borderRadius: 'var(--ds-radius-inner)' }}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 border border-(--ds-border-default) bg-(--ds-surface-card) px-3 text-sm font-medium text-(--ds-text-primary) shadow-xs transition-colors hover:border-(--ds-border-hover) hover:bg-(--ds-surface-hover)"
            >
              <motion.span layout="position" className="inline-flex items-center gap-2">
                {trigger}
              </motion.span>
            </motion.button>
          )}

          <AnimatePresence>
            {isOpen ? (
              <motion.div
                key="popover-panel"
                ref={panelRef}
                role="dialog"
                aria-label={label}
                tabIndex={-1}
                layoutId={sharedId}
                transition={{ layout: spring }}
                style={{ borderRadius: 'var(--ds-radius-popover)', zIndex: 'var(--ds-z-dropdown)' }}
                className="ds-overlay-surface absolute top-0 left-0 w-full border p-4 outline-none"
                onFocus={() => {
                  focusInsideRef.current = true;
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) focusInsideRef.current = false;
                }}
              >
                <motion.div
                  initial={hidden}
                  animate={visible}
                  exit={hidden}
                  transition={fade}
                >
                  {children}
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
