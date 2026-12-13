import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import usePrefersReducedMotion from '../lib/usePrefersReducedMotion';
import { MOTION_TOKENS } from '../design-system/tokens/motion.js';
import { PALETTE_FIXTURES } from '../design-system/fixtures/palette.fixtures.js';

const PLATE_COUNT = PALETTE_FIXTURES.length;
/** 叠片围绕舞台中心上下对称：层间距由 --ds-sculpture-gap 控制，最上层是星标片。 */
const STACK_CENTER = 50;
const STACK_MID = (PLATE_COUNT - 1) / 2;
/** 单片边长（舞台百分比）：四片合计约 87% 宽 × 79% 高。 */
const PLATE_SIZE = 62;
/** 等距透视：先在平面内旋转再压扁 Y 轴，投影边缘保持水平。 */
const PLATE_CENTER = 'translate(-50%, -50%)';
const PLATE_TILT = 'rotateX(58deg) rotateZ(-36deg)';
const PLATE_TRANSFORM = `${PLATE_CENTER} ${PLATE_TILT}`;
/** 各层轻微横向错位（舞台宽度百分比），制造手工叠放感。 */
const PLATE_OFFSETS = [0, -1.4, 1.1, -2];

const pad = (value) => String(value + 1).padStart(2, '0');

/** 印刷细节的锐角花瓣：10 条等宽辐射臂 + 中心圆点。 */
const PETAL_ANGLES = Array.from({ length: 10 }, (_, index) => index * 36);

/** 换色反馈：顶部色片在屏幕空间轻抬再回落，位移按色片自身高度百分比，不引入像素。 */
const LIFT_DURATION = Number.parseInt(MOTION_TOKENS.duration.enter, 10);
const LIFT_EASE = `cubic-bezier(${MOTION_TOKENS.easing.smoothOut.join(', ')})`;
const liftedTransform = (percent) => `${PLATE_CENTER} translateY(${percent}%) ${PLATE_TILT}`;
const COPY_FEEDBACK_MS = MOTION_TOKENS.presets.cursorFeedback.holdLongMs;
const COPY_LABEL = '复制 CSS';
const COPIED_LABEL = '已复制';

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';
const SWATCH_BUTTON_CLASS = `grid size-[var(--ds-space-8)] shrink-0 cursor-pointer place-items-center rounded-[var(--ds-radius-pill)] transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`;
const COPY_BUTTON_CLASS = `inline-flex min-h-[var(--ds-space-8)] shrink-0 cursor-pointer items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-pill)] border border-[color:var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-3)] text-[length:var(--ds-font-sm)] text-[color:var(--ds-text-subtle)] transition-[background-color,border-color,color,box-shadow,transform] duration-[var(--ds-duration-fast)] motion-reduce:transition-none hover:border-[color:var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)] hover:text-[color:var(--ds-text-primary)] hover:shadow-[var(--ds-shadow-float)] motion-safe:active:scale-[0.97] ${FOCUS_RING_CLASS}`;

/** 色样内层反馈：外层原生 button 热区固定，仅内层色点做小幅上提/放大与点按收缩。 */
const SWATCH_DOT_VARIANTS = {
  rest: { y: 0, scale: 1 },
  hover: { y: -2, scale: 1.12 },
  tap: { y: 0, scale: 0.92 },
};

/**
 * 首页互动作品「四色叠影」：四片等距悬浮的亚克力色样，点击 / Enter / 空格轮换顶片配色。
 *
 * - 纯 CSS 3D 与原生 button，无 WebGL；层间距用舞台百分比，悬停/聚焦时略微拉开。
 * - 指针横移只改 MotionValue 的轻微旋转，不触发 setState，离开即复位；
 *   减少动态效果时既不跟随也不位移，只剩即时换色。
 * - 深色模式下色片保持明亮，印刷墨色改用页面底色维持对比。
 * - 换色时顶部色片做一次短促的抬落反馈，可随时打断，不循环。
 * - 工具行集中在叠片正下方：色样直接选色、中间当前色名与序号、右侧复制真实 CSS 声明；
 *   容器放得下时一行居中，放不下时色名独占首行、色样与复制同行居中。
 */
