'use client';

import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  motionValue,
  useMotionValue,
  useSpring,
  useTransform
} from 'motion/react';
import usePrefersReducedMotion from '../lib/usePrefersReducedMotion.js';

import './JellyRadio.css';

const DEFAULT_ITEMS = ['Off', 'Low', 'Medium', 'High', 'Max'];
const SIZES = {
  sm: ['var(--ds-space-7)', 'var(--ds-font-sm)', 'var(--ds-space-3)'],
  md: ['calc(var(--ds-space-8) + var(--ds-space-1))', 'var(--ds-font-menu)', 'var(--ds-space-4)'],
  lg: ['calc(var(--ds-space-10) + var(--ds-space-1))', 'var(--ds-font-body)', 'var(--ds-space-5)']
};
const HOVER_SPRING = { stiffness: 300, damping: 24, mass: 0.25 };

const spring = (k, m, bounce) => ({
  type: 'spring',
  stiffness: k,
  damping: 2 * Math.sqrt(k * m) * (1 - bounce),
  mass: m
});

const Chip = forwardRef(function Chip(
  {
    mv,
    mouseX,
    mouseY,
    multiRow,
    compact,
    hasMultiRow,
    hoverLift,
    hoverScale,
    hoverDistance,
    hoverDisabled,
    reducedMotion,
    children,
    ...rest
  },
  forwardedRef
) {
  const localRef = useRef(null);
  const cfgRef = useRef({
    multiRow,
    compact,
    hasMultiRow,
    hoverLift,
    hoverScale,
    hoverDistance,
    hoverDisabled,
    reducedMotion
  });
  cfgRef.current = {
    multiRow,
    compact,
    hasMultiRow,
    hoverLift,
    hoverScale,
    hoverDistance,
    hoverDisabled,
    reducedMotion
  };

  const setRefs = el => {
    localRef.current = el;
    if (typeof forwardedRef === 'function') forwardedRef(el);
    else if (forwardedRef) forwardedRef.current = el;
  };

  // 基于固定不变的原生 button 读取位置，避免视觉抬升时热区漂移导致点击丢失
  const hoverRatio = useTransform([mouseX, mouseY], ([mx, my]) => {
    const c = cfgRef.current;
    if (c.hoverDisabled || c.reducedMotion || mx === null || !localRef.current || c.hoverDistance <= 0) {
      return 0;
    }
    const rect = localRef.current.getBoundingClientRect();
    const checkRow = c.compact || c.multiRow || c.hasMultiRow.current;
    if (checkRow && (my === null || my < rect.top || my > rect.bottom)) return 0;
    const center = rect.left + rect.width / 2;
    const d = Math.abs(mx - center);
    if (d >= c.hoverDistance) return 0;
    return Math.cos((d / c.hoverDistance) * (Math.PI / 2)) ** 2;
  });

  const hoverSpring = useSpring(hoverRatio, HOVER_SPRING);

  useEffect(() => {
    if (hoverDisabled || reducedMotion) hoverSpring.jump(0);
  }, [hoverDisabled, reducedMotion, hoverSpring]);

  const transform = useTransform(() => {
    const c = cfgRef.current;
    if (c.reducedMotion) return 'none';
    const h = c.hoverDisabled ? 0 : hoverSpring.get();
    const y = -(h * c.hoverLift);
    const hs = 1 + (c.hoverScale - 1) * h;
    return `translate3d(${mv.x.get().toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(
      mv.sx.get() * hs
    ).toFixed(4)}, ${(mv.sy.get() * hs).toFixed(4)})`;
  });

  return (
    <button ref={setRefs} {...rest}>
      <motion.span
        className="jelly-radio__motion"
        style={{ transform: reducedMotion ? 'none' : transform }}
      >
        {children}
      </motion.span>
    </button>
  );
});

