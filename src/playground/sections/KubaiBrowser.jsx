import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Check, ChevronsUpDown, LayoutGrid, Search, Star } from 'lucide-react';
import usePrefersReducedMotion from '@/lib/usePrefersReducedMotion';
import {
  JellyRadio,
  KubaiIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../design-system/primitives/index.js';
import {
  KUBAI_CATEGORY_OPTIONS,
  KUBAI_STYLE_LABELS,
  KUBAI_STYLE_OPTIONS,
  KUBAI_STYLE_TYPES,
  filterKubaiIcons,
  getKubaiCategoryCounts,
  getKubaiIcons,
  resolveKubaiStyleSwitch,
  toKubaiFavoriteKey,
} from '../../design-system/fixtures/kubai.fixtures.js';
import { getKubaiAccent } from '../../lib/kubai/palette.js';
import { STUDIO_FOCUS_CLASS, StudioButton } from '../StudioFrame.jsx';

// 控制首屏动态模块请求量：只渲染当前批次，其余由“加载更多”按需追加
const INITIAL_VISIBLE_COUNT = 96;
const LOAD_MORE_STEP = 120;

const STYLE_RADIO_ITEMS = KUBAI_STYLE_OPTIONS.map((option) => ({
  value: option.id,
  label: option.label,
}));

const CATEGORY_BY_ID = Object.fromEntries(
  KUBAI_CATEGORY_OPTIONS.map((category) => [category.id, category])
);

const FOCUS_RING_CLASS = STUDIO_FOCUS_CLASS;

// 常见批量（<=240 项）直接全部保持图层；更大列表用视口附近分批 + 滞后回收
const ALL_LAYERS_LIMIT = 240;
const PROMOTE_MARGIN = '1000px 0px';
const DEMOTE_MARGIN = '1800px 0px';

const KUBAI_BROWSER_LAYER_CSS = `
[data-kubai-browser][data-kubai-all-layers] [data-kubai-tile] svg.kubai-icon,
[data-kubai-browser] [data-kubai-tile][data-kubai-layer='near'] svg.kubai-icon {
  transform: translateZ(0);
}
`;

/**
 * 悬停/聚焦预览的极轻量外置状态：按图标名分桶订阅，
 * 状态变化只通知前后两个图标，父级不重渲染、不重跑整张列表 map。
 */
function createPreviewStore() {
  let hover = null;
  let focus = null;
  const listeners = new Map();
  const notify = (itemName) => {
    if (!itemName) return;
    const bucket = listeners.get(itemName);
    if (!bucket) return;
    for (const listener of bucket) listener();
  };
  const notifyActiveChange = (previousActive, nextActive) => {
    if (previousActive === nextActive) return;
    notify(previousActive);
    notify(nextActive);
  };
  return {
    subscribe(itemName, listener) {
      let bucket = listeners.get(itemName);
      if (!bucket) {
        bucket = new Set();
        listeners.set(itemName, bucket);
      }
      bucket.add(listener);
      return () => {
        bucket.delete(listener);
        if (bucket.size === 0) listeners.delete(itemName);
      };
    },
    isActive(itemName) {
      return (hover ?? focus) === itemName;
    },
    setHover(itemName) {
      if (hover === itemName) return;
      const previousActive = hover ?? focus;
      hover = itemName;
      notifyActiveChange(previousActive, hover ?? focus);
    },
    clearHover(itemName) {
      if (hover !== itemName) return;
      const previousActive = hover ?? focus;
      hover = null;
      notifyActiveChange(previousActive, hover ?? focus);
    },
    setFocus(itemName) {
      if (focus === itemName) return;
      const previousActive = hover ?? focus;
      focus = itemName;
      notifyActiveChange(previousActive, hover ?? focus);
    },
    clearFocus(itemName) {
      if (focus !== itemName) return;
      const previousActive = hover ?? focus;
      focus = null;
      notifyActiveChange(previousActive, hover ?? focus);
    },
    clear() {
      if (hover === null && focus === null) return;
      const previousActive = hover ?? focus;
      hover = null;
      focus = null;
      notifyActiveChange(previousActive, null);
    },
  };
}

function formatCategoryLabel(category) {
  return category?.zh || category?.en || '全部分类';
}

/** 网格单元：memo 隔离，悬停/聚焦只让当前项订阅变化，不触发父级整表重渲染。 */
const KubaiTile = memo(function KubaiTile({
  item,
  styleType,
  selected,
  favorite,
  reducedMotion,
  previewStore,
  onSelect,
  onToggleFavorite,
}) {
  const label = item.zh ? `${item.name}（${item.zh}）` : item.name;
  const accent = getKubaiAccent(item.name);
  const subscribePreview = useCallback(
    (onStoreChange) => previewStore.subscribe(item.name, onStoreChange),
    [previewStore, item.name]
  );
  const isPreviewActive = useSyncExternalStore(
    subscribePreview,
    () => previewStore.isActive(item.name),
    () => false
  );
  const animated = isPreviewActive && !reducedMotion;

  return (
    <div className="group/tile relative min-w-0" data-kubai-tile="">
      <button
        type="button"
        title={`${label} · ${item.categoryZh}`}
        aria-label={label}
        aria-pressed={selected}
        onClick={() => onSelect(item.name)}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch') previewStore.setHover(item.name);
        }}
        onPointerLeave={() => previewStore.clearHover(item.name)}
        onFocus={() => previewStore.setFocus(item.name)}
        onBlur={() => previewStore.clearFocus(item.name)}
        className={`flex w-full min-w-0 cursor-pointer flex-col items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] border border-transparent px-[var(--ds-space-1)] py-[var(--ds-space-2)] transition-colors duration-[var(--ds-duration-fast)] motion-reduce:transition-none ${FOCUS_RING_CLASS} ${
          selected
            ? 'text-[var(--ds-text-primary)]'
            : 'text-[var(--ds-text-subtle)] hover:bg-[var(--ds-surface-pill)] hover:text-[var(--ds-text-primary)] focus-visible:bg-[var(--ds-surface-pill)] focus-visible:text-[var(--ds-text-primary)]'
        }`}
        style={
          selected
            ? {
                backgroundColor: `color-mix(in srgb, ${accent} 14%, var(--ds-surface-card))`,
                borderColor: accent,
                color: 'var(--ds-text-primary)',
                boxShadow: 'var(--ds-shadow-float)',
              }
            : undefined
        }
      >
        <span
          aria-hidden="true"
          className="grid size-[var(--ds-space-10)] shrink-0 place-items-center"
        >
          <KubaiIcon
            name={item.name}
            styleType={styleType}
            size={26}
            color={accent}
            trigger="none"
            hover={animated}
            badgeColor="semantic"
          />
        </span>
        <span
          className="w-full truncate text-center"
          style={{
            fontFamily: 'var(--ds-font-mono)',
            fontSize: 'var(--ds-font-xs)',
            lineHeight: 1.35,
          }}
        >
          {item.name}
        </span>
      </button>

      <button
        type="button"
        aria-pressed={favorite}
        aria-label={`${favorite ? '取消收藏' : '收藏'} ${label}`}
        title={favorite ? '取消收藏' : '收藏'}
        onClick={(event) => {
          event.stopPropagation();
          onToggleFavorite(styleType, item.name);
        }}
        className={`absolute top-0 right-0 z-10 grid size-[var(--ds-space-6)] cursor-pointer place-items-center rounded-[var(--ds-radius-pill)] border opacity-70 transition-opacity duration-[var(--ds-duration-fast)] group-hover/tile:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100 ${FOCUS_RING_CLASS}`}
        style={{
          backgroundColor: favorite
            ? 'var(--ds-surface-card)'
            : 'color-mix(in srgb, var(--ds-surface-card) 88%, transparent)',
          borderColor: favorite ? 'var(--ds-border-hover)' : 'var(--ds-border-default)',
          color: favorite ? 'var(--ds-text-primary)' : 'var(--ds-text-muted)',
        }}
      >
        <Star
          className="size-[var(--ds-space-3)]"
          strokeWidth={1.8}
          fill={favorite ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      </button>
    </div>
  );
});

