import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';

/**
 * Reusable Command Combobox Pattern (in-place input + anchored result popover).
 *
 * 触发框是真实输入框：点击即出现光标，聚焦或输入时在下方锚定展开分组结果；
 * 支持方向键 / Enter / Esc 导航，选择后回调并清空收起；可选 Ctrl/Cmd+K 聚焦。
 *
 * @param {Object} props
 * @param {Array<{ heading: string, items: Array<{ id: string, label: string, meta?: string }> }>} props.groups
 * @param {string} [props.placeholder='输入关键词搜索...']
 * @param {string} [props.emptyText='未找到匹配结果']
 * @param {string} [props.shortcutHint='Ctrl K'] 右侧键帽提示，传空字符串隐藏
 * @param {boolean} [props.enableShortcut=false] 绑定 Ctrl/Cmd+K 聚焦输入框
 * @param {(item: { id: string, label: string, meta?: string }) => void} [props.onSelect]
 * @param {React.Ref<HTMLInputElement>} [props.inputRef] 供外部聚焦输入框
 * @param {string} [props.ariaLabel='全局搜索']
 * @param {string} [props.className='']
 */
export default function CommandCombobox({
  groups = [],
  placeholder = '输入关键词搜索...',
  emptyText = '未找到匹配结果',
  shortcutHint = 'Ctrl K',
  enableShortcut = false,
  onSelect,
  inputRef,
  ariaLabel = '全局搜索',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [focused, setFocused] = useState(false);

  const wrapperRef = useRef(null);
  const internalInputRef = useRef(null);
  const listRef = useRef(null);

  const baseId = useId();
  const inputId = `${baseId}-input`;
  const listId = `${baseId}-listbox`;

  const setInputRef = (node) => {
    internalInputRef.current = node;
    if (typeof inputRef === 'function') inputRef(node);
    else if (inputRef) inputRef.current = node;
  };

  const filteredGroups = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return groups;
    return groups
      .map((group) => ({
        heading: group.heading,
        items: group.items.filter((item) =>
          `${item.label} ${item.meta ?? ''}`.toLowerCase().includes(keyword),
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [groups, query]);

  const { indexedGroups, flatItems } = useMemo(() => {
    let index = 0;
    const flat = [];
    const indexed = filteredGroups.map((group) => ({
      heading: group.heading,
      items: group.items.map((item) => {
        flat.push(item);
        return { item, index: index++ };
      }),
    }));
    return { indexedGroups: indexed, flatItems: flat };
  }, [filteredGroups]);

  const openPanel = () => {
    setActiveIndex(-1);
    setOpen(true);
  };

  const closePanel = () => {
    setOpen(false);
    setActiveIndex(-1);
    setQuery('');
  };

  const selectItem = (item) => {
    closePanel();
    internalInputRef.current?.blur();
    onSelect?.(item);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        openPanel();
        setActiveIndex(0);
        return;
      }
      setActiveIndex((index) =>
        flatItems.length ? Math.min(index + 1, flatItems.length - 1) : -1,
      );
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openPanel();
        setActiveIndex(flatItems.length - 1);
        return;
      }
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }

    if (event.key === 'Enter' && open && activeIndex >= 0) {
      const item = flatItems[activeIndex];
      if (item) {
        event.preventDefault();
        selectItem(item);
      }
      return;
    }

    if (event.key === 'Escape' && open) {
      event.preventDefault();
      closePanel();
    }
  };

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  useEffect(() => {
    if (!enableShortcut) return undefined;
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        internalInputRef.current?.focus();
        internalInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableShortcut]);

  const isActive = open || focused;

  return (
    <div className={className} style={{ fontFamily: 'var(--ds-font-sans)' }}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <div ref={wrapperRef} className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 size-4 shrink-0"
              style={{ color: 'var(--ds-icon-muted)' }}
              strokeWidth={1.7}
            />
            <input
              id={inputId}
              ref={setInputRef}
              type="text"
              role="combobox"
              autoComplete="off"
              spellCheck={false}
              aria-label={ariaLabel}
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={
                open && activeIndex >= 0 ? `${baseId}-option-${activeIndex}` : undefined
              }
              value={query}
              placeholder={placeholder}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(-1);
                if (!open) setOpen(true);
              }}
              onFocus={() => {
                setFocused(true);
                openPanel();
              }}
              onBlur={() => {
                setFocused(false);
                closePanel();
              }}
              onKeyDown={handleKeyDown}
              className="h-[36px] w-full rounded-[var(--ds-radius-control)] bg-[color:var(--ds-surface-pill)] pl-9 pr-16 text-[14px] text-[color:var(--ds-text-primary)] outline-none transition-colors placeholder:text-[color:var(--ds-text-placeholder)] motion-reduce:transition-none"
              style={{
                backgroundColor: isActive ? 'var(--ds-surface-card)' : undefined,
                outline: isActive ? '2px solid var(--ds-border-focus)' : undefined,
                outlineOffset: isActive ? '-2px' : undefined,
                caretColor: 'var(--ds-text-primary)',
              }}
            />
            {shortcutHint ? (
              <kbd
                className="pointer-events-none absolute right-3 rounded border px-1.5 py-0.5 text-[10px] font-medium"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-soft)',
                  color: 'var(--ds-text-subtle)',
                }}
              >
                {shortcutHint}
              </kbd>
            ) : null}
          </div>
        </PopoverAnchor>

        <PopoverContent
          align="start"
          sideOffset={8}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => {
            if (wrapperRef.current?.contains(event.target)) event.preventDefault();
          }}
          onFocusOutside={(event) => {
            if (wrapperRef.current?.contains(event.target)) event.preventDefault();
          }}
          className="flex flex-col overflow-hidden p-0"
          style={{
            width: 'var(--radix-popover-trigger-width)',
            maxHeight: 'min(320px, var(--radix-popover-content-available-height))',
            padding: 'var(--ds-space-2)',
            border: 'none',
            borderRadius: 'var(--ds-radius-popover)',
            backgroundColor: 'var(--ds-surface-card)',
            boxShadow: 'var(--ds-shadow-popover)',
            fontFamily: 'var(--ds-font-sans)',
          }}
        >
          <div id={listId} role="listbox" ref={listRef} className="flex min-h-0 flex-col gap-1.5 overflow-y-auto">
            {flatItems.length === 0 ? (
              <div className="px-3 py-3 text-[14px]" style={{ color: 'var(--ds-text-muted)' }}>
                {emptyText}
              </div>
            ) : (
              indexedGroups.map((group) => (
                <div key={group.heading} className="flex flex-col gap-1.5">
                  <div
                    className="px-3 pt-1 text-[11px] font-medium"
                    style={{ color: 'var(--ds-text-muted)' }}
                  >
                    {group.heading}
                  </div>
                  {group.items.map(({ item, index }) => (
                    <div
                      key={item.id}
                      id={`${baseId}-option-${index}`}
                      data-index={index}
                      role="option"
                      aria-selected={index === activeIndex}
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => selectItem(item)}
                      className="flex h-[36px] shrink-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--ds-radius-pill)] px-3 text-[14px] transition-colors motion-reduce:transition-none"
                      style={{
                        backgroundColor:
                          index === activeIndex ? 'var(--ds-surface-option-active)' : 'transparent',
                        color: 'var(--ds-text-primary)',
                      }}
                    >
                      <span className="truncate">{item.label}</span>
                      {item.meta ? (
                        <span className="shrink-0 text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                          {item.meta}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
