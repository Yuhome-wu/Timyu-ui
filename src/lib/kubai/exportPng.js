/**
 * Kubai 透明 PNG 导出：把独立 SVG 字符串渲染为透明背景 PNG Blob。
 *
 * 每次调用都创建全新的 Image 与 canvas，等待图片真正加载完成后再绘制并编码，
 * 不复用上一次的 canvas/URL，避免下载到占位图或过期图。
 */

/**
 * @param {string} svgMarkup 独立 SVG 字符串（颜色已解析）
 * @param {{
 *   size?: number,
 *   pixelRatio?: number,
 *   timeoutMs?: number,
 *   document?: Document,
 *   Image?: typeof Image,
 *   setTimeout?: (callback: () => void, ms: number) => unknown,
 *   clearTimeout?: (id: unknown) => void,
 * }} [options]
 * @returns {Promise<Blob>}
 */
export async function svgToPngBlob(svgMarkup, options = {}) {
  const markup = String(svgMarkup ?? '').trim();
  if (!markup || !/<svg[\s>]/i.test(markup)) {
    throw new Error('图标 SVG 内容为空，无法生成 PNG。');
  }
  if (/\bvar\(\s*--/i.test(markup) || /\bcolor-mix\(/i.test(markup)) {
    throw new Error('SVG 仍含未解析的颜色变量，无法生成 PNG。');
  }

  const rawSize = Number(options.size);
  const exportSize = Number.isFinite(rawSize) && rawSize > 0 ? Math.round(rawSize) : 24;
  const rawRatio = Number(options.pixelRatio);
  const pixelRatio = Number.isFinite(rawRatio) && rawRatio > 0 ? rawRatio : 1;
  const width = Math.max(1, Math.round(exportSize * pixelRatio));
  const height = width;

  const doc = options.document ?? (typeof document !== 'undefined' ? document : null);
  const ImageCtor = options.Image ?? (typeof Image !== 'undefined' ? Image : null);
  const setTimeoutFn =
    options.setTimeout ?? ((callback, ms) => globalThis.setTimeout(callback, ms));
  const clearTimeoutFn = options.clearTimeout ?? ((id) => globalThis.clearTimeout(id));
  const rawTimeout = Number(options.timeoutMs);
  const timeoutMs = Number.isFinite(rawTimeout) && rawTimeout > 0 ? rawTimeout : 8000;

  if (!doc || typeof doc.createElement !== 'function') {
    throw new Error('当前环境不支持 PNG 导出。');
  }
  if (typeof ImageCtor !== 'function') {
    throw new Error('当前环境不支持 PNG 导出。');
  }

  const canvas = doc.createElement('canvas');
  if (!canvas) throw new Error('浏览器无法创建 PNG 画布。');
  canvas.width = width;
  canvas.height = height;
  const context = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
  if (!context) throw new Error('浏览器无法创建 PNG 画布。');

  // 透明背景：只清空画布，不填充任何底色。
  if (typeof context.clearRect === 'function') context.clearRect(0, 0, width, height);

  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  const image = new ImageCtor();

  await new Promise((resolve, reject) => {
    let settled = false;
    let timer;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      if (timer !== undefined) clearTimeoutFn(timer);
      if (error) reject(error);
      else resolve(undefined);
    };
    timer = setTimeoutFn(() => finish(new Error('PNG 渲染超时，请重试。')), timeoutMs);
    image.onload = () => finish(null);
    image.onerror = () => finish(new Error('PNG 渲染失败，请重试。'));
    try {
      image.src = dataUrl;
    } catch {
      finish(new Error('PNG 渲染失败，请重试。'));
    }
  });

  const loadedWidth = Number(image.naturalWidth || image.width || width);
  if (!Number.isFinite(loadedWidth) || loadedWidth <= 0) {
    throw new Error('PNG 渲染结果无效，请重试。');
  }

  try {
    context.drawImage(image, 0, 0, width, height);
  } catch {
    throw new Error('PNG 渲染失败，请重试。');
  }

  const blob = await new Promise((resolve, reject) => {
    if (typeof canvas.toBlob !== 'function') {
      reject(new Error('浏览器不支持 PNG 导出。'));
      return;
    }
    try {
      canvas.toBlob((result) => {
        if (!result || result.size === 0) {
          reject(new Error('PNG 生成失败，请重试。'));
          return;
        }
        if (result.type && result.type !== 'image/png') {
          reject(new Error('PNG 生成失败，请重试。'));
          return;
        }
        resolve(result);
      }, 'image/png');
    } catch {
      reject(new Error('PNG 生成失败，请重试。'));
    }
  });

  return blob;
}
