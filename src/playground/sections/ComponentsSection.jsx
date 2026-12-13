import { useMemo, useRef } from 'react';
import {
  AppWindow,
  ArrowRight,
  Bell,
  ChartColumn,
  ChevronsUpDown,
  CircleDot,
  Command,
  GalleryHorizontalEnd,
  Gauge,
  Layers,
  List,
  MousePointerClick,
  PanelLeft,
  PanelTop,
  Rotate3d,
  Rows3,
  Search,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Table,
  X,
} from 'lucide-react';
import { Input } from '@/design-system/primitives';
import {
  COMPONENT_CATALOG_GROUPS,
  COMPONENT_CATALOG_ITEMS,
  filterComponentCatalogItems,
} from '@/design-system/fixtures/docsSearch.fixtures.js';
import { createDocLinkHandler } from '../docLink.js';

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

/** 每组的线条图标：只为扫读时区分用途，不参与数据、检索与路由。 */
const CATALOG_ICONS = {
  Button: MousePointerClick,
  MorphingDialog: AppWindow,
  Slider: SlidersHorizontal,
  Table,
  Command,
  IconifyIcon: Shapes,
  StatKpiCard: Gauge,
  MetricListRow: Rows3,
  NotificationPopover: Bell,
  SearchableSelect: ChevronsUpDown,
  CommandCombobox: Search,
  FloatingSidebar: PanelLeft,
  EChartCard: ChartColumn,
  MagicCard: Sparkles,
  AnimatedList: List,
  LayoutMotion: PanelTop,
  TiltedCard: Rotate3d,
  JellyRadio: CircleDot,
  JellyDock: GalleryHorizontalEnd,
  BounceCards: Layers,
};

/** 窄屏分类胶囊的缩写：只为一行放下 5 个，完整名称仍由 aria-label 提供。 */
const SHORT_LABELS = {
  primitives: '基础',
  patterns: '组合',
  charts: '图表',
  motion: '动效',
};

const FILTERS = [
  { id: 'all', label: '全部', short: '全部' },
  ...COMPONENT_CATALOG_GROUPS.map((group) => ({
    id: group.section,
    label: group.label,
    short: SHORT_LABELS[group.section] ?? group.label,
  })),
];

const normalizeText = (value) => String(value ?? '').replace(/\s+/g, '').toLowerCase();

/**
 * 只在「命中来自不可见别名」时给出解释：命中的词已经出现在名称、英文名或目标 id 里，
 * 就不额外说明，避免每组卡片都挂一行提示。
 *
 * @param {import('@/design-system/fixtures/docsSearch.fixtures.js').ComponentCatalogItem} item
 * @param {string} query
 * @returns {string} 命中的别名，未命中别名或已在可见文本中时为空字符串
 */
function getMatchedAlias(item, query) {
  const needle = normalizeText(query);
  if (!needle) return '';
  const visible = normalizeText(`${item.label} ${item.meta} ${item.target}`);
  if (visible.includes(needle)) return '';
  return (item.keywords ?? []).find((alias) => normalizeText(alias).includes(needle)) ?? '';
}

/**
 * 组件总览（`#components`）：按用途浏览 20 组示例，再进各自的独立详情。
 *
 * 名称、英文名、别名与目标 id 全部来自 DOC_SEARCH_TARGETS（经 fixture 派生），
 * 这里只负责分组展示、文本检索与分类过滤，不另存标题或计数，
 * 也不在这里挂载任何 demo（示例只在详情页渲染）。
 *
 * 检索词与分类由 UiPlayground 持有：进详情再返回时保留本轮筛选，刷新后自然清空。
 *
 * @param {Object} props
 * @param {{ query: string, filterId: string }} props.value 检索词与分类筛选（受控）
 * @param {(next: { query: string, filterId: string }) => void} props.onChange
 * @param {(section: string, target?: string) => void} [props.onNavigate] 站内跳转
 */
