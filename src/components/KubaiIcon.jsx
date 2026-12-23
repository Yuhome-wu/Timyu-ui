import { useEffect, useRef, useState } from 'react';
import usePrefersReducedMotion from '../lib/usePrefersReducedMotion.js';

/**
 * @typedef {Object} KubaiIconProps
 * @property {string} [name] Official kebab-case name.
 * @property {'layered'|'duotone'|'line'} [styleType]
 * @property {number} [size]
 * @property {string} [color]
 * @property {'hover'|'parent'|'none'|'auto'} [trigger]
 * @property {boolean} [hover] Controlled playback with trigger="none".
 * @property {number} [strokeWidth]
 * @property {'outline'|'line-duo'|'fill'|'solid-tint'} [variant]
 * @property {string} [badgeColor]
 * @property {string} [title] Omit for decorative icons.
 */

/** @param {KubaiIconProps} props */
export default function KubaiIcon({ name = 'folder', styleType = 'layered', ...props }) {
  // Reset even before effects run, so a new selection never shows the old SVG.
  return <IconRequest key={`${styleType}:${name}`} name={name} styleType={styleType} {...props} />;
}

/** @param {KubaiIconProps} props */
function IconRequest({
  name, styleType, size = 24, color = 'currentColor', trigger = 'hover',
  hover, strokeWidth, variant, badgeColor, title,
}) {
  const reduced = usePrefersReducedMotion();
  const [attempt, setAttempt] = useState(0);
  const [{ Icon, error }, setResult] = useState({});

  useEffect(() => {
    let live = true;
    import('../lib/kubai/renderLoader.js')
      .then(module => module.loadIcon(styleType, name))
      .then(
        component => { if (live) setResult({ Icon: component }); },
        reason => { if (live) setResult({ error: reason }); },
      );
    return () => { live = false; };
  }, [styleType, name, attempt]);

  if (!Icon) {
    const style = {
      display: 'inline-grid', placeItems: 'center', width: size, height: size,
      color: 'var(--ds-text-muted)', fontSize: Math.min(size, 18), lineHeight: 1,
    };
    if (!error) return <span aria-hidden="true" style={style}>…</span>;
    return (
      <RetryIcon style={style} label={`${title || name} 加载失败，点击重试`} retry={() => {
        setResult({});
        setAttempt(value => value + 1);
      }} />
    );
  }

  return (
    <Icon
      key={reduced ? 'still' : 'motion'}
      size={size}
      color={color}
      title={title}
      trigger={reduced ? 'none' : trigger}
      hover={reduced ? false : hover}
      strokeWidth={styleType === 'line' ? strokeWidth : undefined}
      variant={styleType === 'line' ? variant : undefined}
      badgeColor={badgeColor}
    />
  );
}

/** @param {{style: import('react').CSSProperties, label: string, retry: () => void}} props */
function RetryIcon({ style, label, retry }) {
  const fallback = useRef(null);
  const [standalone, setStandalone] = useState(false);

  useEffect(() => {
    // A tile or preview may already be a button. Keep its full keyboard target.
    const host = fallback.current.closest('button, [role="button"], a[href]');
    if (!host) setStandalone(true);
    host?.addEventListener('click', retry);
    window.addEventListener('online', retry);
    return () => {
      host?.removeEventListener('click', retry);
      window.removeEventListener('online', retry);
    };
  }, [retry]);

  return (
    <span ref={fallback} title={label} style={style}>
      {standalone ? (
        <button type="button" aria-label={label} onClick={retry}
          style={{ ...style, padding: 0, border: 0, background: 'transparent', cursor: 'pointer' }}>
          ↻
        </button>
      ) : <span role="img" aria-label={label}>↻</span>}
    </span>
  );
}
