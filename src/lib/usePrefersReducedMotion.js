import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/** 单一 MediaQueryList 实例，subscribe 与 getSnapshot 共用，避免每次渲染重建。 */
/** @type {MediaQueryList | null} */
let mediaQueryList = null;

/** @returns {MediaQueryList | null} 非浏览器环境返回 null */
function getMediaQueryList() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  mediaQueryList ??= window.matchMedia(QUERY);
  return mediaQueryList;
}

/** @param {() => void} onChange */
function subscribe(onChange) {
  const list = getMediaQueryList();
  if (!list) return () => {};
  list.addEventListener('change', onChange);
  return () => list.removeEventListener('change', onChange);
}

function getSnapshot() {
  return getMediaQueryList()?.matches ?? false;
}

function getServerSnapshot() {
  return false;
}

/**
 * 运行时可变的 `prefers-reduced-motion: reduce` 订阅。
 *
 * motion/react 的 `useReducedMotion` 在当前版本只在挂载时读一次，系统偏好在运行中切换时
 * 组件不会重渲染，动画 props 也就退不回去；这里用 `useSyncExternalStore` 直接订阅
 * matchMedia 的 change 事件，切到 reduce 立刻回到静止，切回 no-preference 立刻恢复动画。
 *
 * @returns {boolean} 当前是否偏好减少动态
 */
export default function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
