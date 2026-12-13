/**
 * 实验室本机收藏纯逻辑（边界单次校验，内部直接操作已知 ID）。
 * 仅在当前浏览器保存所选资产 ID 数组，不存工坊配置、不做云同步。
 */

/** @type {string} */
export const LAB_COLLECTION_STORAGE_KEY = 'timyu-lab-collection';

/**
 * 读取并校验本机收藏（外部存储边界唯一一次校验与去重）。
 *
 * @param {Iterable<string>} validIds 允许收藏的资产 ID 集合
 * @param {Pick<Storage, 'getItem'> | null} [storage]
 * @returns {{ ids: string[], available: boolean, corrupted: boolean }}
 */
export function loadLabCollection(validIds, storage) {
  const store = storage === undefined ? resolveLocalStorage() : storage;
  if (!store || typeof store.getItem !== 'function') {
    return { ids: [], available: false, corrupted: false };
  }

  let raw;
  try {
    raw = store.getItem(LAB_COLLECTION_STORAGE_KEY);
  } catch {
    return { ids: [], available: false, corrupted: false };
  }

  if (raw === null || raw === '') {
    return { ids: [], available: true, corrupted: false };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ids: [], available: true, corrupted: true };
  }

  if (!Array.isArray(parsed)) {
    return { ids: [], available: true, corrupted: true };
  }

  const allowed = new Set(validIds);
  const seen = new Set();
  const ids = [];
  for (const item of parsed) {
    if (typeof item === 'string' && allowed.has(item) && !seen.has(item)) {
      seen.add(item);
      ids.push(item);
    }
  }

  const corrupted = parsed.length > 0 && ids.length === 0;
  return { ids, available: true, corrupted };
}

/**
 * 写回当前收藏 ID 列表，仅操作专属键，失败返回 false 且不抛错。
 *
 * @param {string[]} ids
 * @param {Pick<Storage, 'setItem'> | null} [storage]
 * @returns {boolean}
 */
export function saveLabCollection(ids, storage) {
  const store = storage === undefined ? resolveLocalStorage() : storage;
  if (!store || typeof store.setItem !== 'function') return false;
  try {
    store.setItem(LAB_COLLECTION_STORAGE_KEY, JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

/**
 * 切换单个已知 ID 的收藏状态。
 *
 * @param {string[]} ids
 * @param {string} id
 * @returns {string[]}
 */
export function toggleLabCollection(ids, id) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

/**
 * 按视图筛选列表（'saved' 只保留已收藏项，'all' 返回全部）。
 *
 * @template {{ id: string }} T
 * @param {T[]} items
 * @param {Set<string> | string[]} collectedIds
 * @param {'all' | 'saved'} view
 * @returns {T[]}
 */
export function filterLabItems(items, collectedIds, view) {
  if (view !== 'saved') return items;
  const set = collectedIds instanceof Set ? collectedIds : new Set(collectedIds);
  return items.filter((item) => set.has(item.id));
}

/**
 * 计算移除某项后应接管焦点的邻项 ID（优先后一项，末项回退前一项，空则 null）。
 *
 * @param {string[]} orderedIds
 * @param {string} removedId
 * @returns {string | null}
 */
export function getNextFocusId(orderedIds, removedId) {
  const idx = orderedIds.indexOf(removedId);
  if (idx === -1) return orderedIds[0] ?? null;
  const remaining = orderedIds.filter((id) => id !== removedId);
  if (remaining.length === 0) return null;
  return remaining[Math.min(idx, remaining.length - 1)] ?? null;
}

function resolveLocalStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}
