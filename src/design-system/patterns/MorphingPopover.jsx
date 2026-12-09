import { useId, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { Popover } from 'radix-ui';

const spring = { type: 'spring', bounce: 0.08, duration: 0.30 };
const fade = { duration: 0.22, ease: 'easeOut' };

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
  trigger, label, children, layoutId = 'surface', open, defaultOpen = false, onOpenChange,
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const instanceId = useId();
  const reducedMotion = useReducedMotion();
  const isOpen = open ?? internalOpen;
  const sharedId = reducedMotion ? undefined : layoutId;
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(8px)' };
  const visible = reducedMotion ? { opacity: 1 } : { opacity: 1, filter: 'blur(0px)' };

  const changeOpen = (nextOpen) => {
    if (open === undefined) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={instanceId}>
        <Popover.Root open={isOpen} onOpenChange={changeOpen}>
          <Popover.Trigger asChild>
            <motion.button
              type="button"
              layoutId={sharedId}
              transition={{ layout: spring }}
              style={{ borderRadius: 8 }}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 border border-(--ds-border-default) bg-(--ds-surface-card) px-3 text-sm font-medium text-(--ds-text-primary) shadow-xs transition-colors hover:bg-(--ds-surface-hover)"
            >
              {trigger}
            </motion.button>
          </Popover.Trigger>
          <AnimatePresence initial={false}>
            {isOpen && (
              <Popover.Portal key="popover" forceMount>
                <Popover.Content
                  asChild
                  aria-label={label}
                  align="start"
                  sideOffset={8}
                  collisionPadding={12}
                  style={{ zIndex: 'var(--ds-z-dropdown)' }}
                >
                  <motion.div
                    layoutId={sharedId}
                    transition={{ layout: spring }}
                    className="ds-overlay-surface w-72 max-w-(--radix-popover-content-available-width) rounded-2xl border p-4 outline-none"
                    style={{ borderRadius: 16 }}
                  >
                    <motion.div initial={hidden} animate={visible} exit={hidden} transition={fade}>
                      {children}
                    </motion.div>
                  </motion.div>
                </Popover.Content>
              </Popover.Portal>
            )}
          </AnimatePresence>
        </Popover.Root>
      </LayoutGroup>
    </MotionConfig>
  );
}
