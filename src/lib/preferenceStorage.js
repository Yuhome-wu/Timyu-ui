/**
 * 浏览器本地偏好的唯一读写出口（首屏主题、侧栏折叠）。
 *
 * 存储可能被浏览器策略禁用（读取时连 localStorage getter 都会抛 SecurityError），
 * 也可能配额已满（写入抛 QuotaExceededError）。这里只把这一类存储异常挡在边界内：
 * 调用方拿到 null / false，页面照常渲染与切换，只是刷新后不再恢复旧值。
 * try 里只有那一次存储调用，其他异常照常抛出。
 */

/**
 * @param {string} key 旧键名保持不变（theme / timyu-docs-sidebar-collapsed）
 * @returns {string | null} 存储不可用时返回 null
 */
export function readPreference(key) {
  try {
    return globalThis.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * @param {string} key
 * @param {string} value
 * @returns {boolean} 是否真正写入；存储禁用或配额已满时为 false
 */
export function writePreference(key, value) {
  try {
    globalThis.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
