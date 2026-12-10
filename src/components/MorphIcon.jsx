import { forwardRef } from 'react';
import { MorphIcon as BaseMorphIcon } from 'morphicons/react';

/**
 * Reusable MorphIcon Primitive — spring-physics SVG path morphing wrapper around `morphicons/react`.
 * Defaults to `reducedMotion="user"` and `strokeWidth={1.75}` for TimYu'ui consistency.
 *
 * Pass Lucide icon data imported from `lucide` (not `lucide-react`) or raw SVG `d` strings.
 *
 * @param {Object} props
 * @param {any} [props.icon] Target icon data (from `lucide`) or SVG path `d` string
 * @param {any} [props.from] Start icon for controlled progress scrubbing
 * @param {any} [props.to] End icon for controlled progress scrubbing
 * @param {number} [props.progress] Controlled morph progress in [0, 1]
 * @param {number} [props.size=20] Icon size in px
 * @param {string} [props.color='currentColor'] Stroke/fill color
 * @param {number} [props.strokeWidth=1.75] SVG stroke width
 * @param {'snappy' | 'smooth' | 'bouncy' | { stiffness: number, damping: number }} [props.spring='snappy']
 * @param {'never' | 'user' | 'always'} [props.reducedMotion='user']
 * @param {string} [props.label] Accessible label (omitted => aria-hidden)
 * @param {string} [props.className]
 */
const MorphIcon = forwardRef(function MorphIcon(
  {
    size = 20,
    strokeWidth = 1.75,
    spring = 'snappy',
    reducedMotion = 'user',
    ...props
  },
  ref
) {
  return (
    <BaseMorphIcon
      ref={ref}
      size={size}
      strokeWidth={strokeWidth}
      spring={spring}
      reducedMotion={reducedMotion}
      {...props}
    />
  );
});

export default MorphIcon;
