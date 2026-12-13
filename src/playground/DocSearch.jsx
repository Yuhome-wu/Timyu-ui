import { useCallback, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CornerDownLeft, FlaskConical, Home, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/design-system/primitives';
import {
  DOC_SEARCH_TARGETS,
  buildDocSearchGroups,
  buildDocSearchQuickAccess,
  filterDocSearchItems,
} from '@/design-system/fixtures/docsSearch.fixtures.js';
import { CASE_SHOWCASE_LIST } from '@/design-system/fixtures/template.fixtures.js';
import usePrefersReducedMotion from '@/lib/usePrefersReducedMotion';
import { DOC_SECTIONS, COMPONENTS_ROUTE } from './docSections.js';

const SECTION_ICONS = new Map([
  ...DOC_SECTIONS.map((section) => [section.id, section.icon]),
  // 站点入口不在 DOC_SECTIONS 里，图标在此补齐，避免搜索结果出现空图标槽。
  ['home', Home],
  ['lab', FlaskConical],
  [COMPONENTS_ROUTE.id, COMPONENTS_ROUTE.icon],
]);
const ENGLISH_NAME_RE = /^[\x20-\x7e]+$/;

/** 选中底跨行连续滑行：与侧栏胶囊同一套弹簧语言。 */
const PILL_TRANSITION = { type: 'spring', stiffness: 420, damping: 34, mass: 0.45 };

const normalizeText = (value) => String(value ?? '').replace(/\s+/g, '').toLowerCase();

/**
 * Enter 在按钮上就地止步：否则冒泡到 cmdk 根节点，会顺手打开当前选中结果。
 * Tab / Shift+Tab 不受影响，仍可正常离开按钮。
 *
 * @param {import('react').KeyboardEvent<HTMLElement>} event
 */
function stopEnterBubbling(event) {
  if (event.key === 'Enter') event.stopPropagation();
}

/**
 * 行右侧提示：检索态优先显示命中的英文名（区分 Button / Select / Command 这类合并示例），
 * 无英文命中时退回语义分类；分类与行名相同则不显示，避免重复。
 *
 * @param {{ label: string, meta: string, category: string }} item
 * @param {boolean} searching
 * @param {string} query
 * @returns {{ text: string, kind: 'english' | 'category' }}
 */
function getRowHint(item, searching, query) {
  if (searching) {
    const needle = normalizeText(query);
    const hit = item.meta
      .split('·')
      .map((part) => part.trim())
      .filter((part) => ENGLISH_NAME_RE.test(part))
      .find((name) => normalizeText(name).includes(needle));
    if (hit && hit !== item.label) return { text: hit, kind: 'english' };
  }
  if (item.category && item.category !== item.label) return { text: item.category, kind: 'category' };
  return { text: '', kind: 'category' };
}
/**
 * 文档站命令面板：单 Dialog 内复用 cmdk，Ctrl/Cmd+K 由 UiPlayground 唯一注册。
 *
 * - 只渲染实际可见项：空输入用 buildDocSearchQuickAccess 的精选两组，
 *   输入后用 filterDocSearchItems 排好的命中项渲染成扁平“搜索结果”单组，
 *   因此 cmdk 的首项、方向键顺序与视觉顺序一致。
 * - cmdk 在 React commit 前就定下 selectedItemId，切换可见项后会指向旧 id；
 *   这里用只作用于本弹窗的短回调，把真实 [role=option][aria-selected=true] 的 id
 *   同步到输入框 aria-activedescendant（无结果则移除，值相同不写回）。
 *   同一份真实选中态也回填给 React，选中行才有一枚共享 layoutId 的胶囊跨行滑行；
 *   选中态没有权威 React state（cmdk 通过 DOM 属性下达），所以不许另设一份并行状态。
 *   Radix Portal 延后挂载，因此观察器绑定在 body 的 ref 回调上，挂载即同步，
 *   关闭/卸载由 ref 回调返回的清理函数断开。
 * - 头部按钮阻止 Enter 冒泡：Tab 聚焦清除/关闭后按 Enter 只触发按钮本身。
 * - 选择后先记入 pendingRef，等弹层关闭（onCloseAutoFocus）再跳转，
 *   避免焦点被弹层焦点陷阱抓回；未跳转时把焦点归还触发点。
 *
 * @param {Object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {(entry: { section: string, target: string }) => void} props.onSelect 跳转（弹层关闭后触发）
 * @param {import('react').RefObject<HTMLElement | null>} props.openerRef 触发点，未跳转时归还焦点
 */
export default function DocSearch({ open, onOpenChange, onSelect, openerRef }) {
  const reducedMotion = usePrefersReducedMotion();
  const inputRef = useRef(null);
  const pendingRef = useRef(null);
  const [query, setQuery] = useState('');
  const [selectedValue, setSelectedValue] = useState(null);

  const items = useMemo(
    () =>
      buildDocSearchGroups({
        sections: DOC_SECTIONS,
        targets: DOC_SEARCH_TARGETS,
        cases: CASE_SHOWCASE_LIST,
      }).flatMap((group) => group.items),
    []
  );

  const trimmed = query.trim();
  const searching = trimmed.length > 0;

  const visibleGroups = useMemo(() => {
    if (!searching) return buildDocSearchQuickAccess(items);
    const matched = filterDocSearchItems(items, trimmed);
    return matched.length ? [{ heading: '搜索结果', items: matched }] : [];
  }, [items, searching, trimmed]);

  const hasResults = visibleGroups.length > 0;

  /**
   * body 真正挂载时才绑定：挂载、切换选中项、React 回写都用同一份“真实选中态”
   * 回填输入框 aria-activedescendant（值相同不写回，无结果则移除）。
   *
   * @param {HTMLDivElement | null} node
   * @returns {(() => void) | undefined} React 19 ref 清理函数
   */
  const attachBody = useCallback((node) => {
    if (!node) return undefined;

    const sync = () => {
      const selected = node.querySelector('[role="option"][aria-selected="true"]');
      // cmdk 把条目 id 写在 data-value 上，胶囊按它定位，不复制一份并行选中逻辑。
      const nextValue = selected?.getAttribute('data-value') ?? null;
      setSelectedValue((prev) => (prev === nextValue ? prev : nextValue));

      const input = inputRef.current;
      if (!input) return;
      const nextId = selected?.id ?? '';
      if ((input.getAttribute('aria-activedescendant') ?? '') === nextId) return;
      if (nextId) input.setAttribute('aria-activedescendant', nextId);
      else input.removeAttribute('aria-activedescendant');
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(node, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-selected'],
    });
    if (inputRef.current) {
      observer.observe(inputRef.current, {
        attributes: true,
        attributeFilter: ['aria-activedescendant'],
      });
    }
    return () => observer.disconnect();
  }, []);

  const handleSelect = (entry) => {
    pendingRef.current = entry;
    onOpenChange(false);
  };

  const clearQuery = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const renderRow = (item) => {
    const Icon = SECTION_ICONS.get(item.section);
    const hint = getRowHint(item, searching, trimmed);
    return (
      <CommandItem
        key={item.id}
        value={item.id}
        onSelect={() => handleSelect(item)}
        className="ds-docsearch-row"
      >
        {/* 只给当前选中行一枚共享胶囊：Motion 外层只负责位移，渐变与透明度全在里层，
            避免 Motion 的 layout 交叉淡入把内联 opacity 写到渐变元素上 */}
        {selectedValue === item.id ? (
          <motion.span
            aria-hidden="true"
            layoutId="ds-docsearch-pill"
            transition={reducedMotion ? { duration: 0 } : PILL_TRANSITION}
            className="ds-docsearch-pill"
          >
            <span className="ds-docsearch-pill-fill" />
          </motion.span>
        ) : null}
        <span className="ds-docsearch-icon" aria-hidden="true">
          {Icon ? <Icon className="size-[var(--ds-space-4)]" /> : null}
        </span>
        <span className="ds-docsearch-text">
          <span className="ds-docsearch-label">{item.label}</span>
          {hint.text ? (
            <span
              className={
                hint.kind === 'english' ? 'ds-docsearch-hint' : 'ds-docsearch-hint hidden sm:inline'
              }
            >
              {hint.text}
            </span>
          ) : null}
        </span>
        <CornerDownLeft aria-hidden="true" className="ds-docsearch-open size-[var(--ds-space-4)]" />
      </CommandItem>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="ds-docsearch-panel translate-y-0"
        data-searching={searching ? 'true' : undefined}
        showCloseButton={false}
        aria-describedby={undefined}
        style={{ maxWidth: 'min(92vw, calc(var(--ds-layout-max-width) * 0.45))' }}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
          inputRef.current?.select();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          setQuery('');
          const pending = pendingRef.current;
          pendingRef.current = null;
          if (pending) onSelect(pending);
          else openerRef.current?.focus?.();
        }}
      >
        <DialogTitle className="sr-only">搜索文档</DialogTitle>

        <Command label="搜索文档" shouldFilter={false} className="ds-docsearch">
          <div className="ds-docsearch-head">
            <CommandInput
              ref={inputRef}
              value={query}
              onValueChange={setQuery}
              placeholder="搜索组件、规范与案例"
            />
            {query ? (
              <button
                type="button"
                className="ds-docsearch-clear"
                aria-label="清除搜索"
                onClick={clearQuery}
                onKeyDown={stopEnterBubbling}
              >
                <X aria-hidden="true" className="size-[var(--ds-space-3)]" />
              </button>
            ) : null}
            <button
              type="button"
              className="ds-docsearch-esc"
              aria-label="关闭搜索"
              onClick={() => onOpenChange(false)}
              onKeyDown={stopEnterBubbling}
            >
              <span aria-hidden="true">Esc</span>
            </button>
          </div>

          <div className="ds-docsearch-body" ref={attachBody}>
            <CommandList
              label="搜索结果"
              className={hasResults ? 'ds-docsearch-list' : 'ds-docsearch-list ds-docsearch-list-empty'}
            >
              {visibleGroups.map((group) => (
                <CommandGroup key={group.heading} heading={group.heading}>
                  {group.items.map(renderRow)}
                </CommandGroup>
              ))}
            </CommandList>

            {hasResults ? null : (
              <div className="ds-docsearch-empty">
                <p className="line-clamp-2" role="status">
                  没有匹配“{trimmed}”的组件、规范或案例
                </p>
                <button
                  type="button"
                  className="ds-docsearch-reset"
                  onClick={clearQuery}
                  onKeyDown={stopEnterBubbling}
                >
                  清除搜索，返回精选
                </button>
              </div>
            )}
          </div>

          <div className="ds-docsearch-foot">
            <span className="ds-docsearch-brand">
              <span className="ds-docsearch-brand-mark" aria-hidden="true">
                TU
              </span>
              TimYu&apos;ui
            </span>
            <span className="ds-docsearch-hints">
              <span className="hidden items-center gap-[var(--ds-space-1)] sm:inline-flex">
                <kbd className="ds-docsearch-kbd">↑</kbd>
                <kbd className="ds-docsearch-kbd">↓</kbd>
                <span>选择</span>
              </span>
              <kbd className="ds-docsearch-kbd">Enter</kbd>
              <span>打开</span>
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