export default function PaletteSculpture() {
  const [activeIndex, setActiveIndex] = useState(0);
  /** 复制反馈：idle 无提示，copied 按钮原位显示已复制，manual 剪贴板不可用需手动复制。 */
  const [copyState, setCopyState] = useState('idle');
  const reducedMotion = usePrefersReducedMotion();
  const tilt = useMotionValue(0);
  const smoothTilt = useSpring(tilt, { stiffness: 180, damping: 24, mass: 0.6 });
  const topPlateRef = useRef(null);
  const liftRef = useRef(null);
  const declarationRef = useRef(null);
  const copyTimerRef = useRef(null);
  /** 复制操作版本号：换色、新一次复制、卸载都会推进，在途结果回来时版本已变即作废。 */
  const copyVersionRef = useRef(0);
  const active = PALETTE_FIXTURES[activeIndex];
  const declaration = `background: ${active.css};`;

  const clearCopyTimer = () => {
    if (copyTimerRef.current === null) return;
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = null;
  };

  /** 换色即清掉上一条复制反馈并作废在途操作，避免旧结果盖住当前色。 */
  const resetCopyFeedback = () => {
    copyVersionRef.current += 1;
    clearCopyTimer();
    setCopyState('idle');
  };

  /** 顶片抬起后回落：每次从基准姿态重新起跳并取消上一次，不会叠加也不会自动循环。 */
  const playLift = () => {
    const node = topPlateRef.current;
    if (reducedMotion || !node || typeof node.animate !== 'function') return;
    liftRef.current?.cancel();
    liftRef.current = node.animate(
      [
        { transform: liftedTransform(0), easing: LIFT_EASE },
        { transform: liftedTransform(-4), offset: 0.4, easing: MOTION_TOKENS.easing.standard },
        { transform: liftedTransform(0) },
      ],
      { duration: LIFT_DURATION }
    );
  };

  const switchPalette = (nextIndex) => {
    setActiveIndex(nextIndex);
    resetCopyFeedback();
    playLift();
  };

  const cyclePalette = () => switchPalette((activeIndex + 1) % PLATE_COUNT);

  const selectPalette = (index) => {
    if (index !== activeIndex) switchPalette(index);
  };

  const copyDeclaration = async () => {
    clearCopyTimer();
    const version = ++copyVersionRef.current;
    const clipboard = navigator.clipboard;
    if (!clipboard?.writeText) {
      setCopyState('manual');
      return;
    }
    try {
      await clipboard.writeText(declaration);
      if (copyVersionRef.current !== version) return;
      setCopyState('copied');
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopyState('idle');
      }, COPY_FEEDBACK_MS);
    } catch {
      if (copyVersionRef.current !== version) return;
      // 剪贴板被拒绝时不能报成功：改为展示可选取的真实声明，由用户手动复制。
      setCopyState('manual');
    }
  };

  const trackPointer = (event) => {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    tilt.set(((event.clientX - rect.left) / rect.width - 0.5) * 8);
  };

  const resetTilt = () => {
    if (tilt.get() !== 0) tilt.set(0);
  };

  // 系统偏好切到减少动态时，倾角、弹簧与抬落动画立即停住，不留残余运动。
  useEffect(() => {
    if (!reducedMotion) return;
    tilt.set(0);
    smoothTilt.set(0);
    liftRef.current?.cancel();
    liftRef.current = null;
  }, [reducedMotion, tilt, smoothTilt]);

  useEffect(
    () => () => {
      copyVersionRef.current += 1;
      liftRef.current?.cancel();
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  // 手动复制兜底：声明渲染出来后直接选中并移入焦点，键盘与鼠标都能立刻复制。
  useEffect(() => {
    if (copyState !== 'manual') return;
    const node = declarationRef.current;
    if (!node) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    node.focus({ preventScroll: true });
  }, [copyState]);

  const isCopied = copyState === 'copied';

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={cyclePalette}
        onPointerMove={trackPointer}
        onPointerLeave={resetTilt}
        onBlur={resetTilt}
        aria-label={`切换叠片配色，当前 ${active.name}，第 ${pad(activeIndex)} 片，共 ${PLATE_COUNT} 片`}
        className={`[--ds-sculpture-gap:11%] [--ds-sculpture-ink:var(--ds-text-primary)] dark:[--ds-sculpture-ink:var(--ds-surface-page)] motion-safe:hover:[--ds-sculpture-gap:13%] motion-safe:focus-visible:[--ds-sculpture-gap:13%] relative block w-full cursor-pointer touch-manipulation select-none rounded-[var(--ds-radius-shell)] ${FOCUS_RING_CLASS}`}
      >
        <motion.span
          className="relative isolate block aspect-square w-full"
          style={{ rotate: reducedMotion ? 0 : smoothTilt }}
        >
          {/* 柔软投影：悬空色样下方的横向椭圆 */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              top: '86%',
              width: '56%',
              height: '10%',
              borderRadius: 'var(--ds-radius-pill)',
              backgroundColor: 'var(--ds-overlay-scrim)',
              opacity: 0.15,
              filter: 'blur(var(--ds-space-5))',
            }}
          />
          {PALETTE_FIXTURES.map((_, layer) => {
            const palette = PALETTE_FIXTURES[(activeIndex + layer) % PLATE_COUNT];
            return (
              <span
                key={layer}
                ref={layer === 0 ? topPlateRef : undefined}
                aria-hidden="true"
                className="absolute overflow-hidden transition-[top] duration-[var(--ds-duration-normal)] ease-out motion-reduce:transition-none"
                style={{
                  left: `calc(50% + ${PLATE_OFFSETS[layer]}%)`,
                  top: `calc(${STACK_CENTER}% + (${layer} - ${STACK_MID}) * var(--ds-sculpture-gap))`,
                  width: `${PLATE_SIZE}%`,
                  height: `${PLATE_SIZE}%`,
                  zIndex: PLATE_COUNT - layer,
                  borderRadius: 'calc(var(--ds-radius-shell) * 1.8)',
                  backgroundImage: `var(${palette.cssVar})`,
                  transform: PLATE_TRANSFORM,
                  opacity: 0.96,
                  backdropFilter: 'blur(var(--ds-space-2)) saturate(1.1)',
                  boxShadow: [
                    // 边线统一走中性墨色：浅深主题下都不被表面色染色，层与层之间保持清晰边界
                    'inset 0 0 0 calc(var(--ds-space-1) / 4) color-mix(in srgb, var(--ds-sculpture-ink) 18%, transparent)',
                    'inset 0 calc(var(--ds-space-1) * -1) 0 color-mix(in srgb, var(--ds-sculpture-ink) 10%, transparent)',
                    '0 var(--ds-space-2) var(--ds-space-5) color-mix(in srgb, var(--ds-overlay-scrim) 30%, transparent)',
                  ].join(', '),
                }}
              >
                {layer !== 0 ? null : (
                  <>
                    {/* 中央印刷花形星芒 */}
                    <svg
                      viewBox="0 0 100 100"
                      aria-hidden="true"
                      className="absolute"
                      style={{
                        left: '50%',
                        top: '50%',
                        width: '46%',
                        height: '46%',
                        transform: 'translate(-50%, -50%)',
                        color: 'var(--ds-sculpture-ink)',
                      }}
                    >
                      <circle cx="50" cy="50" r="6" fill="currentColor" />
                      {PETAL_ANGLES.map((angle) => (
                        <rect
                          key={angle}
                          x="46.5"
                          y="10"
                          width="7"
                          height="42"
                          rx="3.5"
                          fill="currentColor"
                          transform={`rotate(${angle} 50 50)`}
                        />
                      ))}
                    </svg>
                    {/* 一角序号、另一角十字对准线 */}
                    <span
                      className="absolute"
                      style={{
                        right: '9%',
                        bottom: '9%',
                        fontFamily: 'var(--ds-font-mono)',
                        fontSize: 'var(--ds-font-ring)',
                        letterSpacing: '0.08em',
                        color: 'var(--ds-sculpture-ink)',
                        opacity: 0.72,
                      }}
                    >
                      {pad(activeIndex)}/{pad(PLATE_COUNT - 1)}
                    </span>
                    <svg
                      viewBox="0 0 12 12"
                      aria-hidden="true"
                      className="absolute"
                      style={{
                        left: '9%',
                        top: '9%',
                        width: '7%',
                        height: '7%',
                        color: 'var(--ds-sculpture-ink)',
                        opacity: 0.5,
                      }}
                    >
                      <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1" />
                    </svg>
                    {/* 第三个角：圆形定位线，与十字准线呼应 */}
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="absolute"
                      style={{
                        right: '9%',
                        top: '9%',
                        width: '9%',
                        height: '9%',
                        color: 'var(--ds-sculpture-ink)',
                        opacity: 0.5,
                      }}
                    >
                      <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M12 1v5M12 18v5M1 12h5M18 12h5" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </>
                )}
              </span>
            );
          })}
        </motion.span>
      </button>

      {/* 工具行：色样组 + 当前色名与序号 + 复制按钮，控件互不嵌套，色名保持纯文本 */}
      <div className="@container mt-[var(--ds-space-3)]">
        <div className="flex flex-wrap items-center justify-center gap-[var(--ds-space-2)]">
          <div role="group" aria-label="直接选择配色" className="flex shrink-0 items-center gap-[var(--ds-space-1)]">
            {PALETTE_FIXTURES.map((palette, index) => {
              const isActive = index === activeIndex;
              return (
                <motion.button
                  key={palette.id}
                  type="button"
                  aria-pressed={isActive}
                  aria-label={`选择${palette.name}配色`}
                  title={palette.name}
                  onClick={() => selectPalette(index)}
                  initial="rest"
                  animate="rest"
                  whileHover={reducedMotion ? undefined : 'hover'}
                  whileTap={reducedMotion ? undefined : 'tap'}
                  className={SWATCH_BUTTON_CLASS}
                >
                  <motion.span
                    aria-hidden="true"
                    variants={SWATCH_DOT_VARIANTS}
                    transition={reducedMotion ? { duration: 0 } : MOTION_TOKENS.spring.pillSwitch}
                    className="pointer-events-none block size-[var(--ds-space-5)] rounded-[var(--ds-radius-pill)]"
                    style={{
                      backgroundImage: `var(${palette.cssVar})`,
                      boxShadow: isActive
                        ? '0 0 0 calc(var(--ds-space-1) / 2) var(--ds-surface-page), 0 0 0 var(--ds-space-1) var(--ds-text-primary)'
                        : 'inset 0 0 0 calc(var(--ds-space-1) / 4) var(--ds-border-default)',
                    }}
                  />
                </motion.button>
              );
            })}
          </div>
          <span
            className="order-first basis-full text-center min-w-[calc(var(--ds-space-12)*2.5)] @sm:order-none @sm:basis-auto"
            style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-muted)' }}
          >
            {active.name} / {pad(activeIndex)}
          </span>
          <button type="button" onClick={copyDeclaration} className={COPY_BUTTON_CLASS}>
            {isCopied ? (
              <Check className="size-[var(--ds-space-3)]" aria-hidden="true" />
            ) : (
              <Copy className="size-[var(--ds-space-3)]" aria-hidden="true" />
            )}
            {/* 两个文案叠在同一格：用较宽的「复制 CSS」预留宽度，切换时不产生位移 */}
            <span className="grid">
              <span aria-hidden="true" className="invisible col-start-1 row-start-1">
                {COPY_LABEL}
              </span>
              <span className="col-start-1 row-start-1">{isCopied ? COPIED_LABEL : COPY_LABEL}</span>
            </span>
          </button>
        </div>

        {/* 成功播报走 sr-only，不占布局；只有失败才展开手动复制区 */}
        <p role="status" aria-live="polite" className="sr-only">
          {isCopied ? `已复制「${active.name}」的 CSS 声明` : ''}
        </p>
        {copyState === 'manual' ? (
          <div className="mt-[var(--ds-space-2)]">
            <p style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-muted)' }}>
              剪贴板不可用，请手动复制下方声明
            </p>
            <code
              ref={declarationRef}
              tabIndex={0}
              role="region"
              aria-label="当前配色的 CSS 声明"
              className={`mt-[var(--ds-space-1)] block cursor-text break-all rounded-[var(--ds-radius-control)] p-[var(--ds-space-2)] select-text ${FOCUS_RING_CLASS}`}
              style={{
                backgroundColor: 'var(--ds-surface-soft)',
                color: 'var(--ds-text-primary)',
                fontFamily: 'var(--ds-font-mono)',
                fontSize: 'var(--ds-font-xs)',
              }}
            >
              {declaration}
            </code>
          </div>
        ) : null}
      </div>
    </div>
  );
}
