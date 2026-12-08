import { Fragment } from 'react';
import { MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

/**
 * Reusable Card Header Pattern with title, subtitle, optional badge, and action dropdown.
 *
 * @param {Object} props
 * @param {string} props.title
 * @param {string} [props.subtitle]
 * @param {string} [props.badge]
 * @param {string} [props.menuLabel='卡片操作']
 * @param {Array<{ id: string, label: string, onSelect?: () => void, separatorBefore?: boolean }>} [props.actions]
 * @param {import('react').ReactNode} [props.rightSlot]
 * @param {string} [props.className]
 */
export default function SectionCardHeading({
  title,
  subtitle,
  badge,
  menuLabel = '卡片操作',
  actions = [],
  rightSlot,
  className = '',
}) {
  return (
    <div className={`flex items-start justify-between gap-2 ${className}`}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            className="text-base font-semibold leading-[1.35]"
            style={{ color: 'var(--ds-text-primary)' }}
          >
            {title}
          </h3>
          {badge ? (
            <span
              className="inline-flex items-center rounded-full px-2 py-[2px] text-[11px]"
              style={{
                backgroundColor: 'var(--ds-surface-pill)',
                color: 'var(--ds-text-subtle)',
              }}
            >
              {badge}
            </span>
          ) : null}
        </div>
        {subtitle ? (
          <p
            className="mt-1 text-xs leading-[1.45]"
            style={{ color: 'var(--ds-text-muted)' }}
          >
            {subtitle}
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {rightSlot}
        {actions.length > 0 ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`${title} 菜单`}
                className="inline-flex size-6 items-center justify-center rounded-[var(--ds-radius-item)] transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
                style={{ color: 'var(--ds-text-subtle)' }}
              >
                <MoreVertical className="size-4" strokeWidth={1.7} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuLabel>{menuLabel}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {actions.map((action) => (
                <Fragment key={action.id}>
                  {action.separatorBefore ? <DropdownMenuSeparator /> : null}
                  <DropdownMenuItem onClick={action.onSelect}>
                    {action.label}
                  </DropdownMenuItem>
                </Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </div>
  );
}
