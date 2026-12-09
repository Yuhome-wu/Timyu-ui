import { useEffect, useId, useRef, useState } from 'react';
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
        changeOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        changeOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={instanceId}>
        <div ref={containerRef} className="relative inline-block">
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
              style={{ borderRadius: 10 }}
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
                role="dialog"
                aria-label={label}
                layoutId={sharedId}
                transition={{ layout: spring }}
                style={{ borderRadius: 16, zIndex: 'var(--ds-z-dropdown)' }}
                className="ds-overlay-surface absolute top-0 left-0 w-72 max-w-[calc(100vw-2rem)] border p-4 outline-none"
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
