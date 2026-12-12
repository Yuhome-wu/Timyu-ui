import { useState } from 'react';
import {
  AnimatePresence, MotionConfig, animate, motion, useDragControls, useMotionValue, useReducedMotion,
} from 'motion/react';
import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';

const spring = { type: 'spring', stiffness: 340, damping: 32 };

/**
 * @typedef {Object} SpringDrawerProps
 * @property {import('react').ReactElement} trigger Focusable button receiving Radix trigger props.
 * @property {string} title Accessible dialog title.
 * @property {import('react').ReactNode} description Dialog description.
 * @property {import('react').ReactNode} children Drawer body and actions. Use DialogClose for closing actions.
 * @property {'bottom' | 'right'} [direction] Screen edge that the drawer opens from.
 * @property {string} [closeLabel] Accessible label for the close button.
 */

/** @param {SpringDrawerProps} props */
export default function SpringDrawer({
  trigger, title, description, children, direction = 'bottom', closeLabel = '关闭',
}) {
  const [open, setOpen] = useState(false);
  const dragControls = useDragControls();
  const position = useMotionValue(0);
  const reducedMotion = useReducedMotion();
  const bottom = direction === 'bottom';
  const axis = bottom ? 'y' : 'x';
  const transition = reducedMotion ? { duration: 0 } : spring;

  const onDragEnd = (event, { offset, velocity }) => {
    position.stop();
    if (event.type === 'pointerup' && (offset[axis] >= 96 || (offset[axis] >= 12 && velocity[axis] >= 650))) {
      setOpen(false);
    } else if (reducedMotion) {
      position.set(0);
    } else {
      animate(position, 0, spring);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
        <AnimatePresence initial={false}>
          {open && (
            <Dialog.Portal key="drawer" forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  className="ds-overlay-scrim fixed inset-0 z-50"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.18 }}
                />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.div
                  className={`ds-overlay-surface fixed z-50 flex flex-col border outline-none ${bottom
                    ? 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-[var(--ds-radius-popover)] pt-[var(--ds-space-10)]'
                    : 'inset-y-0 right-0 w-[min(26rem,calc(100%-1rem))] rounded-l-[var(--ds-radius-popover)] pl-[var(--ds-space-7)]'}`}
                  style={{ [axis]: position }}
                  initial={reducedMotion ? false : { [axis]: '100%' }}
                  animate={{ [axis]: 0 }}
                  exit={{ [axis]: '100%' }}
                  transition={transition}
                  drag={axis}
                  dragControls={dragControls}
                  dragListener={false}
                  dragMomentum={false}
                  dragConstraints={bottom ? { top: 0 } : { left: 0 }}
                  dragElastic={0.16}
                  onDragEnd={onDragEnd}
                >
                  <div
                    aria-hidden="true"
                    onPointerDown={(event) => dragControls.start(event)}
                    className={`absolute grid touch-none select-none place-items-center cursor-grab active:cursor-grabbing ${bottom
                      ? 'inset-x-[var(--ds-space-12)] top-0 h-[var(--ds-space-8)]'
                      : 'inset-y-[var(--ds-space-12)] left-0 w-[var(--ds-space-7)]'}`}
                  >
                    <span
                      className={`rounded-[var(--ds-radius-pill)] bg-(--ds-text-muted)/50 ${bottom
                        ? 'h-[var(--ds-space-1)] w-[var(--ds-space-10)]'
                        : 'h-[var(--ds-space-10)] w-[var(--ds-space-1)]'}`}
                    />
                  </div>
                  <div className={`min-h-0 overflow-y-auto overscroll-contain px-[var(--ds-space-5)] pb-[var(--ds-space-6)] ${bottom ? 'mx-auto w-full max-w-lg' : 'pt-[var(--ds-space-6)]'}`}>
                    <Dialog.Title className="pr-[var(--ds-space-10)] text-[length:var(--ds-font-heading)] font-semibold">{title}</Dialog.Title>
                    <Dialog.Description className="mt-[var(--ds-space-2)] text-[length:var(--ds-font-body)] text-(--ds-text-muted)">
                      {description}
                    </Dialog.Description>
                    {children}
                  </div>
                  <Dialog.Close
                    aria-label={closeLabel}
                    className="ds-overlay-close absolute top-[var(--ds-space-3)] right-[var(--ds-space-3)]"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </Dialog.Close>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </MotionConfig>
  );
}
