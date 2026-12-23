import groups from './renderGroups.js';
import { getExportName } from './renderNames.js';

const requests = new Map();

/**
 * Share pending imports across tiles. A rejected request must be retryable.
 * @param {'layered'|'duotone'|'line'} styleType
 * @param {string} name
 * @returns {Promise<import('react').ElementType>}
 */
export async function loadIcon(styleType, name) {
  const key = getExportName(styleType, name);
  const group = groups[styleType].find(([last]) => name <= last);
  if (group) {
    const [, load] = group;
    if (!requests.has(load)) {
      requests.set(load, load().catch(error => {
        requests.delete(load);
        throw error;
      }));
    }
    const icons = await requests.get(load);
    if (Object.hasOwn(icons, key)) return icons[key];
  }
  throw new Error(`Unknown Kubai icon: ${styleType}:${name}`);
}
