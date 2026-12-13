import { useEffect, useRef } from 'react';
import { animate, useMotionValue, useSpring, useTransform } from 'motion/react';

/** 指针邻近放大用的弹簧：低质量、快速跟随，与原 Dock 手感一致。 */
const SPRING_MAG = { stiffness: 260, damping: 22, mass: 0.25 };

/** 抬升 = 0.36 × 尺寸单位（Dock 原始比例）；没有尺寸单位时改用自身高度百分比，等价于 0.36 ÷ 0.9 胶囊高比。 */
const LIFT_RATIO = 0.36;
const LIFT_PERCENT = 40;
/** 邻推同理：第 1 邻项 0.15 × 尺寸单位，第 2 邻项减半。 */
const PUSH_RATIO = 0.15;
const PUSH_DECAY = 0.5;
/** 指针感应范围：显式 distance 优先，否则 3.5 × 自身高度（与 Dock 默认 140 / 胶囊高 36 同量级）。 */
const RANGE_RATIO = 3.5;
/** 每远一项，果冻波晚到 24ms。 */
const NUDGE_DELAY_STEP = 0.024;

/**
 * 回弹弹簧配置。
 *
 * @param {number} k 刚度
 * @param {number} m 质量
 * @param {number} bounce 回弹弹性（0 为临界阻尼）
 * @returns {{ type: 'spring', stiffness: number, damping: number, mass: number }} motion 弹簧配置
 */
const jellySpring = (k, m, bounce) => ({
  type: 'spring',
  stiffness: k,
  damping: 2 * Math.sqrt(k * m) * (1 - bounce),
  mass: m,
});

/**
 * @typedef {Object} JellyDockMotionOptions
 * @property {import('react').RefObject<HTMLElement | null>} tileRef 固定不变的 tile 节点；指针中心与尺寸都读它，不随动画移动
 * @property {import('motion/react').MotionValue<number | null>} mouseX 指针 clientX；离开容器时置 null
 * @property {number} index 当前 tile 在容器内的数字索引
 * @property {number} selectedIndex 容器当前选中的数字索引，只有它变化才触发果冻波
 * @property {boolean} [reducedMotion=false] 是否偏好减少动态；为 true 时立即静止，且不补播
 * @property {number} [magnification=1.24] 指针邻近放大倍率
 * @property {number} [jelly=1] 果冻形变强度（同时影响自身挤压与邻项轻推）
 * @property {number} [baseSize] 可选尺寸单位；传入时抬升与邻推严格按它换算，否则按自身高度换算
 * @property {number} [distance] 指针感应范围；不传则按自身高度推导
 * @property {number} [bounce=0.25] 回弹弹性
 */

/**
 * JellyDock 与顶栏共用的动效内核：指针磁吸放大 + 抬升 + 选中挤压回弹 + 邻项轻推。
 * 返回可直接赋给 `motion.span` / `motion.button` 的 `style.transform` 的 MotionValue<string>，
 * 全程只写 motion value，不触发 React 重渲染，也不在弹簧帧里读布局。
 *
 * @param {JellyDockMotionOptions} options 见上方 typedef
 * @returns {import('motion/react').MotionValue<string>} 合成好的 transform
 */