/**
 * 果冻弹性单选组：支持默认单行、紧凑工作区单行以及按行限定的多行网格模式。
 *
 * @typedef {{
 *   value: string | number,
 *   label: import('react').ReactNode,
 *   icon?: import('react').ReactNode,
 *   disabled?: boolean,
 *   ariaLabel?: string,
 *   ariaControls?: string
 * }} JellyRadioItem
 *
 * @param {Object} props
 * @param {Array<string | JellyRadioItem>} [props.items] 选项列表（item.label 支持文本或 ReactNode，可按需传 ariaLabel / ariaControls）
 * @param {string | number} [props.value] 受控当前值
 * @param {string | number} [props.defaultValue] 非受控初始值
 * @param {(value: string | number, index: number) => void} [props.onChange] 切换回调（保持原始值类型）
 * @param {string} [props.chipColor='var(--ds-surface-pill)'] 非选中胶囊背景色
 * @param {string} [props.activeColor='var(--ds-text-primary)'] 选中胶囊背景色
 * @param {string} [props.textColor='var(--ds-text-subtle)'] 非选中文字色
 * @param {string} [props.activeTextColor='var(--ds-text-inverse)'] 选中文字色
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] 尺寸档位（非 compact 时生效）
 * @param {number | string} [props.gap] 可选选项间距（未传时沿用 CSS --ds-space-2，数字按 px 转换）
 * @param {number | string} [props.radius] 可选圆角（未传时默认沿用 CSS 令牌，compact 为 --ds-radius-pill，数字按 px 转换）
 * @param {number} [props.swell] 选中态膨胀比例
 * @param {number} [props.barge] 同行相邻项让位距离（px）
 * @param {number} [props.shrink] 同行非选中项缩小比例
 * @param {number} [props.jelly] 果冻弹性挤压系数
 * @param {number} [props.bounce] 弹簧回弹系数
 * @param {number} [props.stagger] 邻项波浪延迟（ms）
 * @param {number} [props.stiffness] 弹簧刚度
 * @param {number} [props.hoverLift] 指针悬停最大上浮距离（px）
 * @param {number} [props.hoverScale] 指针悬停最大缩放倍率
 * @param {number} [props.hoverDistance] 指针水平感应半径（px）
 * @param {number} [props.columns] 可选网格列数；项数超出列数时自动按行限定指针与邻项反馈
 * @param {boolean} [props.compact=false] 紧凑工作区外观（仅消费 --ds-* 令牌）
 * @param {boolean} [props.disabled=false] 禁用整组
 * @param {string} [props.ariaLabel='Options'] 单选组可访问名称
 * @param {string} [props.className=''] 附加容器类名
 */
