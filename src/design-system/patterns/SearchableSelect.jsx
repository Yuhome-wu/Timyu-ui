import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';

/**
 * Reusable Searchable Select (Combobox) Pattern.
 *
 * 触发框为 50px 输入框 + 内嵌 chevron；浮层宽度与触发框对齐、空间不足时自动向上翻转。
 * 过滤与键盘导航在组件内完成，展开期间焦点始终留在输入框内。
 *
 * @param {Object} props
 * @param {Array<{ value: string, label: string }>} props.options
 * @param {string} [props.value] 受控选中值
 * @param {string} [props.defaultValue=''] 非受控初始值
 * @param {(value: string, option: { value: string, label: string }) => void} [props.onValueChange]
 * @param {string} [props.label] 触发框上方的字段标签
 * @param {string} [props.placeholder='搜索或选择...']
 * @param {string} [props.emptyText='无匹配结果']
 * @param {string} [props.toggleLabel='展开选项']
 * @param {boolean} [props.disabled=false]
 * @param {string} [props.className='']
 */
export default function SearchableSelect({
  options = [],
  value,
  defaultValue = '',
  onValueChange,
  label,
  placeholder = '搜索或选择...',
  emptyText = '无匹配结果',
  toggleLabel = '展开选项',
  disabled = false,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [focused, setFocused] = useState(false);
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);

  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const baseId = useId();
  const inputId = `${baseId}-input`;
  const listId = `${baseId}-listbox`;

  const selectedValue = value !== undefined ? value : uncontrolledValue;
  const selectedOption = options.find((option) => option.value === selectedValue);

  const filteredOptions = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return options;
    return options.filter((option) => option.label.toLowerCase().includes(keyword));
  }, [options, query]);

  const openPanel = () => {
    setQuery('');
    setActiveIndex(-1);
    setOpen(true);
  };

  const closePanel = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const selectOption = (option) => {
    if (value === undefined) setUncontrolledValue(option.value);
    onValueChange?.(option.value, option);
    setQuery('');
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        openPanel();
        setActiveIndex(0);
        return;
      }
      setActiveIndex((index) => Math.min(index + 1, filteredOptions.length - 1));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openPanel();
        setActiveIndex(filteredOptions.length - 1);
        return;
      }
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }

    if (event.key === 'Enter' && open && activeIndex >= 0) {
      const option = filteredOptions[activeIndex];
      if (option) {
        event.preventDefault();
        selectOption(option);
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
    listRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const isActive = open || focused;

  return (
    <div className={className} style={{ fontFamily: 'var(--ds-font-sans)' }}>
      {label ? (
        <label
          htmlFor={inputId}
          className="mb-2 block text-[16px] font-medium"
          style={{ color: 'var(--ds-text-primary)' }}
        >
          {label}
        </label>
      ) : null}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <div ref={wrapperRef} className="relative flex items-center">
            <input
              id={inputId}
              ref={inputRef}
              type="text"
              role="combobox"
              autoComplete="off"
              spellCheck={false}
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={
                open && activeIndex >= 0 ? `${baseId}-option-${activeIndex}` : undefined
              }
              disabled={disabled}
              value={open ? query : (selectedOption?.label ?? '')}
              placeholder={placeholder}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(-1);
                if (!open) setOpen(true);
              }}
              onFocus={(event) => {
                setFocused(true);
                event.target.select();
              }}
              onBlur={() => {
                setFocused(false);
                closePanel();
              }}
              onClick={() => {
                if (!open) openPanel();
              }}
              onKeyDown={handleKeyDown}
              className="h-[36px] w-full rounded-[var(--ds-radius-card)] border border-[color:var(--ds-border-default)] bg-[color:var(--ds-surface-card)] pl-4 pr-10 text-[16px] text-[color:var(--ds-text-primary)] outline-none transition-colors placeholder:text-[color:var(--ds-text-placeholder)] hover:border-[color:var(--ds-border-hover)] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
              style={{
                borderColor: isActive ? 'var(--ds-border-focus)' : undefined,
                outline: isActive ? '2px solid var(--ds-border-focus)' : undefined,
                outlineOffset: isActive ? '-2px' : undefined,
                caretColor: 'var(--ds-text-primary)',
              }}
            />
            <button
              type="button"
              tabIndex={-1}
              aria-label={toggleLabel}
              disabled={disabled}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (open) closePanel();
                else openPanel();
                inputRef.current?.focus();
              }}
              className="absolute right-4 flex size-4 items-center justify-center"
              style={{ color: 'var(--ds-icon-muted)' }}
            >
              <ChevronDown
                className={`size-4 transition-transform motion-reduce:transition-none ${
                  open ? 'rotate-180' : ''
                }`}
                strokeWidth={1.7}
              />
            </button>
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
            {filteredOptions.length === 0 ? (
              <div
                className="px-3 py-3 text-[16px]"
                style={{ color: 'var(--ds-text-muted)' }}
              >
                {emptyText}
              </div>
            ) : (
              filteredOptions.map((option, index) => (
                <div
                  key={option.value}
                  id={`${baseId}-option-${index}`}
                  role="option"
                  aria-selected={option.value === selectedValue}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectOption(option)}
                  className="flex h-[36px] shrink-0 cursor-pointer items-center rounded-[var(--ds-radius-pill)] px-3 text-[16px] transition-colors motion-reduce:transition-none"
                  style={{
                    backgroundColor:
                      index === activeIndex ? 'var(--ds-surface-option-active)' : 'transparent',
                    color: 'var(--ds-text-primary)',
                  }}
                >
                  {option.label}
                </div>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
