import { useMemo, useRef } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/design-system/primitives';
import { DOC_SEARCH_TARGETS } from '@/design-system/fixtures/docsSearch.fixtures.js';
import { CASE_SHOWCASE_LIST } from '@/design-system/fixtures/template.fixtures.js';
import { DOC_SECTIONS } from './docSections.js';

/**
 * 文档站统一搜索弹层：单 Dialog 内使用 cmdk 原生匹配，Ctrl/Cmd+K 由 UiPlayground 唯一注册。
 *
 * - Command 的 label 提供输入框可访问名称；列表用 label 暴露为检索结果列表框。
 * - 首项由 cmdk 自动选中，输入过滤后一次 Enter 即命中唯一结果。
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
  const inputRef = useRef(null);
  const pendingRef = useRef(null);

  const groups = useMemo(() => {
    const sectionItems = DOC_SECTIONS.map((section) => ({
      id: `section-${section.id}`,
      section: section.id,
      target: '',
      label: `${section.index} ${section.label}`,
      meta: `#${section.id}`,
      keywords: [section.label, `#${section.id}`],
    }));

    // 参考案例直接读取 CASE_SHOWCASE_LIST，新增案例无需再改搜索索引。
    const caseItems = CASE_SHOWCASE_LIST.map((item) => ({
      id: `case-${item.id}`,
      section: 'templates',
      target: '',
      label: item.title,
      meta: [item.id, item.status, '参考案例'].filter(Boolean).join(' · '),
      // 补中英文案例名：标题为中文，英文 Dashboard 等需显式进入匹配文本
      keywords: [
        'Dashboard',
        'dashboard',
        '仪表盘',
        '参考案例',
        'cases',
        item.summary,
        item.directory,
        item.runHint,
        ...(item.tags ?? []),
      ].filter(Boolean),
    }));

    const demoGroups = DOC_SECTIONS.map((section) => {
      const targets = DOC_SEARCH_TARGETS.filter((entry) => entry.section === section.id).map(
        (entry) => ({
          id: `${entry.section}/${entry.target}`,
          section: entry.section,
          target: entry.target,
          label: entry.label,
          meta: entry.meta,
          keywords: entry.keywords ?? [],
        })
      );
      return {
        heading: `${section.index} ${section.label}`,
        items: section.id === 'templates' ? [...targets, ...caseItems] : targets,
      };
    }).filter((group) => group.items.length > 0);

    return [{ heading: '板块', items: sectionItems }, ...demoGroups];
  }, []);

  const handleSelect = (entry) => {
    pendingRef.current = entry;
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        style={{ maxWidth: 'min(92vw, calc(var(--ds-layout-max-width) / 2))' }}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
          inputRef.current?.select();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const pending = pendingRef.current;
          pendingRef.current = null;
          if (pending) onSelect(pending);
          else openerRef.current?.focus?.();
        }}
      >
        <DialogTitle className="sr-only">搜索文档</DialogTitle>

        <Command label="搜索文档">
          <CommandInput ref={inputRef} placeholder="搜索板块、组件或案例..." />
          <CommandList
            label="搜索结果"
            className="max-h-[50vh] overflow-y-auto"
          >
            <CommandEmpty>没有匹配的板块或组件</CommandEmpty>
            {groups.map((group) => (
              <CommandGroup key={group.heading} heading={group.heading}>
                {group.items.map((item) => (
                  <CommandItem
                    key={item.id}
                    keywords={item.keywords}
                    onSelect={() => handleSelect(item)}
                    className="flex items-center gap-[var(--ds-space-2)]"
                  >
                    <span className="min-w-0 flex-1 break-words">{item.label}</span>
                    <span
                      className="hidden shrink-0 whitespace-nowrap text-[length:var(--ds-font-xs)] sm:inline"
                      style={{ color: 'var(--ds-text-muted)' }}
                    >
                      {item.meta}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>

        <p className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
          输入中文或英文别名过滤 · ↑↓ 选择 · Enter 跳转 · Esc 关闭
        </p>
      </DialogContent>
    </Dialog>
  );
}
