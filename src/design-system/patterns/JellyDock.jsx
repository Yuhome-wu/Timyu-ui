import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';

const SPRING_MAG = { stiffness: 260, damping: 22, mass: 0.25 };

const jellySpring = (k, m, bounce) => ({
  type: 'spring',
  stiffness: k,
  damping: 2 * Math.sqrt(k * m) * (1 - bounce),
  mass: m,
});

function JellyDockTile({
  item,
  index,
  isActive,
  mouseX,
  baseSize,
  magnification,
  distance,
  reducedMotion,
  jelly,
  bounce,
  nudgeSignal,
  selectedIndex,
  onSelect,
  onKeyDown,
  buttonRef,
}) {
  const tileRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const distFromMouse = useTransform(mouseX, (mx) => {
    if (reducedMotion || mx === null || !tileRef.current) return distance;
    const rect = tileRef.current.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    return Math.abs(mx - center);
  });

  const targetScale = useTransform(distFromMouse, (d) => {
    if (reducedMotion || d >= distance) return 1;
    const ratio = Math.cos((d / distance) * (Math.PI / 2)) ** 2;
    return 1 + (magnification - 1) * ratio;
  });

  const magScale = useSpring(targetScale, SPRING_MAG);

  const jx = useMotionValue(0);
  const jsx = useMotionValue(1);
  const jsy = useMotionValue(1);

  useEffect(() => {
    if (!nudgeSignal || reducedMotion) return;
    const delta = index - selectedIndex;
    const far = Math.abs(delta);
    const delay = (far * 24) / 1000;

    if (delta === 0) {
      animate(jsx, [1, 1 + 0.24 * jelly, 1 - 0.08 * jelly, 1], {
        duration: 0.42,
        times: [0, 0.35, 0.72, 1],
        ease: 'easeOut',
      });
      animate(jsy, [1, 1 - 0.16 * jelly, 1 + 0.12 * jelly, 1], {
        duration: 0.46,
        delay: 0.04,
        times: [0, 0.35, 0.72, 1],
        ease: 'easeOut',
      });
      animate(jx, 0, jellySpring(460, 0.85, bounce));
    } else if (far <= 2) {
      const push = Math.sign(delta) * (far === 1 ? 6 : 3);
      animate(jx, [0, push, 0], {
        duration: 0.36,
        delay,
        ease: 'easeOut',
      });
      animate(jsx, [1, 0.94, 1], {
        duration: 0.34,
        delay,
        ease: 'easeOut',
      });
    }
  }, [nudgeSignal, index, selectedIndex, reducedMotion, jelly, bounce, jx, jsx, jsy]);

  const combinedTransform = useTransform(() => {
    const ms = magScale.get();
    const liftY = -(ms - 1) * baseSize * 0.36;
    return `translate3d(${jx.get().toFixed(2)}px, ${liftY.toFixed(2)}px, 0) scale(${(
      ms * jsx.get()
    ).toFixed(4)}, ${(ms * jsy.get()).toFixed(4)})`;
  });

  const Icon = item.icon;
  const pillWidth = Math.round(baseSize * 1.25);
  const pillHeight = Math.round(baseSize * 0.9);

  return (
    <div ref={tileRef} className="relative flex flex-col items-center">
      {/* Floating Dock Label */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-11 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium shadow-[var(--ds-shadow-popover)] transition-[opacity,transform] duration-150"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
          color: 'var(--ds-text-primary)',
          opacity: hovered ? 1 : 0,
          transform: hovered ? 'translateY(0px)' : 'translateY(4px)',
        }}
      >
        {item.label}
      </span>

      <motion.button
        ref={buttonRef}
        type="button"
        role="radio"
        aria-checked={isActive}
        aria-label={item.label}
        tabIndex={isActive ? 0 : -1}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onClick={() => onSelect(index)}
        onKeyDown={(e) => onKeyDown(e, index)}
        className="relative grid place-items-center rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
        style={{
          width: pillWidth,
          height: pillHeight,
          transform: combinedTransform,
          transformOrigin: 'center bottom',
          backgroundColor: isActive ? 'var(--ds-text-primary)' : 'var(--ds-surface-pill)',
          color: isActive ? 'var(--ds-text-inverse)' : 'var(--ds-text-subtle)',
          boxShadow: isActive
            ? '0 8px 18px -6px rgba(24, 24, 27, 0.28)'
            : 'none',
        }}
      >
        {Icon ? <Icon className="size-[18px]" strokeWidth={1.8} aria-hidden="true" /> : null}
        {item.badge ? (
          <span
            className="absolute -top-1.5 -right-1 grid min-w-4 place-items-center rounded-full px-1 text-[9px] font-bold leading-4"
            style={{
              backgroundColor: 'var(--ds-accent-teal)',
              color: '#ffffff',
              fontFamily: 'var(--ds-font-mono)',
            }}
          >
            {item.badge}
          </span>
        ) : null}
      </motion.button>

      {/* Active Indicator Dot */}
      <span
        aria-hidden="true"
        className="mt-1.5 size-1 rounded-full transition-[opacity,transform] duration-200"
        style={{
          backgroundColor: 'var(--ds-accent-teal)',
          opacity: isActive ? 1 : 0,
          transform: isActive ? 'scale(1)' : 'scale(0.4)',
        }}
      />
    </div>
  );
}