export default function JellyRadio({
  items = DEFAULT_ITEMS,
  value,
  defaultValue,
  onChange,
  chipColor = 'var(--ds-surface-pill)',
  activeColor = 'var(--ds-text-primary)',
  textColor = 'var(--ds-text-subtle)',
  activeTextColor = 'var(--ds-text-inverse)',
  size = 'md',
  gap,
  radius,
  swell,
  barge,
  shrink,
  jelly,
  bounce,
  stagger,
  stiffness,
  hoverLift,
  hoverScale,
  hoverDistance,
  columns,
  compact = false,
  disabled = false,
  ariaLabel = 'Options',
  className = ''
}) {
  const list = items.map(it => (typeof it === 'string' ? { value: it, label: it } : it));
  const [inner, setInner] = useState(() => defaultValue ?? list[0]?.value);
  const current = value ?? inner;
  const at = Math.max(
    0,
    list.findIndex(it => it.value === current)
  );
  const gridCols = typeof columns === 'number' && columns > 0 ? Math.floor(columns) : undefined;
  const isMultiRow = Boolean(gridCols && list.length > gridCols);
  const reduce = usePrefersReducedMotion();
  const mouseX = useMotionValue(null);
  const mouseY = useMotionValue(null);
  const groupRef = useRef(null);
  const chipRefs = useRef([]);
  const widths = useRef([]);
  const rows = useRef([]);
  const hasMultiRow = useRef(false);
  const mvs = useRef([]);
  const applied = useRef(at);

  // 未显式覆盖时：默认模式保持原有手感；compact 单行/多行按紧凑与同行约束收窄幅度
  const effSwell = swell ?? (compact ? (isMultiRow ? 0.045 : 0.08) : 0.2);
  const effBarge = barge ?? (compact ? (isMultiRow ? 2 : 3) : 6);
  const effShrink = shrink ?? (compact ? (isMultiRow ? 0.02 : 0.03) : 0.05);
  const effJelly = jelly ?? (compact ? (isMultiRow ? 0.7 : 0.85) : 1);
  const effBounce = bounce ?? (compact ? (isMultiRow ? 0.24 : 0.28) : 0.25);
  const effStagger = stagger ?? (compact ? (isMultiRow ? 18 : 20) : 22);
  const effStiffness = stiffness ?? (compact ? 560 : 580);
  const effHoverLift = hoverLift ?? (compact ? (isMultiRow ? 3 : 4) : 6);
  const effHoverScale = hoverScale ?? (compact ? (isMultiRow ? 1.04 : 1.06) : 1.08);
  const effHoverDistance = hoverDistance ?? (compact ? (isMultiRow ? 90 : 96) : 120);

  const cfg = useRef({});
  cfg.current = {
    swell: effSwell,
    barge: effBarge,
    shrink: effShrink,
    jelly: effJelly,
    bounce: effBounce,
    stagger: effStagger,
    stiffness: effStiffness,
    reduce,
    count: list.length,
    columns: gridCols,
    isMultiRow,
    compact
  };
  const [h, font, px] = SIZES[size] ?? SIZES.md;
  const itemsKey = list.map(it => String(it.value)).join('|');

  const mvFor = i => {
    let mv = mvs.current[i];
    if (!mv) {
      mv = { x: motionValue(0), sx: motionValue(1), sy: motionValue(1) };
      mvs.current[i] = mv;
    }
    return mv;
  };

  const apply = (sel, instant) => {
    const C = cfg.current;
    const group = groupRef.current;
    const rtl = group ? getComputedStyle(group).direction === 'rtl' : false;
    const push = ((widths.current[sel] ?? 0) * C.swell) / 2 + C.barge;
    const rowOf = idx => rows.current[idx] ?? (C.columns ? Math.floor(idx / C.columns) : 0);
    const selRow = rowOf(sel);

    for (let i = 0; i < C.count; i++) {
      const mv = mvFor(i);
      if (C.reduce) {
        mv.x.jump(0);
        mv.sx.jump(1);
        mv.sy.jump(1);
        continue;
      }

      const sameRow = rowOf(i) === selRow;
      if (!sameRow) {
        const settled =
          Math.abs(mv.x.get()) < 0.01 &&
          Math.abs(mv.sx.get() - 1) < 0.001 &&
          Math.abs(mv.sy.get() - 1) < 0.001;
        if (instant || settled) {
          mv.x.jump(0);
          mv.sx.jump(1);
          mv.sy.jump(1);
        } else {
          const resetSpring = spring(C.stiffness * 0.9, 0.9, C.bounce);
          animate(mv.x, 0, resetSpring);
          animate(mv.sx, 1, resetSpring);
          animate(mv.sy, 1, resetSpring);
        }
        continue;
      }

      const on = i === sel;
      const far = Math.abs(i - sel);
      const dir = Math.sign(i - sel) * (rtl ? -1 : 1);
      const x = dir * push;
      const s = on ? 1 + C.swell : 1 - C.shrink;
      if (instant) {
        mv.x.jump(x);
        mv.sx.jump(s);
        mv.sy.jump(s);
        continue;
      }
      const inFlight = mv.x.isAnimating() || mv.sx.isAnimating() || mv.sy.isAnimating();
      const k = C.stiffness * (1 - 0.12 * Math.min(far, 3));
      const delay = inFlight ? 0 : (far * C.stagger) / 1000;
      const j = C.jelly;
      animate(mv.x, x, { ...spring(k, 0.9, C.bounce), delay });
      animate(mv.sx, s, {
        ...spring(k * (1 + 0.24 * j), 0.9 - 0.1 * j, Math.min(0.85, C.bounce + 0.3 * j)),
        delay
      });
      animate(mv.sy, s, { ...spring(k * (1 - 0.14 * j), 0.9 + 0.05 * j, C.bounce), delay: delay + 0.05 * j });
    }
  };

  const measure = () => {
    const group = groupRef.current;
    if (!group) return;
    const C = cfg.current;
    chipRefs.current.length = C.count;
    const rowCenters = [];
    const nextWidths = [];
    const nextRows = [];
    for (let i = 0; i < C.count; i++) {
      const el = chipRefs.current[i];
      nextWidths.push(el?.offsetWidth ?? 0);
      if (!el) {
        nextRows.push(0);
        continue;
      }
      const centerY = el.offsetTop + el.offsetHeight / 2;
      const threshold = Math.max(4, el.offsetHeight / 2);
      let row = rowCenters.findIndex(y => Math.abs(y - centerY) <= threshold);
      if (row === -1) {
        row = rowCenters.length;
        rowCenters.push(centerY);
      }
      nextRows.push(row);
    }
    widths.current = nextWidths;
    rows.current = nextRows;
    hasMultiRow.current = rowCenters.length > 1;
    if (C.compact) return;
    const chipH = chipRefs.current[0]?.offsetHeight ?? 0;
    const maxW = Math.max(0, ...nextWidths);
    group.style.setProperty('--jr-pad-x', `${Math.ceil((maxW * C.swell * 1.3) / 2 + C.barge) + 2}px`);
    group.style.setProperty('--jr-pad-y', `${Math.ceil((chipH * C.swell) / 2) + 2}px`);
  };
  useLayoutEffect(() => {
    const settle = () => {
      measure();
      apply(applied.current, true);
    };
    settle();
    const observer = new ResizeObserver(settle);
    if (groupRef.current) observer.observe(groupRef.current);
    document.fonts?.ready.then(settle);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, size, gap, gridCols, compact, effSwell, effBarge, effShrink]);
  useEffect(() => {
    if (applied.current === at) return;
    applied.current = at;
    apply(at, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  useEffect(() => {
    if (reduce) {
      mouseX.set(null);
      mouseY.set(null);
    }
    apply(applied.current, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);
  useEffect(
    () => () =>
      mvs.current.forEach(mv => {
        mv.x.destroy();
        mv.sx.destroy();
        mv.sy.destroy();
      }),
    []
  );

  const clearPointer = () => {
    mouseX.set(null);
    mouseY.set(null);
  };

  const handlePointerMove = e => {
    if (e.pointerType === 'touch') {
      clearPointer();
      return;
    }
    if (!disabled && !reduce) {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    }
  };

  const handlePointerDown = e => {
    if (e.pointerType === 'touch') clearPointer();
  };

  const commit = (i, instant) => {
    if (disabled || i === at || !list[i] || list[i].disabled) return;
    applied.current = i;
    apply(i, instant);
    if (value === undefined) setInner(list[i].value);
    onChange?.(list[i].value, i);
  };
  const stepFrom = (i, dir, fallback = i) => {
    const n = list.length;
    if (n === 0) return fallback;
    let j = i;
    for (let tries = 0; tries < n; tries++) {
      j = (j + dir + n) % n;
      if (!list[j].disabled) return j;
    }
    return fallback;
  };
  const onKeyDown = (e, i) => {
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = stepFrom(i, 1, i);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = stepFrom(i, -1, i);
    else if (e.key === 'Home') next = stepFrom(-1, 1, i);
    else if (e.key === 'End') next = stepFrom(list.length, -1, i);
    else if (e.key === ' ' || e.key === 'Enter') next = i;
    if (next === null) return;
    e.preventDefault();
    commit(next, true);
    chipRefs.current[next]?.focus();
  };

  const firstEnabled = list.findIndex(it => !it.disabled);
  const focusableIndex = !list[at]?.disabled ? at : firstEnabled >= 0 ? firstEnabled : 0;

  const rootStyle = {
    '--jr-chip': chipColor,
    '--jr-active': activeColor,
    '--jr-text': textColor,
    '--jr-active-text': activeTextColor
  };
  if (gridCols) rootStyle['--jr-cols'] = String(gridCols);
  if (!compact) {
    rootStyle['--jr-h'] = h;
    rootStyle['--jr-font'] = font;
    rootStyle['--jr-px'] = px;
  }
  if (gap !== undefined) rootStyle['--jr-gap'] = typeof gap === 'number' ? `${gap}px` : gap;
  if (radius !== undefined) rootStyle['--jr-radius'] = typeof radius === 'number' ? `${radius}px` : radius;

  const rootClassName = [
    'jelly-radio',
    compact ? 'jelly-radio--compact' : '',
    gridCols ? 'jelly-radio--grid' : '',
    isMultiRow ? 'jelly-radio--grid-multi' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={ariaLabel}
      data-disabled={disabled ? '' : undefined}
      data-reduced-motion={reduce ? '' : undefined}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={clearPointer}
      onPointerCancel={clearPointer}
      className={rootClassName}
      style={rootStyle}
    >
      {list.map((it, i) => (
        <Chip
          key={it.value}
          mv={mvFor(i)}
          mouseX={mouseX}
          mouseY={mouseY}
          multiRow={isMultiRow}
          compact={compact}
          hasMultiRow={hasMultiRow}
          hoverLift={effHoverLift}
          hoverScale={effHoverScale}
          hoverDistance={effHoverDistance}
          hoverDisabled={disabled || reduce || !!it.disabled}
          reducedMotion={reduce}
          ref={el => {
            chipRefs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={i === at}
          aria-label={it.ariaLabel}
          aria-controls={it.ariaControls}
          tabIndex={i === focusableIndex ? 0 : -1}
          disabled={disabled || !!it.disabled}
          className="jelly-radio__chip"
          data-on={i === at ? 'true' : 'false'}
          onClick={e => commit(i, e.detail === 0)}
          onKeyDown={e => onKeyDown(e, i)}
        >
          <span className="jelly-radio__skin">
            {it.icon ? <span className="jelly-radio__icon">{it.icon}</span> : null}
            <span className="jelly-radio__label">{it.label}</span>
          </span>
        </Chip>
      ))}
    </div>
  );
}
