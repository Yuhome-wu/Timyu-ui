import { useCallback, useRef, useState } from 'react';

/**
 * Kubai 图标本机收藏（独立校验、独立存储键）。
 *
 * 只保存 `styleType:name` 字符串数组，不存工坊参数、不做云同步。
 * 读取与写入都在边界内捕获存储异常，并校验存储内容格式，避免坏数据或不可用
 * 的 localStorage 让页面白屏。
 *
 * @typedef {'layered' | 'duotone' | 'line'} KubaiFavoriteStyle
 * @typedef {{ favorites: string[], available: boolean, corrupted: boolean }} KubaiFavoritesLoadResult
 */

/** @type {string} */
export const KUBAI_FAVORITES_STORAGE_KEY = 'timyu-kubai-favorites';

/** @type {KubaiFavoriteStyle[]} */
export const KUBAI_FAVORITE_STYLES = ['layered', 'duotone', 'line'];

/** 官方 kebab-case 图标名（与 Kubai v0.32.1 索引一致）。 */
const ICON_NAME_RE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/** 对用户展示的存储异常文案（error 字段为字符串或空字符串）。 */
export const KUBAI_FAVORITES_MESSAGES = Object.freeze({
  unavailable: '本地存储不可用，当前收藏仅本次浏览有效。',
  corrupted: '收藏记录无法读取，重新收藏后会保存新记录。',
  writeFailed: '本地存储不可用，本次收藏仅保留在当前页面。',
});

/**
 * 生成收藏键 `styleType:name`；任一部分非法时返回空字符串。
 *
 * @param {string} styleType
 * @param {string} name
 * @returns {string}
 */
export function toKubaiFavoriteKey(styleType, name) {
  if (!KUBAI_FAVORITE_STYLES.includes(styleType)) return '';
  if (typeof name !== 'string' || !ICON_NAME_RE.test(name)) return '';
  return `${styleType}:${name}`;
}

/**
 * 校验收藏键格式（外部存储读取边界的唯一校验入口）。
 *
 * @param {unknown} value
 * @returns {value is string}
 */
export function isKubaiFavoriteKey(value) {
  if (typeof value !== 'string') return false;
  const separator = value.indexOf(':');
  if (separator <= 0 || separator !== value.lastIndexOf(':')) return false;
  const styleType = value.slice(0, separator);
  const name = value.slice(separator + 1);
  return KUBAI_FAVORITE_STYLES.includes(/** @type {KubaiFavoriteStyle} */ (styleType)) &&
    ICON_NAME_RE.test(name);
}

/**
 * 过滤非法项并按原顺序去重。
 *
 * @param {unknown} value
 * @returns {string[]}
 */
export function normalizeKubaiFavorites(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const favorites = [];
  for (const item of value) {
    if (isKubaiFavoriteKey(item) && !seen.has(item)) {
      seen.add(item);
      favorites.push(item);
    }
  }
  return favorites;
}

/**
 * 从本机存储读取并校验收藏。存储被禁用或读取抛错时返回 available: false；
 * JSON 损坏或结构不符时返回 corrupted: true 且不抛出。
 *
 * @param {Pick<Storage, 'getItem'> | null} [storage]
 * @returns {KubaiFavoritesLoadResult}
 */
export function loadKubaiFavorites(storage) {
  const store = storage === undefined ? resolveLocalStorage() : storage;
  if (!store || typeof store.getItem !== 'function') {
    return { favorites: [], available: false, corrupted: false };
  }

  let raw;
  try {
    raw = store.getItem(KUBAI_FAVORITES_STORAGE_KEY);
  } catch {
    return { favorites: [], available: false, corrupted: false };
  }

  if (raw === null || raw === '') {
    return { favorites: [], available: true, corrupted: false };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { favorites: [], available: true, corrupted: true };
  }

  if (!Array.isArray(parsed)) {
    return { favorites: [], available: true, corrupted: true };
  }

  const favorites = normalizeKubaiFavorites(parsed);
  const corrupted = parsed.length > 0 && favorites.length === 0;
  return { favorites, available: true, corrupted };
}

/**
 * 写入收藏列表（仅操作专属键），失败返回 false 且不抛错。
 *
 * @param {string[]} favorites
 * @param {Pick<Storage, 'setItem'> | null} [storage]
 * @returns {boolean}
 */
export function saveKubaiFavorites(favorites, storage) {
  if (!Array.isArray(favorites)) return false;
  const store = storage === undefined ? resolveLocalStorage() : storage;
  if (!store || typeof store.setItem !== 'function') return false;
  try {
    store.setItem(
      KUBAI_FAVORITES_STORAGE_KEY,
      JSON.stringify(normalizeKubaiFavorites(favorites))
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * 切换单个收藏键；非法 styleType / name 不改变列表。
 *
 * @param {string[]} favorites
 * @param {string} styleType
 * @param {string} name
 * @returns {string[]}
 */
export function toggleKubaiFavorite(favorites, styleType, name) {
  const current = Array.isArray(favorites) ? favorites : [];
  const key = toKubaiFavoriteKey(styleType, name);
  if (!key) return current;
  return current.includes(key)
    ? current.filter((item) => item !== key)
    : [...current, key];
}

/**
 * 根据读取结果给出当前 error 文案。
 *
 * @param {KubaiFavoritesLoadResult} loaded
 * @returns {string}
 */
export function getKubaiFavoritesError(loaded) {
  if (!loaded.available) return KUBAI_FAVORITES_MESSAGES.unavailable;
  if (loaded.corrupted) return KUBAI_FAVORITES_MESSAGES.corrupted;
  return '';
}

/**
 * 本机收藏 Hook。
 *
 * @returns {{
 *   favorites: string[],
 *   toggleFavorite: (styleType: string, name: string) => string[],
 *   error: string,
 * }}
 */
export default function useKubaiFavorites() {
  const [state, setState] = useState(() => {
    const loaded = loadKubaiFavorites();
    return { favorites: loaded.favorites, error: getKubaiFavoritesError(loaded) };
  });
  const stateRef = useRef(state);
  stateRef.current = state;

  const toggleFavorite = useCallback((styleType, name) => {
    const current = stateRef.current;
    const key = toKubaiFavoriteKey(styleType, name);
    if (!key) return current.favorites;
    const nextFavorites = toggleKubaiFavorite(current.favorites, styleType, name);
    const saved = saveKubaiFavorites(nextFavorites);
    const nextState = {
      favorites: nextFavorites,
      error: saved ? '' : KUBAI_FAVORITES_MESSAGES.writeFailed,
    };
    stateRef.current = nextState;
    setState(nextState);
    return nextFavorites;
  }, []);

  return {
    favorites: state.favorites,
    toggleFavorite,
    error: state.error,
  };
}

function resolveLocalStorage() {
  try {
    return typeof globalThis !== 'undefined' && globalThis.localStorage
      ? globalThis.localStorage
      : null;
  } catch {
    return null;
  }
}
