/**
 * 站内 Hash 链接的统一点击处理。
 *
 * 普通左键交给路由回调（同页定位、焦点与滚动仍由 UiPlayground 接管）；
 * Ctrl/Cmd/Shift/Alt 与中键仍按原生链接处理，保留新标签页等浏览器行为。
 *
 * @param {(section: string, target?: string) => void} [onNavigate] 路由回调，未接入时保持原生跳转
 * @param {string} section 目标路由 id
 * @param {string} [target] 子目标 docId
 * @returns {(event: import('react').MouseEvent<HTMLElement>) => void}
 */
export function createDocLinkHandler(onNavigate, section, target = '') {
  return (event) => {
    if (!onNavigate) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(section, target);
  };
}
