import { useId, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';

const spring = { type: 'spring', bounce: 0.05, duration: 0.28 };
const fade = { duration: 0.16, ease: 'easeOut' };

/**
 * @typedef {Object} MorphingDialogProps
 * @property {string} title Shared trigger and accessible dialog title.
 * @property {import('react').ReactNode} description Dialog description.
 * @property {import('react').ReactNode} [icon] Icon shared by both surfaces.
 * @property {import('react').ReactNode} [badge] Status displayed on both surfaces.
 * @property {import('react').ReactNode} children Dialog body and actions. Use DialogClose for closing actions.
 * @property {string} [layoutId] Shared layout ID scoped to this instance.
 * @property {string} [closeLabel] Accessible label for the close button.
 */

/** @param {MorphingDialogProps} props */
export default function MorphingDialog({
  title,
  description,
  icon,
  badge,
  children,
  layoutId = 'dialog-surface',
  closeLabel = '关闭',
}) {
  const [open, setOpen] = useState(false);
  const instanceId = useId();
  const reducedMotion = useReducedMotion();
  const sharedId = reducedMotion ? undefined : `${instanceId}-${layoutId}`;
  const titleId = sharedId && `${sharedId}-title`;
  const iconId = sharedId && `${sharedId}-icon`;
  const badgeId = sharedId && `${sharedId}-badge`;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={instanceId}>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          {/* Only attach layoutId to Trigger while closed so only ONE node owns each layoutId at a time */}
          {open ? (
            <div
              aria-hidden="true"
              className="invisible flex min-h-20 w-full items-center gap-[var(--ds-space-3)] rounded-[var(--ds-radius-card)] border p-[var(--ds-space-3)]"
            >
              {icon ? <span>{icon}</span> : null}
              <span className="min-w-0 flex-1 text-[length:var(--ds-font-body)] font-semibold">{title}</span>
              {badge ? <span>{badge}</span> : null}
            </div>
          ) : (
            <Dialog.Trigger asChild>
              <motion.button
                type="button"
                layoutId={sharedId}
                transition={{ layout: spring }}
                style={{ borderRadius: 'var(--ds-radius-card)' }}
                className="flex min-h-20 w-full cursor-pointer items-center gap-[var(--ds-space-3)] border border-(--ds-border-default) bg-(--ds-surface-card) p-[var(--ds-space-3)] text-left text-(--ds-text-primary) shadow-xs outline-offset-4 transition-colors hover:border-(--ds-border-hover) hover:bg-(--ds-surface-soft)"
              >
                {icon ? (
                  <motion.span layoutId={iconId} layout="position">
                    {icon}
                  </motion.span>
                ) : null}
                <motion.span
                  layoutId={titleId}
                  layout="position"
                  className="min-w-0 flex-1 text-[length:var(--ds-font-body)] font-semibold"
                >
                  {title}
                </motion.span>
                {badge ? (
                  <motion.span layoutId={badgeId} layout="position">
                    {badge}
                  </motion.span>
                ) : null}
              </motion.button>
            </Dialog.Trigger>
          )}

          <AnimatePresence initial={false}>
            {open ? (
              <Dialog.Portal key="dialog" forceMount>
                <Dialog.Overlay asChild>
                  <motion.div
                    className="ds-overlay-scrim fixed inset-0 z-50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={fade}
                  />
                </Dialog.Overlay>
                <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
                  <Dialog.Content asChild>
                    <motion.div
                      layoutId={sharedId}
                      style={{ borderRadius: 'var(--ds-radius-popover)' }}
                      initial={reducedMotion ? { opacity: 0 } : false}
                      animate={{ opacity: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : undefined}
                      transition={{ layout: spring, opacity: fade }}
                      className="ds-overlay-surface pointer-events-auto relative max-h-[calc(100dvh-var(--ds-space-8))] w-full max-w-lg overflow-y-auto overscroll-contain border p-[var(--ds-space-6)] outline-none"
                    >
                      <div className="flex flex-wrap items-center gap-[var(--ds-space-3)] pr-[var(--ds-space-10)]">
                        {icon ? (
                          <motion.span layoutId={iconId} layout="position">
                            {icon}
                          </motion.span>
                        ) : null}
                        <Dialog.Title asChild>
                          <motion.h2
                            layoutId={titleId}
                            layout="position"
                            className="text-[length:var(--ds-font-heading)] font-semibold"
                          >
                            {title}
                          </motion.h2>
                        </Dialog.Title>
                        {badge ? (
                          <motion.span layoutId={badgeId} layout="position">
                            {badge}
                          </motion.span>
                        ) : null}
                      </div>
                      <Dialog.Description className="mt-[var(--ds-space-3)] text-[length:var(--ds-font-body)] text-(--ds-text-muted)">
                        {description}
                      </Dialog.Description>
                      {children}
                      <Dialog.Close
                        aria-label={closeLabel}
                        className="ds-overlay-close absolute top-[var(--ds-space-4)] right-[var(--ds-space-4)]"
                      >
                        <X aria-hidden="true" className="size-4" />
                      </Dialog.Close>
                    </motion.div>
                  </Dialog.Content>
                </div>
              </Dialog.Portal>
            ) : null}
          </AnimatePresence>
        </Dialog.Root>
      </LayoutGroup>
    </MotionConfig>
  );
}