export default function ComponentsSection({ value, onChange, onNavigate }) {
  const { query = '', filterId = 'all' } = value ?? {};
  const inputRef = useRef(null);

  const matched = useMemo(
    () => filterComponentCatalogItems(COMPONENT_CATALOG_ITEMS, query),
    [query]
  );

  const visibleGroups = useMemo(
    () =>
      COMPONENT_CATALOG_GROUPS.map((group) => ({
        ...group,
        items: matched.filter((item) => item.section === group.section),
      })).filter(
        (group) => group.items.length > 0 && (filterId === 'all' || filterId === group.section)
      ),
    [matched, filterId]
  );

  const countPerFilter = useMemo(() => {
    const counts = new Map(COMPONENT_CATALOG_GROUPS.map((group) => [group.section, 0]));
    for (const item of matched) counts.set(item.section, (counts.get(item.section) ?? 0) + 1);
    return counts;
  }, [matched]);

  const total = visibleGroups.reduce((sum, group) => sum + group.items.length, 0);
  const filtering = query.trim().length > 0 || filterId !== 'all';

  const setQuery = (nextQuery) => onChange({ query: nextQuery, filterId });

  const clearQuery = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const resetFilters = () => {
    onChange({ query: '', filterId: 'all' });
    inputRef.current?.focus();
  };

  return (
    <div className="min-w-0 space-y-[var(--ds-space-6)]">
      <header className="space-y-[var(--ds-space-2)]">
        <h1
          className={`w-fit max-w-full rounded-[var(--ds-radius-item)] font-bold tracking-tight break-words ${FOCUS_RING_CLASS}`}
          style={{ fontSize: 'var(--ds-font-large)' }}
        >
          组件总览
        </h1>
        <p style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-subtle)' }}>
          按用途查找示例，查看用法和代码。
        </p>
      </header>

      <div className="min-w-0 space-y-[var(--ds-space-3)]">
        <div className="flex min-w-0 flex-col gap-[var(--ds-space-3)] xl:flex-row xl:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-[var(--ds-space-3)] size-[var(--ds-space-4)] -translate-y-1/2"
              strokeWidth={1.7}
              style={{ color: 'var(--ds-text-muted)' }}
            />
            <Input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="搜索组件名称、别名或关键词"
              placeholder="搜索组件名称、英文名或关键词"
              className="h-[var(--ds-space-10)] w-full rounded-[var(--ds-radius-control)] border-[color:var(--ds-border-default)] bg-[var(--ds-surface-card)] pl-[var(--ds-space-8)] pr-[var(--ds-space-7)] text-[length:var(--ds-font-sm)] text-[color:var(--ds-text-primary)] transition-colors motion-reduce:transition-none hover:border-[color:var(--ds-border-hover)] md:text-[length:var(--ds-font-sm)]"
            />
            {query ? (
              <button
                type="button"
                onClick={clearQuery}
                aria-label="清除搜索"
                className={`absolute top-1/2 right-[var(--ds-space-2)] flex -translate-y-1/2 items-center justify-center rounded-[var(--ds-radius-checkbox)] cursor-pointer transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
                style={{
                  width: 'var(--ds-space-6)',
                  height: 'var(--ds-space-6)',
                  color: 'var(--ds-text-muted)',
                }}
              >
                <X aria-hidden="true" className="size-[var(--ds-space-3)]" strokeWidth={1.9} />
              </button>
            ) : null}
          </div>

          <div
            role="group"
            aria-label="按分类筛选"
            className="flex min-w-0 flex-wrap gap-[var(--ds-space-1)] sm:gap-[var(--ds-space-2)]"
          >
            {FILTERS.map((filter) => {
              const active = filter.id === filterId;
              const count =
                filter.id === 'all' ? matched.length : (countPerFilter.get(filter.id) ?? 0);
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={filter.label}
                  onClick={() => onChange({ query, filterId: filter.id })}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-pill)] border px-[var(--ds-space-2)] transition-colors motion-reduce:transition-none sm:px-[var(--ds-space-3)] ${
                    active
                      ? 'border-[color:var(--ds-text-primary)] bg-[var(--ds-text-primary)]'
                      : 'border-[color:var(--ds-border-default)] bg-[var(--ds-surface-card)] hover:bg-[var(--ds-surface-hover)]'
                  } ${FOCUS_RING_CLASS}`}
                  style={{
                    height: 'var(--ds-space-8)',
                    color: active ? 'var(--ds-text-inverse)' : 'var(--ds-text-subtle)',
                    fontSize: 'var(--ds-font-sm)',
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  <span className="sm:hidden">{filter.short}</span>
                  <span className="hidden sm:inline">{filter.label}</span>
                  <span
                    className="hidden sm:inline"
                    style={{
                      fontFamily: 'var(--ds-font-mono)',
                      fontSize: 'var(--ds-font-xs)',
                      color: active ? 'var(--ds-text-inverse)' : 'var(--ds-text-muted)',
                    }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 常驻 live 区：未筛选时视觉隐藏不占位，筛选态出字并朗读 */}
        <p
          role="status"
          aria-live="polite"
          className={filtering ? '' : 'sr-only'}
          style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}
        >
          {filtering ? `筛选结果 ${total} 组` : ''}
        </p>
      </div>

      {visibleGroups.length > 0 ? (
        <div className="min-w-0 space-y-[var(--ds-space-6)]">
          {visibleGroups.map((group) => (
            <section
              key={group.section}
              aria-labelledby={`components-${group.section}`}
              className="min-w-0 space-y-[var(--ds-space-3)]"
            >
              <div
                className="flex flex-wrap items-baseline justify-between gap-[var(--ds-space-2)] border-b pb-[var(--ds-space-2)]"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <h2
                  id={`components-${group.section}`}
                  className="font-semibold"
                  style={{ fontSize: 'var(--ds-font-heading)' }}
                >
                  {group.label}
                </h2>
                <span style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}>
                  {group.items.length} 组
                </span>
              </div>

              <ul className="grid min-w-0 grid-cols-1 gap-[var(--ds-space-3)] sm:grid-cols-2 xl:grid-cols-3">
                {group.items.map((item) => {
                  const Icon = CATALOG_ICONS[item.target];
                  const alias = getMatchedAlias(item, query);
                  const href = `#${item.section}/${item.target}`;
                  return (
                    <li key={href} className="min-w-0">
                      <a
                        href={href}
                        onClick={createDocLinkHandler(onNavigate, item.section, item.target)}
                        className={`flex h-full min-w-0 items-start gap-[var(--ds-space-3)] rounded-[var(--ds-radius-card)] border border-[color:var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-3)] py-[var(--ds-space-3)] transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
                      >
                        <span
                          aria-hidden="true"
                          className="flex shrink-0 items-center justify-center rounded-[var(--ds-radius-item)] bg-[var(--ds-surface-soft)]"
                          style={{
                            width: 'var(--ds-space-8)',
                            height: 'var(--ds-space-8)',
                            color: 'var(--ds-text-primary)',
                          }}
                        >
                          {Icon ? (
                            <Icon
                              className="size-[var(--ds-space-4)]"
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                          ) : null}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span
                            className="block break-words font-semibold"
                            style={{
                              fontSize: 'var(--ds-font-body)',
                              color: 'var(--ds-text-primary)',
                              overflowWrap: 'anywhere',
                            }}
                          >
                            {item.label}
                          </span>
                          <span
                            className="mt-[var(--ds-space-1)] block break-words"
                            style={{
                              fontFamily: 'var(--ds-font-mono)',
                              fontSize: 'var(--ds-font-xs)',
                              color: 'var(--ds-text-muted)',
                              overflowWrap: 'anywhere',
                            }}
                          >
                            {item.meta}
                          </span>
                          {alias ? (
                            <span
                              className="mt-[var(--ds-space-1)] block break-words"
                              style={{
                                fontSize: 'var(--ds-font-xs)',
                                color: 'var(--ds-text-muted)',
                                overflowWrap: 'anywhere',
                              }}
                            >
                              命中别名：{alias}
                            </span>
                          ) : null}
                        </span>

                        <ArrowRight
                          aria-hidden="true"
                          className="mt-[var(--ds-space-1)] size-[var(--ds-space-3)] shrink-0"
                          strokeWidth={1.7}
                          style={{ color: 'var(--ds-text-muted)' }}
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-[var(--ds-radius-card)] border border-[color:var(--ds-border-default)] bg-[var(--ds-surface-soft)] px-[var(--ds-space-4)] py-[var(--ds-space-6)] text-center">
          <p
            className="break-words"
            style={{
              fontSize: 'var(--ds-font-body)',
              color: 'var(--ds-text-subtle)',
              overflowWrap: 'anywhere',
            }}
          >
            {query.trim()
              ? `没有匹配“${query.trim()}”的组件示例。`
              : '当前分类没有可显示的组件示例。'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className={`mt-[var(--ds-space-3)] inline-flex cursor-pointer items-center rounded-[var(--ds-radius-pill)] border border-[color:var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-3)] transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
            style={{
              height: 'var(--ds-space-8)',
              color: 'var(--ds-text-primary)',
              fontSize: 'var(--ds-font-sm)',
              fontWeight: 500,
            }}
          >
            清除筛选，显示全部
          </button>
        </div>
      )}
    </div>
  );
}
