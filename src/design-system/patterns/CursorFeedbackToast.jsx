import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react';
import { MOTION_TOKENS, SURFACE_TOKENS, TYPOGRAPHY_TOKENS } from '../tokens/index.js';

const PRESET = MOTION_TOKENS.presets.cursorFeedback;

const TONE_PALETTE = {
  success: {
    bg: 'var(--ds-status-success-bg)',
    border: 'var(--ds-status-success-border)',
    titleColor: 'var(--ds-status-success-text)',
    descColor: 'var(--ds-status-success-text)',
    iconColor: 'var(--ds-status-success)',
    Icon: CircleCheckIcon,
  },
  info: {
    bg: 'var(--ds-status-info-bg)',
    border: 'var(--ds-status-info-border)',
    titleColor: 'var(--ds-text-primary)',
    descColor: 'var(--ds-text-muted)',
    iconColor: 'var(--ds-status-info)',
    Icon: InfoIcon,
  },
  warning: {
    bg: 'var(--ds-status-warning-bg)',
    border: 'var(--ds-status-warning-border)',
    titleColor: 'var(--ds-status-warning-text)',
    descColor: 'var(--ds-status-warning-text)',
    iconColor: 'var(--ds-status-warning)',
    Icon: TriangleAlertIcon,
  },
};

/**
 * Create an isolated cursor-anchored feedback event bus so multiple apps or docs demos
 * can trigger contextual floating feedback without global state collisions.
 */
export function createCursorFeedbackBus() {
  let idCounter = 0;
  let lastPointer = { x: 0, y: 0, hasPointer: false };
  let listening = false;
  const listeners = new Set();

  const ensurePointer = () => {
    if (listening || typeof window === 'undefined') return;
    listening = true;
    const track = (e) => {
      if (
        typeof e.clientX === 'number' &&
        typeof e.clientY === 'number' &&
        (e.clientX !== 0 || e.clientY !== 0)
      ) {
        lastPointer = { x: e.clientX, y: e.clientY, hasPointer: true };
      }
    };
    window.addEventListener('pointerdown', track, { capture: true, passive: true });
    window.addEventListener('pointermove', track, { capture: true, passive: true });
    window.addEventListener('click', track, { capture: true, passive: true });
  };

  const emit = (type, title, options = {}) => {
    ensurePointer();
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const item = {
      id: ++idCounter,
      type,
      title,
      description: options.description || '',
      x: options.x ?? (lastPointer.hasPointer ? lastPointer.x : vw / 2),
      y: options.y ?? (lastPointer.hasPointer ? lastPointer.y : vh / 2),
      duration:
        options.duration ??
        (options.description ? PRESET.holdLongMs : PRESET.holdShortMs),
    };
    listeners.forEach((fn) => fn(item));
  };

  return {
    ensurePointer,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    success: (title, options) => emit('success', title, options),
    info: (title, options) => emit('info', title, options),
    warning: (title, options) => emit('warning', title, options),
  };
}

export const dsFeedbackToast = createCursorFeedbackBus();

function clampToViewport(x, y, hasDescription) {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const estWidth = hasDescription ? 296 : 220;
  const estHeight = hasDescription ? 74 : 42;
  const pad = 12;

  const left = Math.max(pad, Math.min(x - estWidth / 2, vw - estWidth - pad));
  let top = y - estHeight - PRESET.anchorOffsetY;
  if (top < pad) {
    top = Math.min(y + 18, vh - estHeight - pad);
  }
  return { left, top };
}

/**
 * Reusable Cursor-Anchored Feedback Toast Host (Light V1.0 Canonical).
 *
 * @param {{ bus?: ReturnType<typeof createCursorFeedbackBus> }} props
 */
export default function CursorFeedbackToast({ bus = dsFeedbackToast }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    bus.ensurePointer();
    const timers = new Map();
    const unsubscribe = bus.subscribe((item) => {
      setItems((prev) => [...prev.slice(-(PRESET.maxVisible - 1)), item]);
      const timer = window.setTimeout(() => {
        setItems((prev) => prev.filter((it) => it.id !== item.id));
        timers.delete(item.id);
      }, item.duration);
      timers.set(item.id, timer);
    });

    return () => {
      unsubscribe();
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, [bus]);

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: SURFACE_TOKENS.zIndex.toast,
      }}
    >
      <AnimatePresence>
        {items.map((item) => {
          const tone = TONE_PALETTE[item.type] || TONE_PALETTE.info;
          const IconComp = tone.Icon;
          const { left, top } = clampToViewport(
            item.x,
            item.y,
            Boolean(item.description)
          );

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.94, y: 5 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
                transition: { duration: PRESET.enterDuration, ease: 'easeOut' },
              }}
              exit={{
                opacity: 0,
                scale: 0.97,
                y: PRESET.exitOffsetY,
                transition: {
                  duration: PRESET.exitDuration,
                  ease: MOTION_TOKENS.easing.smoothOut,
                },
              }}
              style={{
                position: 'fixed',
                left,
                top,
                maxWidth: 300,
                background: tone.bg,
                border: `1px solid ${tone.border}`,
                borderRadius: 10,
                padding: item.description ? '8px 12px' : '7px 11px',
                boxShadow: 'var(--ds-shadow-toast)',
                backdropFilter: 'blur(8px)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                fontFamily: TYPOGRAPHY_TOKENS.fontFamily.sans,
              }}
            >
              <IconComp
                size={15}
                style={{ color: tone.iconColor, flexShrink: 0, marginTop: 2 }}
              />
              <div style={{ minWidth: 0 }}>
                <p
                  style={{
                    margin: 0,
                    fontSize: 12.5,
                    fontWeight: 600,
                    lineHeight: 1.35,
                    color: tone.titleColor,
                  }}
                >
                  {item.title}
                </p>
                {item.description ? (
                  <p
                    style={{
                      margin: '2px 0 0',
                      fontSize: 11.5,
                      lineHeight: 1.4,
                      color: tone.descColor,
                      wordBreak: 'break-word',
                    }}
                  >
                    {item.description}
                  </p>
                ) : null}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
