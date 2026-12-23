/**
 * Kubai 0.32.1 capitalizes only the first character of each segment
 * (a-arrow-up → AArrowUp, grid-3x3 → Grid3x3, printer-3d → Printer3d).
 * @param {'layered'|'duotone'|'line'} styleType
 * @param {string} name Official kebab-case name.
 * @returns {string} React export in the corresponding style entry.
 */
export function getExportName(styleType, name) {
  if (!['layered', 'duotone', 'line'].includes(styleType) ||
      typeof name !== 'string' || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
    throw new TypeError(`Invalid Kubai icon: ${styleType}:${name}`);
  }
  return name.replace(/(?:^|-)([a-z0-9])/g, (_, first) => first.toUpperCase());
}
