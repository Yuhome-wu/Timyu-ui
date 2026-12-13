import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { RotateCw } from 'lucide-react';
import usePrefersReducedMotion from '../lib/usePrefersReducedMotion';

/** 四片亚克力色样：只轮换项目既有渐变，色名与渐变一一对应。 */
const PALETTES = [
  { name: '雾桃', gradient: 'var(--ds-gradient-mist-peach)' },
  { name: '薄荷天空', gradient: 'var(--ds-gradient-mint-sky)' },
  { name: '水蓝浅绯', gradient: 'var(--ds-gradient-aqua-blush)' },
  { name: '杏色冰川', gradient: 'var(--ds-gradient-apricot-ice)' },
];

const PLATE_COUNT = PALETTES.length;
/** 叠片围绕舞台中心上下对称：层间距由 --ds-sculpture-gap 控制，最上层是星标片。 */
const STACK_CENTER = 50;
const STACK_MID = (PLATE_COUNT - 1) / 2;
/** 单片边长（舞台百分比）：四片合计约 87% 宽 × 79% 高。 */
const PLATE_SIZE = 62;
/** 等距透视：先在平面内旋转再压扁 Y 轴，投影边缘保持水平。 */
const PLATE_TRANSFORM = 'translate(-50%, -50%) rotateX(58deg) rotateZ(-36deg)';
/** 各层轻微横向错位（舞台宽度百分比），制造手工叠放感。 */
const PLATE_OFFSETS = [0, -1.4, 1.1, -2];

const pad = (value) => String(value + 1).padStart(2, '0');

/** 印刷细节的锐角花瓣：10 条等宽辐射臂 + 中心圆点。 */
const PETAL_ANGLES = Array.from({ length: 10 }, (_, index) => index * 36);

/**
 * 首页互动作品「四色叠影」：四片等距悬浮的亚克力色样，点击 / Enter / 空格轮换顶片配色。
 *
 * - 纯 CSS 3D 与原生 button，无 WebGL；层间距用舞台百分比，悬停/聚焦时略微拉开。
 * - 指针横移只改 MotionValue 的轻微旋转，不触发 setState，离开即复位；
 *   减少动态效果时既不跟随也不位移，只剩即时换色。
 * - 深色模式下色片保持明亮，印刷墨色改用页面底色维持对比。
 */
export default function PaletteSculpture() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const tilt = useMotionValue(0);
  const smoothTilt = useSpring(tilt, { stiffness: 180, damping: 24, mass: 0.6 });
  const active = PALETTES[activeIndex];

  const cyclePalette = () => setActiveIndex((index) => (index + 1) % PLATE_COUNT);

  const trackPointer = (event) => {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    tilt.set(((event.clientX - rect.left) / rect.width - 0.5) * 8);
  };

  const resetTilt = () => {
    if (tilt.get() !== 0) tilt.set(0);
  };

  // 系统偏好切到减少动态时，清掉残留倾角，避免指针已移出仍停在旋转态。
  useEffect(() => {
    if (reducedMotion) tilt.set(0);
  }, [reducedMotion, tilt]);

  return (
    <button
      type="button"
      onClick={cyclePalette}
      onPointerMove={trackPointer}
      onPointerLeave={resetTilt}
      onBlur={resetTilt}
      aria-label={`切换叠片配色，当前 ${active.name}，第 ${pad(activeIndex)} 片，共 ${PLATE_COUNT} 片`}
      className={`[--ds-sculpture-gap:11%] [--ds-sculpture-ink:var(--ds-text-primary)] dark:[--ds-sculpture-ink:var(--ds-surface-page)] motion-safe:hover:[--ds-sculpture-gap:13%] motion-safe:focus-visible:[--ds-sculpture-gap:13%] relative block w-full cursor-pointer touch-manipulation select-none rounded-[var(--ds-radius-shell)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]`}
    >
      <motion.span className="relative isolate block aspect-square w-full" style={{ rotate: smoothTilt }}>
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
        {PALETTES.map((_, layer) => {
          const palette = PALETTES[(activeIndex + layer) % PLATE_COUNT];
          return (
            <span
              key={layer}
              aria-hidden="true"
              className="absolute overflow-hidden transition-[top] duration-[var(--ds-duration-normal)] ease-out motion-reduce:transition-none"
              style={{
                left: `calc(50% + ${PLATE_OFFSETS[layer]}%)`,
                top: `calc(${STACK_CENTER}% + (${layer} - ${STACK_MID}) * var(--ds-sculpture-gap))`,
                width: `${PLATE_SIZE}%`,
                height: `${PLATE_SIZE}%`,
                zIndex: PLATE_COUNT - layer,
                borderRadius: 'calc(var(--ds-radius-shell) * 1.8)',
                backgroundImage: palette.gradient,
                transform: PLATE_TRANSFORM,
                opacity: 0.94,
                backdropFilter: 'blur(var(--ds-space-2)) saturate(1.1)',
                boxShadow: [
                  'inset 0 0 0 calc(var(--ds-space-1) / 4) color-mix(in srgb, var(--ds-surface-card) 72%, transparent)',
                  'inset 0 calc(var(--ds-space-1) * -1) 0 color-mix(in srgb, var(--ds-surface-soft) 60%, transparent)',
                  '0 var(--ds-space-2) var(--ds-space-5) color-mix(in srgb, var(--ds-overlay-scrim) 26%, transparent)',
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
                </>
              )}
            </span>
          );
        })}
      </motion.span>
      {/* 舞台外下沿：轮换箭头 + 当前色名与序号 */}
      <span
        className="mt-[var(--ds-space-4)] flex items-center justify-center gap-[var(--ds-space-2)]"
        style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-muted)' }}
      >
        <RotateCw className="size-[var(--ds-space-3)]" aria-hidden="true" />
        <span>
          {active.name} / {pad(activeIndex)}
        </span>
      </span>
    </button>
  );
}
