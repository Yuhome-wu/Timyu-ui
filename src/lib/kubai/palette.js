// The focus blue switches to sky blue in dark mode. The fixed accent blue
// is too close to the dark card surface for small line icons.
const blue = 'var(--ds-border-focus)';
const gold = 'var(--ds-accent-gold)';
const orange = 'var(--ds-accent-orange)';
const teal = 'var(--ds-accent-teal)';
const coral = 'var(--ds-accent-coral)';
const green = 'var(--ds-status-success)';
const red = 'var(--ds-status-danger)';
const accents = [blue, gold, teal, red, orange, green, coral, 'var(--ds-accent-green)'];

const families = [
  [/^(folder|file|cloud|mail|inbox|globe|wifi|droplet)$/, blue],
  [/^(bell|alarm|sun|star|bolt|zap|bee|beer|lightbulb)$/, gold],
  [/^(lock|unlock|key|shield|safe|fire|flame)$/, orange],
  [/^(battery|check|leaf|tree|sprout|plant|recycle)$/, green],
  [/^(heart|alert|trash|ban|stop|siren)$/, red],
  [/^(message|chat|beaker|flask|waves|bicycle)$/, teal],
  [/^(camera|video|music|gift|umbrella|beach)$/, coral],
];

// Kubai uses both suffix badges and framed line icons such as circle-play.
const badge = /-(check|x|bolt|plus|alert|search|cog|clock|off|minus|heart|star|down|lock|info|up|right|sync|sparkle|backup|circle|dot|fire|shield|play|zap|input|output|symlink|code|square|sparkles|share|crash|pen)$/;

/**
 * Shared default ink for the Kubai grid and preview, independent of order and style.
 * @param {string} name Official kebab-case icon name.
 * @returns {string} CSS custom property reference.
 */
export function getKubaiAccent(name) {
  let base = name.replace(/^(circle|square)-(?=arrow-|chevron-|fast-forward|pause|play|rewind|stop)/, '');
  while (badge.test(base)) base = base.replace(badge, '');
  if (base === 'captions') base = 'subtitles';
  if (base === 'unplug') base = 'plug';

  const head = base.split('-', 1)[0];
  for (const [pattern, color] of families) {
    if (pattern.test(head)) return color;
  }

  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    hash = (Math.imul(hash, 31) + base.charCodeAt(i)) >>> 0;
  }
  return accents[hash % accents.length];
}
