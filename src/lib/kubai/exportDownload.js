/**
 * 浏览器文件下载触发工具：通过临时 Blob URL 与隐藏 anchor 触发下载，
 * 失败时抛出可展示的错误，成功后再延迟释放 URL。
 */

/**
 * @param {string} filename
 * @param {Blob} blob
 * @param {{
 *   document?: Document,
 *   URL?: typeof URL,
 *   setTimeout?: (callback: () => void, ms: number) => unknown,
 * }} [env]
 */
export function triggerDownload(filename, blob, env = {}) {
  const safeName = String(filename ?? '').trim();
  if (!safeName) throw new Error('下载文件名无效。');
  if (!blob) throw new Error('没有可下载的文件内容。');

  const doc = env.document ?? (typeof document !== 'undefined' ? document : null);
  const URLCtor = env.URL ?? (typeof URL !== 'undefined' ? URL : null);
  const setTimeoutFn =
    env.setTimeout ?? ((callback, ms) => globalThis.setTimeout(callback, ms));

  if (
    !doc ||
    typeof doc.createElement !== 'function' ||
    !URLCtor ||
    typeof URLCtor.createObjectURL !== 'function'
  ) {
    throw new Error('当前环境不支持文件下载。');
  }

  let url = '';
  try {
    url = URLCtor.createObjectURL(blob);
  } catch {
    throw new Error('无法创建下载链接。');
  }
  if (!url) throw new Error('无法创建下载链接。');

  const host = doc.body ?? doc.documentElement;
  if (!host || typeof host.appendChild !== 'function') {
    revokeUrl(URLCtor, url);
    throw new Error('页面尚未就绪，无法下载。');
  }

  const anchor = doc.createElement('a');
  if (!anchor) {
    revokeUrl(URLCtor, url);
    throw new Error('页面尚未就绪，无法下载。');
  }
  anchor.href = url;
  anchor.download = safeName;
  anchor.rel = 'noopener';
  if (anchor.style) anchor.style.display = 'none';

  let appended = false;
  try {
    host.appendChild(anchor);
    appended = true;
    if (typeof anchor.click !== 'function') throw new Error('missing click');
    anchor.click();
  } catch {
    revokeUrl(URLCtor, url);
    if (appended) removeAnchor(anchor);
    throw new Error('下载失败，请重试。');
  }

  removeAnchor(anchor);
  // 延迟释放，确保浏览器已开始读取 Blob URL。
  setTimeoutFn(() => revokeUrl(URLCtor, url), 1000);
}

/**
 * @param {typeof URL} URLCtor
 * @param {string} url
 */
function revokeUrl(URLCtor, url) {
  try {
    URLCtor.revokeObjectURL?.(url);
  } catch {
    // 释放失败不影响下载结果
  }
}

/**
 * @param {HTMLAnchorElement} anchor
 */
function removeAnchor(anchor) {
  try {
    if (typeof anchor.remove === 'function') anchor.remove();
    else anchor.parentNode?.removeChild?.(anchor);
  } catch {
    // 清理失败不影响下载结果
  }
}