/**
 * Kubai 图标浏览器：三风格切换、名称/标签/分类搜索、本机收藏筛选与分批加载。
 *
 * 受控组件：当前选中图标、风格、收藏列表由父级持有；风格切换优先保留同名图标，
 * 目标风格缺少同名图标时回退到同分类首个图标，并通过 `onStyleChange(nextStyle, nextName)`
 * 通知父级，同时在列表上方显示明确提示。
 *
 * 根节点为可伸缩 flex column，列表区域内部滚动，适配桌面/手机与浅深主题。
 *
 * @param {Object} props
 * @param {string} props.name 当前选中的官方 kebab-case 图标名
 * @param {'layered' | 'duotone' | 'line'} props.styleType 当前风格
 * @param {(nextName: string) => void} props.onSelect 选中图标回调
 * @param {(nextStyle: string, nextName: string) => void} props.onStyleChange 风格切换回调
 * @param {string[]} props.favorites 收藏键数组，格式 `styleType:name`
 * @param {(styleType: string, name: string) => void} props.onToggleFavorite 切换收藏回调
 */
export default function KubaiBrowser({
  name,
  styleType = 'layered',
  onSelect,
  onStyleChange,
  favorites = [],
  onToggleFavorite,
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [notice, setNotice] = useState('');
  const [previewStore] = useState(createPreviewStore);
  const searchInputRef = useRef(null);
  const listRef = useRef(null);

  const safeStyleType = KUBAI_STYLE_TYPES.includes(styleType) ? styleType : 'layered';

  // 风格或筛选条件变化后回到首批，避免切换后一次请求过多模块，并清掉旧预览
  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
    previewStore.clear();
  }, [safeStyleType, query, categoryId, favoritesOnly, previewStore]);

  useEffect(() => {
    if (reducedMotion) previewStore.clear();
  }, [reducedMotion, previewStore]);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  // 未开启“仅收藏”时不让收藏数组变化触发筛选与观察器重连
  const favoriteFilter = favoritesOnly ? favorites : null;

  const filteredIcons = useMemo(
    () =>
      filterKubaiIcons(safeStyleType, {
        query,
        category: categoryId,
        favoritesOnly,
        favorites: favoriteFilter ?? [],
      }),
    [safeStyleType, query, categoryId, favoritesOnly, favoriteFilter]
  );

  const categoryCounts = useMemo(
    () =>
      getKubaiCategoryCounts(safeStyleType, {
        query,
        favoritesOnly,
        favorites: favoriteFilter ?? [],
      }),
    [safeStyleType, query, favoritesOnly, favoriteFilter]
  );

  const visibleIcons = useMemo(
    () => filteredIcons.slice(0, visibleCount),
    [filteredIcons, visibleCount]
  );

  const allLayersPinned = visibleIcons.length <= ALL_LAYERS_LIMIT;

  /**
   * 列表高度有限（<=240 项）时由根节点直接给全部图标保持图层，不创建观察器；
   * 更大列表按 1000px 进入、1800px 离开的滞后区间分批提升/回收，节点不卸载、
   * 图标模块不重复请求，滚动时不会每帧创建销毁图层。
   */
  useEffect(() => {
    const root = listRef.current;
    const tiles = root ? Array.from(root.querySelectorAll('[data-kubai-tile]')) : [];
    if (allLayersPinned) {
      for (const tile of tiles) tile.removeAttribute('data-kubai-layer');
      return undefined;
    }
    if (!root || typeof IntersectionObserver === 'undefined') return undefined;
    const promoteObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) entry.target.setAttribute('data-kubai-layer', 'near');
        }
      },
      { root, rootMargin: PROMOTE_MARGIN, threshold: 0 }
    );
    const demoteObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) entry.target.removeAttribute('data-kubai-layer');
        }
      },
      { root, rootMargin: DEMOTE_MARGIN, threshold: 0 }
    );
    for (const tile of tiles) {
      promoteObserver.observe(tile);
      demoteObserver.observe(tile);
    }
    return () => {
      promoteObserver.disconnect();
      demoteObserver.disconnect();
    };
  }, [visibleIcons, allLayersPinned, safeStyleType]);

  const favoriteCountInStyle = useMemo(
    () =>
      getKubaiIcons(safeStyleType).reduce(
        (count, item) =>
          count + (favoriteSet.has(toKubaiFavoriteKey(safeStyleType, item.name)) ? 1 : 0),
        0
      ),
    [safeStyleType, favoriteSet]
  );

  const activeCategory = CATEGORY_BY_ID[categoryId] ?? CATEGORY_BY_ID.all;
  const activeCategoryCount = categoryCounts[categoryId] ?? 0;

  const resetVisible = () => setVisibleCount(INITIAL_VISIBLE_COUNT);

  const handleSelectName = useCallback(
    (nextName) => {
      setNotice('');
      onSelect?.(nextName);
    },
    [onSelect]
  );

  const handleToggleFavorite = useCallback(
    (nextStyle, nextName) => {
      onToggleFavorite?.(nextStyle, nextName);
    },
    [onToggleFavorite]
  );

  const handleStyleChange = (rawStyle) => {
    const nextStyle = String(rawStyle);
    if (!KUBAI_STYLE_TYPES.includes(nextStyle) || nextStyle === safeStyleType) return;
    const result = resolveKubaiStyleSwitch({
      name,
      fromStyle: safeStyleType,
      toStyle: nextStyle,
    });
    setNotice(result.notice);
    setCategoryOpen(false);
    previewStore.clear();
    onStyleChange?.(result.styleType, result.name);
  };

  const clearFilters = () => {
    setQuery('');
    setCategoryId('all');
    setFavoritesOnly(false);
    searchInputRef.current?.focus();
  };

  const safeName = name || '';
  const styleLabel = KUBAI_STYLE_LABELS[safeStyleType] ?? safeStyleType;

  return (
    <div
      data-kubai-browser=""
      data-kubai-all-layers={allLayersPinned ? '' : undefined}
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col gap-[var(--ds-space-3)] p-[var(--ds-space-4)] sm:p-[var(--ds-space-5)]"
    >
      <style>{KUBAI_BROWSER_LAYER_CSS}</style>
      <div className="flex shrink-0 flex-wrap items-center gap-[var(--ds-space-2)]">
        <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="筛选图标分类"
              className={`inline-flex h-[var(--ds-space-8)] min-w-[var(--ds-space-12)] cursor-pointer items-center justify-between gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-2)] font-medium text-[var(--ds-text-primary)] transition-colors motion-reduce:transition-none hover:border-[var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)] focus-visible:border-[var(--ds-border-focus)] aria-expanded:border-[var(--ds-border-hover)] aria-expanded:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
              style={{ fontSize: 'var(--ds-font-xs)' }}
            >
              <span className="inline-flex min-w-0 items-center gap-[var(--ds-space-1)]">
                <LayoutGrid
                  className="size-[var(--ds-space-3)] shrink-0"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span className="truncate">{formatCategoryLabel(activeCategory)}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-[var(--ds-space-1)]">
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 'var(--ds-font-xs)',
                    color: 'var(--ds-text-muted)',
                    fontFamily: 'var(--ds-font-mono)',
                  }}
                >
                  {activeCategoryCount}
                </span>
                <ChevronsUpDown
                  className="size-[var(--ds-space-3)]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            sideOffset={6}
            className="z-[var(--ds-z-modal)] overflow-hidden rounded-[var(--ds-radius-inner)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] p-[var(--ds-space-1)]"
            style={{
              width: 'min(var(--ds-layout-sidebar-width), calc(100vw - var(--ds-space-6)))',
              boxShadow: 'var(--ds-shadow-popover)',
            }}
          >
            <div className="max-h-[min(60vh,420px)] space-y-0 overflow-y-auto overscroll-contain">
              {KUBAI_CATEGORY_OPTIONS.map((category) => {
                const selected = category.id === categoryId;
                const count = categoryCounts[category.id] ?? 0;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setCategoryId(category.id);
                      setCategoryOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-[var(--ds-space-2)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] ${
                      selected
                        ? 'bg-[var(--ds-surface-option-active)] font-semibold text-[var(--ds-text-primary)] hover:bg-[color-mix(in_srgb,var(--ds-surface-option-active)_92%,var(--ds-text-primary))] focus-visible:bg-[color-mix(in_srgb,var(--ds-surface-option-active)_92%,var(--ds-text-primary))]'
                        : 'bg-transparent font-medium text-[var(--ds-text-subtle)] hover:bg-[var(--ds-surface-hover)] hover:text-[var(--ds-text-primary)] focus-visible:bg-[var(--ds-surface-hover)] focus-visible:text-[var(--ds-text-primary)]'
                    }`}
                    style={{ fontSize: 'var(--ds-font-xs)' }}
                  >
                    <span className="inline-flex min-w-0 items-center gap-[var(--ds-space-2)]">
                      <span className="truncate">{category.zh}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-[var(--ds-space-1)]">
                      <span
                        className="tabular-nums"
                        style={{
                          fontSize: 'var(--ds-font-xs)',
                          color: 'var(--ds-text-muted)',
                          fontFamily: 'var(--ds-font-mono)',
                        }}
                      >
                        {count}
                      </span>
                      <span className="inline-flex w-[var(--ds-space-4)] justify-center">
                        {selected ? (
                          <Check
                            className="size-[var(--ds-space-3)]"
                            strokeWidth={2.1}
                            aria-hidden="true"
                          />
                        ) : null}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>

        <JellyRadio
          items={STYLE_RADIO_ITEMS}
          value={safeStyleType}
          onChange={handleStyleChange}
          ariaLabel="图标风格"
          compact
          className="shrink-0"
        />

        <div className="flex h-[var(--ds-space-8)] min-w-[calc(var(--ds-space-12)*3)] flex-1 items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-control)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-2)] transition-colors motion-reduce:transition-none [&:not(:focus-within):hover]:border-[var(--ds-border-hover)] [&:not(:focus-within):hover]:bg-[var(--ds-surface-soft)] focus-within:border-[var(--ds-border-focus)] focus-within:bg-[var(--ds-surface-card)] focus-within:outline-2 focus-within:outline-solid focus-within:outline-offset-2 focus-within:outline-[var(--ds-border-focus)]">
          <Search
            className="size-[var(--ds-space-3)] shrink-0"
            strokeWidth={1.8}
            style={{ color: 'var(--ds-text-muted)' }}
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            aria-label="搜索 Kubai 图标名称、标签或分类"
            onChange={(event) => {
              setQuery(event.target.value);
              resetVisible();
            }}
            placeholder={`搜索 ${filteredIcons.length} 个${styleLabel}图标…`}
            className="min-w-0 flex-1 bg-transparent text-[var(--ds-text-primary)] placeholder:text-[var(--ds-text-muted)] outline-none"
            style={{ fontSize: 'var(--ds-font-xs)' }}
          />
          <button
            type="button"
            onClick={() => {
              setQuery('');
              resetVisible();
              searchInputRef.current?.focus();
            }}
            aria-label="清空搜索"
            className={`cursor-pointer rounded-[var(--ds-radius-item)] px-[var(--ds-space-1)] text-[var(--ds-text-muted)] transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] hover:text-[var(--ds-text-primary)] focus-visible:bg-[var(--ds-surface-hover)] focus-visible:text-[var(--ds-text-primary)] ${FOCUS_RING_CLASS}`}
            style={{
              fontSize: 'var(--ds-font-xs)',
              fontFamily: 'var(--ds-font-mono)',
              visibility: query ? 'visible' : 'hidden',
            }}
          >
            ×
          </button>
        </div>

        <StudioButton
          icon={Star}
          pressed={favoritesOnly}
          onClick={() => {
            setFavoritesOnly((value) => !value);
            resetVisible();
          }}
          aria-label="仅显示收藏"
        >
          仅收藏 {favoriteCountInStyle}
        </StudioButton>
      </div>

      {notice ? (
        <p
          role="status"
          aria-live="polite"
          className="shrink-0 rounded-[var(--ds-radius-control)] border px-[var(--ds-space-3)] py-[var(--ds-space-2)]"
          style={{
            borderColor: 'var(--ds-border-default)',
            backgroundColor: 'var(--ds-surface-soft)',
            color: 'var(--ds-text-subtle)',
            fontSize: 'var(--ds-font-xs)',
            lineHeight: 1.5,
          }}
        >
          {notice}
        </p>
      ) : null}

      <div
        ref={listRef}
        className="ds-sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain pr-[var(--ds-space-1)]"
        style={{
          transform: 'translateZ(0)',
          willChange: 'scroll-position',
          contain: 'paint',
        }}
      >
        {filteredIcons.length === 0 ? (
          <div className="flex flex-col items-start gap-[var(--ds-space-2)] py-[var(--ds-space-4)]">
            <p style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-subtle)' }}>
              {favoritesOnly && !query && categoryId === 'all'
                ? `${styleLabel}风格还没有收藏图标`
                : '没有匹配的图标'}
            </p>
            <StudioButton onClick={clearFilters}>
              {favoritesOnly && !query && categoryId === 'all' ? '查看全部图标' : '清空筛选'}
            </StudioButton>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(68px,1fr))] gap-[var(--ds-space-1)] py-[var(--ds-space-1)]">
              {visibleIcons.map((item) => (
                <KubaiTile
                  key={item.name}
                  item={item}
                  styleType={safeStyleType}
                  selected={item.name === safeName}
                  favorite={favoriteSet.has(toKubaiFavoriteKey(safeStyleType, item.name))}
                  reducedMotion={reducedMotion}
                  previewStore={previewStore}
                  onSelect={handleSelectName}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>

            {visibleIcons.length < filteredIcons.length ? (
              <div className="mt-[var(--ds-space-2)] flex justify-center pb-[var(--ds-space-1)]">
                <StudioButton
                  onClick={() => setVisibleCount((count) => count + LOAD_MORE_STEP)}
                >
                  加载更多（剩余 {filteredIcons.length - visibleIcons.length} 项）
                </StudioButton>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