/**
 * Reusable JellyDock Pattern — combines macOS Dock magnetic pointer magnification
 * & floating labels with JellyRadio's squishy squash-and-stretch selection & neighbor barge wave.
 *
 * @param {Object} props
 * @param {Array<{ value: string, label: string, icon?: import('react').ComponentType<any>, badge?: string }>} props.items
 * @param {string} [props.value]
 * @param {string} [props.defaultValue]
 * @param {(value: string, index: number) => void} [props.onChange]
 * @param {number} [props.baseSize=40] Base capsule size unit in px (renders 1.25x wide × 0.9x tall oval pill)
 * @param {number} [props.magnification=1.24] Peak hover scale multiplier
 * @param {number} [props.distance=140] Pointer magnification reach in px
 * @param {number} [props.jelly=1] Jelly squash-and-stretch intensity
 * @param {number} [props.bounce=0.25] Spring bounce factor
 * @param {string} [props.ariaLabel='快捷工具栏']
 * @param {string} [props.className='']
 */
export default function JellyDock({
  items = [],
  value,
  defaultValue,
  onChange,
  baseSize = 40,
  magnification = 1.24,
  distance = 140,
  jelly = 1,
  bounce = 0.25,
  ariaLabel = '快捷工具栏',
  className = '',
}) {
  const reducedMotion = useReducedMotion() === true;
  const [innerValue, setInnerValue] = useState(() => defaultValue ?? items[0]?.value);
  const [nudgeSignal, setNudgeSignal] = useState(0);
  const mouseX = useMotionValue(null);
  const buttonRefs = useRef([]);

  const current = value !== undefined ? value : innerValue;
  const selectedIndex = Math.max(
    0,
    items.findIndex((it) => it.value === current)
  );

  const commit = (index) => {
    const item = items[index];
    if (!item || index === selectedIndex) return;
    if (value === undefined) setInnerValue(item.value);
    setNudgeSignal((n) => n + 1);
    onChange?.(item.value, index);
  };

  const handleKeyDown = (event, index) => {
    const count = items.length;
    if (!count) return;
    let next = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % count;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    if (next === null) return;
    event.preventDefault();
    commit(next);
    buttonRefs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      onPointerMove={(e) => mouseX.set(e.clientX)}
      onPointerLeave={() => mouseX.set(null)}
      className={`inline-flex items-end gap-4 rounded-full border px-4 pt-2.5 pb-1.5 backdrop-blur-md ${className}`}
      style={{
        backgroundColor: 'color-mix(in srgb, var(--ds-surface-card) 82%, transparent)',
        borderColor: 'var(--ds-border-default)',
        boxShadow: '0 8px 24px -10px rgba(24, 24, 27, 0.10)',
      }}
    >
      {items.map((item, index) => (
        <JellyDockTile
          key={item.value}
          item={item}
          index={index}
          isActive={index === selectedIndex}
          mouseX={mouseX}
          baseSize={baseSize}
          magnification={magnification}
          distance={distance}
          reducedMotion={reducedMotion}
          jelly={jelly}
          bounce={bounce}
          nudgeSignal={nudgeSignal}
          selectedIndex={selectedIndex}
          onSelect={commit}
          onKeyDown={handleKeyDown}
          buttonRef={(el) => {
            buttonRefs.current[index] = el;
          }}
        />
      ))}
    </div>
  );
}