export default function useJellyDockMotion({
  tileRef,
  mouseX,
  index,
  selectedIndex,
  reducedMotion = false,
  magnification = 1.24,
  jelly = 1,
  baseSize,
  distance,
  bounce = 0.25,
}) {
  /** 指针到 tile 中心的归一化距离：1 即范围外。只在指针输入时读一次布局，弹簧帧不读。 */
  const proximity = useTransform(() => {
    const mx = mouseX.get();
    const node = tileRef.current;
    if (reducedMotion || mx === null || !node) return 1;
    const rect = node.getBoundingClientRect();
    const range = distance ?? rect.height * RANGE_RATIO;
    if (range <= 0) return 1;
    return Math.abs(mx - (rect.left + rect.width / 2)) / range;
  });

  const targetScale = useTransform(() => {
    const p = proximity.get();
    if (reducedMotion || p >= 1) return 1;
    return 1 + (magnification - 1) * Math.cos(p * (Math.PI / 2)) ** 2;
  });

  const magScale = useSpring(targetScale, SPRING_MAG);

  const jx = useMotionValue(0);
  const jsx = useMotionValue(1);
  const jsy = useMotionValue(1);
  const animationsRef = useRef([]);
  /** 上一帧的选中索引：首帧与动态偏好切换都不产生差值，因此不会回放果冻波。 */
  const previousIndexRef = useRef(selectedIndex);

  useEffect(() => {
    const previous = previousIndexRef.current;
    previousIndexRef.current = selectedIndex;

    animationsRef.current.forEach((controls) => controls.stop());
    animationsRef.current = [];
    // 每轮都从静止基准起手：快速切换不会残留上一轮形变，被打断的动画也一并清干净。
    jsx.set(1);
    jsy.set(1);

    if (reducedMotion || previous === selectedIndex) {
      jx.set(0);
      return;
    }

    const delta = index - selectedIndex;
    const far = Math.abs(delta);

    if (far === 0) {
      animationsRef.current = [
        animate(jsx, [1, 1 + 0.24 * jelly, 1 - 0.08 * jelly, 1], {
          duration: 0.42,
          times: [0, 0.35, 0.72, 1],
          ease: 'easeOut',
        }),
        animate(jsy, [1, 1 - 0.16 * jelly, 1 + 0.12 * jelly, 1], {
          duration: 0.46,
          delay: 0.04,
          times: [0, 0.35, 0.72, 1],
          ease: 'easeOut',
        }),
        // 选中项用回弹弹簧归位，顺带清掉上一轮被邻推留下的横向残影。
        animate(jx, 0, jellySpring(460, 0.85, bounce)),
      ];
      return;
    }

    if (far > 2) {
      jx.set(0);
      return;
    }

    // 邻推力度只在切换这一刻取一次真实尺寸（此时节点静止）：Dock 给 baseSize，顶栏用 offsetHeight。
    const unit = baseSize ?? tileRef.current?.offsetHeight ?? 0;
    const push = Math.sign(delta) * unit * PUSH_RATIO * (far === 1 ? 1 : PUSH_DECAY) * jelly;
    jx.set(0);
    animationsRef.current = [
      animate(jx, [0, push, 0], {
        duration: 0.36,
        delay: far * NUDGE_DELAY_STEP,
        ease: 'easeOut',
      }),
      animate(jsx, [1, 1 - 0.06 * jelly, 1], {
        duration: 0.34,
        delay: far * NUDGE_DELAY_STEP,
        ease: 'easeOut',
      }),
    ];
  }, [index, selectedIndex, reducedMotion, jelly, bounce, baseSize, jx, jsx, jsy, tileRef]);

  // 卸载时收掉在跑的动画，避免脱离 DOM 后继续写值。
  useEffect(
    () => () => {
      animationsRef.current.forEach((controls) => controls.stop());
      animationsRef.current = [];
    },
    []
  );

  return useTransform(() => {
    if (reducedMotion) return 'none';
    const scale = magScale.get();
    // 有尺寸单位按原始 baseSize 换算，否则用自己的高度百分比：两者都不需要每帧测量。
    const lift =
      baseSize === undefined
        ? `${(-(scale - 1) * LIFT_PERCENT).toFixed(2)}%`
        : `${(-(scale - 1) * baseSize * LIFT_RATIO).toFixed(2)}px`;
    return `translate3d(${jx.get().toFixed(2)}px, ${lift}, 0) scale(${(
      scale * jsx.get()
    ).toFixed(4)}, ${(scale * jsy.get()).toFixed(4)})`;
  });
}
