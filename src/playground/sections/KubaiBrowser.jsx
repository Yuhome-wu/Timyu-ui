import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

function formatCategoryLabel(category) {
  return category?.zh || category?.en || '全部分类';
}

/** 网格单元：父级用 memo 隔离悬停状态，静止时只有当前悬停/聚焦项播放动画。 */
const KubaiTile = memo(function KubaiTile({
  item,
  styleType,
  selected,
  favorite,
  animated,
  onSelect,
  onToggleFavorite,
  onPreview,
  onPreviewEnd,
  onFocusPreview,
  onFocusEnd,
}) {
  const label = item.zh ? `${item.name}（${item.zh}）` : item.name;
  return (
    <div className="group/tile relative min-w-0">
      <button
        type="button"
        title={`${label} · ${item.categoryZh}`}
        aria-label={label}
        aria-pressed={selected}
        onClick={() => onSelect(item.name)}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch') onPreview(item.name);
        }}
        onPointerLeave={() => onPreviewEnd(item.name)}
        onFocus={() => onFocusPreview(item.name)}
        onBlur={() => onFocusEnd(item.name)}
        className={`flex w-full min-w-0 cursor-pointer flex-col items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-1)] py-[var(--ds-space-2)] transition-colors duration-[var(--ds-duration-fast)] motion-reduce:transition-none ${FOCUS_RING_CLASS} ${
          selected
            ? 'bg-[var(--ds-text-primary)] text-[var(--ds-text-inverse)]'
            : 'text-[var(--ds-text-subtle)] hover:bg-[var(--ds-surface-pill)] hover:text-[var(--ds-text-primary)] focus-visible:bg-[var(--ds-surface-pill)] focus-visible:text-[var(--ds-text-primary)]'
        }`}
      >
        <span
          aria-hidden="true"
          className="grid size-[var(--ds-space-10)] shrink-0 place-items-center"
        >
          <KubaiIcon
            name={item.name}
            styleType={styleType}
            size={26}
            color="currentColor"
            trigger="none"
            hover={animated}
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
  const [hoverPreview, setHoverPreview] = useState(null);
  const [focusPreview, setFocusPreview] = useState(null);
  const searchInputRef = useRef(null);

  const safeStyleType = KUBAI_STYLE_TYPES.includes(styleType) ? styleType : 'layered';

  // 风格或筛选条件变化后回到首批，避免切换后一次请求过多模块
  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [safeStyleType, query, categoryId, favoritesOnly]);

  useEffect(() => {
    setHoverPreview(null);
    setFocusPreview(null);
  }, [safeStyleType]);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const filteredIcons = useMemo(
    () =>
      filterKubaiIcons(safeStyleType, {
        query,
        category: categoryId,
        favoritesOnly,
        favorites,
      }),
    [safeStyleType, query, categoryId, favoritesOnly, favorites]
  );

  const categoryCounts = useMemo(
    () =>
      getKubaiCategoryCounts(safeStyleType, {
        query,
        favoritesOnly,
        favorites,
      }),
    [safeStyleType, query, favoritesOnly, favorites]
  );

  const visibleIcons = useMemo(
    () => filteredIcons.slice(0, visibleCount),
    [filteredIcons, visibleCount]
  );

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

  const handleHoverPreview = useCallback(
    (nextName) => {
      if (reducedMotion) return;
      setHoverPreview(nextName);
    },
    [reducedMotion]
  );

  const handleHoverEnd = useCallback((itemName) => {
    setHoverPreview((current) => (current === itemName ? null : current));
  }, []);

  const handleFocusPreview = useCallback(
    (nextName) => {
      if (reducedMotion) return;
      setFocusPreview(nextName);
    },
    [reducedMotion]
  );

  const handleFocusEnd = useCallback((itemName) => {
    setFocusPreview((current) => (current === itemName ? null : current));
  }, []);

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
    setHoverPreview(null);
    setFocusPreview(null);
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
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col gap-[var(--ds-space-3)] p-[var(--ds-space-4)] sm:p-[var(--ds-space-5)]">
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

      <div className="ds-sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain pr-[var(--ds-space-1)]">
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
                  animated={
                    !reducedMotion &&
                    (hoverPreview === item.name ||
                      (!hoverPreview && focusPreview === item.name))
                  }
                  onSelect={handleSelectName}
                  onToggleFavorite={handleToggleFavorite}
                  onPreview={handleHoverPreview}
                  onPreviewEnd={handleHoverEnd}
                  onFocusPreview={handleFocusPreview}
                  onFocusEnd={handleFocusEnd}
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
