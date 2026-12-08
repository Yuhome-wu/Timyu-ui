import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { AnimatedList } from '@/components/ui/animated-list';

/**
 * Reusable Notification Popover Pattern.
 * Keeps read items crisp (no global washed-out opacity) and provides toggleable
 * "mark all read / restore unread" interaction.
 *
 * @param {Object} props
 * @param {Array<{ id: string | number, title: string, description: string, time: string, color?: string }>} props.items
 * @param {string} [props.heading='通知中心']
 * @param {string} [props.triggerLabel='打开通知面板']
 * @param {boolean} [props.useAnimatedList=true]
 * @param {(item: any) => void} [props.onItemSelect]
 * @param {(action: 'read-all' | 'unread-all') => void} [props.onToggleAll]
 */
export default function NotificationPopover({
  items = [],
  heading = '通知中心',
  triggerLabel = '打开通知面板',
  useAnimatedList = true,
  onItemSelect,
  onToggleAll,
}) {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState([]);

  const unreadCount = items.filter((item) => !readIds.includes(item.id)).length;

  const markRead = (item) => {
    setReadIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    onItemSelect?.(item);
  };

  const handleToggleAll = () => {
    if (unreadCount > 0) {
      setReadIds(items.map((item) => item.id));
      onToggleAll?.('read-all');
    } else {
      setReadIds([]);
      onToggleAll?.('unread-all');
    }
  };

  const renderRows = () =>
    items.map((item) => {
      const isRead = readIds.includes(item.id);
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => markRead(item)}
          className="flex w-full items-start gap-2.5 rounded-[var(--ds-radius-control)] border p-2.5 text-left text-xs transition-colors hover:bg-[var(--ds-surface-row-hover)] cursor-pointer"
          style={{
            borderColor: 'var(--ds-border-default)',
            backgroundColor: 'var(--ds-surface-card)',
          }}
        >
          <span
            className="mt-1 size-2 shrink-0 rounded-full"
            style={{
              backgroundColor: item.color || 'var(--ds-accent-teal)',
              opacity: isRead ? 0.35 : 1,
            }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p
                className={`truncate ${isRead ? 'font-normal' : 'font-semibold'}`}
                style={{
                  color: isRead ? 'var(--ds-text-muted)' : 'var(--ds-text-primary)',
                }}
              >
                {item.title}
              </p>
              <span
                className="shrink-0 text-[11px]"
                style={{ color: 'var(--ds-text-muted)' }}
              >
                {item.time}
              </span>
            </div>
            <p className="mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
              {item.description}
            </p>
          </div>
        </button>
      );
    });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={triggerLabel}
          className="relative inline-flex size-8 items-center justify-center rounded-[var(--ds-radius-control)] border transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
          style={{
            borderColor: 'var(--ds-border-default)',
            backgroundColor: 'var(--ds-surface-card)',
            color: 'var(--ds-text-primary)',
          }}
        >
          <Bell className="size-4" strokeWidth={1.7} />
          {unreadCount > 0 ? (
            <span
              className="absolute top-1.5 right-1.5 size-[7px] rounded-full border"
              style={{
                backgroundColor: 'var(--ds-status-danger)',
                borderColor: 'var(--ds-surface-card)',
              }}
            />
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="text-sm font-semibold"
              style={{ color: 'var(--ds-text-primary)' }}
            >
              {heading}
            </span>
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--ds-surface-pill)',
                color: 'var(--ds-text-muted)',
              }}
            >
              {unreadCount > 0 ? `${unreadCount} 条未读` : '已全部阅读'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleToggleAll}
            className="text-xs transition-colors hover:underline cursor-pointer"
            style={{ color: 'var(--ds-text-muted)' }}
          >
            {unreadCount > 0 ? '全部已读' : '标为未读'}
          </button>
        </div>

        <div className="max-h-64 overflow-hidden">
          {open ? (
            useAnimatedList ? (
              <AnimatedList delay={320} className="gap-2">
                {renderRows()}
              </AnimatedList>
            ) : (
              <div className="flex flex-col gap-2">{renderRows()}</div>
            )
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
