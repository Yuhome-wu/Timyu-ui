import { useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from 'motion/react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

/**
 * Reusable Floating Sidebar Pattern with anchored 46px rail curtain expand/collapse
 * (0px X/Y icon shift, single-row fixed-height header/footer, smooth cubic-bezier(0.2, 0, 0, 1) glide),
 * magnetic gliding hover pill, lifted active tile, hover panel elevation, and pointer ambient glow.
 *
 * @param {Object} props
 * @param {Array<{ label: string, items: Array<{ id: string, label: string, badge?: string, icon?: import('react').ComponentType<any> }> }>} props.groups
 * @param {string} props.activeId
 * @param {(id: string) => void} props.onSelect
 * @param {boolean} [props.collapsed] 受控折叠状态
 * @param {boolean} [props.defaultCollapsed=false] 非受控默认折叠状态
 * @param {(next: boolean) => void} [props.onCollapsedChange]
 * @param {boolean} [props.collapsible=true] 是否显示折叠切换按钮
 * @param {import('react').ReactNode | ((ctx: { collapsed: boolean, toggleCollapsed: () => void }) => import('react').ReactNode)} [props.header]
 * @param {import('react').ReactNode | ((ctx: { collapsed: boolean, toggleCollapsed: () => void }) => import('react').ReactNode)} [props.footer]
 * @param {'fixed' | 'embedded'} [props.mode='fixed'] fixed 用于全屏应用壳；embedded 用于卡片/分栏内嵌展示
 * @param {string} [props.layoutScope='floating-sidebar'] 唯一命名空间，避免同屏多实例 layoutId 冲突
 * @param {string} [props.ariaLabel='主导航']
 * @param {string} [props.className='']
 */
export default function FloatingSidebar({
  groups = [],
  activeId,
  onSelect,
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsible = true,
  header,
  footer,
  mode = 'fixed',
  layoutScope = 'floating-sidebar',
  ariaLabel = '主导航',
  className = '',
}) {
  const reducedMotion = useReducedMotion() === true;
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(defaultCollapsed);
  const [hoveredId, setHoveredId] = useState(null);

  const isControlled = typeof controlledCollapsed === 'boolean';
  const collapsed = isControlled ? controlledCollapsed : uncontrolledCollapsed;

  const toggleCollapsed = () => {
    const next = !collapsed;
    setHoveredId(null);
    if (!isControlled) setUncontrolledCollapsed(next);
    onCollapsedChange?.(next);
  };

  const pointerX = useMotionValue(-260);
  const pointerY = useMotionValue(-260);
  const ambientGlow = useMotionTemplate`radial-gradient(280px circle at ${pointerX}px ${pointerY}px, rgba(44, 165, 157, 0.16), transparent 68%)`;

  const slotCtx = { collapsed, toggleCollapsed };
  const resolvedHeader = typeof header === 'function' ? header(slotCtx) : header;
  const resolvedFooter = typeof footer === 'function' ? footer(slotCtx) : footer;

  const positionClass =
    mode === 'fixed'
      ? 'fixed top-5 bottom-5 left-5'
      : 'relative h-full';

  // Fast fade-out before curtain closes; subtle delayed fade-in as curtain opens
  const labelStyle = {
    opacity: collapsed ? 0 : 1,
    transition: reducedMotion
      ? 'none'
      : collapsed
        ? 'opacity 90ms ease-out'
        : 'opacity 160ms ease-out 70ms',
  };

  const dividerStyle = {
    opacity: collapsed ? 1 : 0,
    transition: reducedMotion
      ? 'none'
      : collapsed
        ? 'opacity 140ms ease-out 80ms'
        : 'opacity 80ms ease-out',
  };

  return (
    <motion.aside
      initial={false}
      whileHover={reducedMotion ? undefined : { y: -5, scale: 1.006 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      onPointerMove={(e) => {
        if (reducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerX.set(e.clientX - rect.left);
        pointerY.set(e.clientY - rect.top);
      }}
      onPointerLeave={() => {
        pointerX.set(-260);
        pointerY.set(-260);
        setHoveredId(null);
      }}
      className={`group/sidebar flex flex-col overflow-hidden rounded-[22px] border border-[var(--ds-border-default)] backdrop-blur-xl transition-[width,border-color,box-shadow] duration-[240ms] ease-[cubic-bezier(0.2,0,0,1)] hover:border-[#2ca59d]/55 shadow-[0_14px_38px_-14px_rgba(24,24,27,0.10),0_2px_10px_-2px_rgba(24,24,27,0.04)] hover:shadow-[0_28px_60px_-14px_rgba(24,24,27,0.20),0_8px_22px_-4px_rgba(44,165,157,0.14)] dark:shadow-[0_18px_44px_-12px_rgba(0,0,0,0.55),0_2px_12px_-2px_rgba(0,0,0,0.32)] dark:hover:shadow-[0_32px_68px_-12px_rgba(0,0,0,0.82),0_8px_24px_-4px_rgba(44,165,157,0.22)] ${positionClass} ${
        collapsed ? 'w-[72px]' : 'w-[254px]'
      } ${className}`}
      style={{
        zIndex: mode === 'fixed' ? 'var(--ds-z-sticky)' : undefined,
        backgroundColor: 'color-mix(in srgb, var(--ds-surface-soft) 92%, transparent)',
        fontFamily: 'var(--ds-font-sans)',
      }}
    >
      {/* Pointer-Tracking Ambient Glow */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/sidebar:opacity-100"
        style={{ background: ambientGlow }}
      />

      {/* Single-Row Fixed-Height Header (0px vertical shift) */}
      {resolvedHeader || collapsible ? (
        <div
          className="relative z-10 flex h-[60px] shrink-0 items-center overflow-hidden border-b px-3"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <div className="flex min-w-0 flex-1 items-center">{resolvedHeader}</div>
          {collapsible ? (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-expanded={!collapsed}
              aria-label={collapsed ? '展开侧边栏' : '收起侧边栏'}
              title={collapsed ? '展开侧边栏' : '收起侧边栏'}
              tabIndex={collapsed ? -1 : 0}
              className={`inline-flex size-7 shrink-0 items-center justify-center rounded-[var(--ds-radius-item)] transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer ${
                collapsed ? 'pointer-events-none' : ''
              }`}
              style={{ color: 'var(--ds-text-muted)', ...labelStyle }}
            >
              {collapsed ? (
                <PanelLeftOpen className="size-4" strokeWidth={1.7} />
              ) : (
                <PanelLeftClose className="size-4" strokeWidth={1.7} />
              )}
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Scrollable Navigation Groups (Anchored 46px Left Rail = 0px Icon Shift) */}
      <div
        className={`relative z-10 flex-1 overflow-y-auto px-3 py-4 ${
          collapsed ? 'ds-sidebar-scroll-capsule' : 'ds-sidebar-scroll'
        }`}
      >
        <nav
          aria-label={ariaLabel}
          className="space-y-4"
          onPointerLeave={() => setHoveredId(null)}
        >
          {groups.map((group) => (
            <div key={group.label}>
              {/* Fixed-Height Group Header <-> Centered Hairline Slot (0px vertical jump) */}
              <div className="relative mb-1.5 flex h-5 items-center overflow-hidden">
                <p
                  aria-hidden={collapsed}
                  className="truncate whitespace-nowrap pl-[15px] text-[11px] font-medium tracking-wide"
                  style={{ color: 'var(--ds-text-muted)', ...labelStyle }}
                >
                  {group.label}
                </p>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-[13px] h-px w-5 -translate-y-1/2"
                  style={{ backgroundColor: 'var(--ds-border-default)', ...dividerStyle }}
                />
              </div>

              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === activeId;
                  const isHovered = item.id === hoveredId;

                  const itemNode = (
                    <motion.button
                      type="button"
                      onPointerEnter={() => setHoveredId(item.id)}
                      onPointerLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                      onFocus={() => setHoveredId(item.id)}
                      onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                      onClick={() => onSelect?.(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      aria-label={collapsed ? item.label : undefined}
                      whileHover={reducedMotion ? undefined : { x: collapsed ? 0 : 4, y: -1.5 }}
                      whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                      className="group relative flex h-9 w-full items-center overflow-hidden rounded-[11px] text-left text-xs transition-colors cursor-pointer"
                      style={{
                        color: isActive
                          ? 'var(--ds-text-primary)'
                          : isHovered
                            ? 'var(--ds-text-primary)'
                            : 'var(--ds-text-subtle)',
                        fontWeight: isActive || isHovered ? 600 : 500,
                      }}
                    >
                      {/* High-Visibility Magnetic Gliding Hover Pill */}
                      {isHovered && !isActive ? (
                        <motion.span
                          aria-hidden="true"
                          layoutId={`${layoutScope}-hover-pill`}
                          className="absolute inset-0 rounded-[11px] border border-[#2ca59d]/60 bg-[#2ca59d]/[0.22] shadow-[0_8px_22px_-6px_rgba(44,165,157,0.44)] dark:border-[#2ca59d]/70 dark:bg-[#2ca59d]/[0.30] dark:shadow-[0_10px_24px_-6px_rgba(44,165,157,0.52)]"
                          transition={{ type: 'spring', stiffness: 360, damping: 26, mass: 0.65 }}
                        >
                          <span
                            className="absolute top-1/2 left-1 h-3.5 w-[3px] -translate-y-1/2 rounded-full"
                            style={{
                              backgroundColor: 'var(--ds-accent-teal)',
                              opacity: collapsed ? 0 : 0.9,
                              transition: reducedMotion ? 'none' : 'opacity 100ms ease-out',
                            }}
                          />
                        </motion.span>
                      ) : null}

                      {/* Elevated Active Card + Teal Indicator */}
                      {isActive ? (
                        <motion.span
                          aria-hidden="true"
                          layoutId={`${layoutScope}-active-pill`}
                          initial={false}
                          className="absolute inset-0 rounded-[11px] border border-[#2ca59d]/50 shadow-[0_8px_20px_-6px_rgba(24,24,27,0.14),0_2px_6px_-2px_rgba(44,165,157,0.18)] dark:border-[#2ca59d]/55 dark:shadow-[0_10px_24px_-6px_rgba(0,0,0,0.65)]"
                          style={{
                            backgroundColor: 'var(--ds-surface-card)',
                          }}
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        >
                          <span
                            className="absolute top-1/2 left-1 h-4 w-[3px] -translate-y-1/2 rounded-full"
                            style={{
                              backgroundColor: 'var(--ds-accent-teal)',
                              opacity: collapsed ? 0 : 1,
                              transition: reducedMotion ? 'none' : 'opacity 100ms ease-out',
                            }}
                          />
                        </motion.span>
                      ) : null}

                      {/* Fixed 46px Left Rail Icon Box — 0px X & Y shift between 72px and 254px */}
                      <span className="relative z-10 flex w-[46px] shrink-0 items-center justify-center">
                        {Icon ? (
                          <Icon
                            aria-hidden="true"
                            className="size-4 shrink-0 transition-transform duration-200 group-hover:scale-115 group-hover:-rotate-3"
                            strokeWidth={1.7}
                            style={{
                              color:
                                isActive || isHovered
                                  ? 'var(--ds-accent-teal)'
                                  : 'var(--ds-text-muted)',
                            }}
                          />
                        ) : null}
                      </span>

                      {/* Curtain-Revealed Label + Badge */}
                      <span
                        aria-hidden={collapsed}
                        className="relative z-10 flex min-w-0 flex-1 items-center justify-between gap-2 overflow-hidden pr-3 whitespace-nowrap"
                        style={labelStyle}
                      >
                        <span className="truncate">{item.label}</span>
                        {item.badge ? (
                          <span
                            className="shrink-0 text-[10px] font-semibold transition-colors"
                            style={{
                              color:
                                isActive || isHovered
                                  ? 'var(--ds-accent-teal)'
                                  : 'var(--ds-text-muted)',
                              fontFamily: 'var(--ds-font-mono)',
                            }}
                          >
                            {item.badge}
                          </span>
                        ) : null}
                      </span>
                    </motion.button>
                  );

                  return (
                    <li key={item.id}>
                      <Tooltip open={collapsed && hoveredId === item.id}>
                        <TooltipTrigger asChild>
                          <span className="block">{itemNode}</span>
                        </TooltipTrigger>
                        <TooltipContent side="right" sideOffset={10}>
                          {item.label}
                        </TooltipContent>
                      </Tooltip>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Single-Row Fixed-Height Footer (0px vertical/horizontal shift) */}
      {resolvedFooter ? (
        <div
          className="relative z-10 flex h-[56px] shrink-0 items-center overflow-hidden border-t px-3"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          {resolvedFooter}
        </div>
      ) : null}
    </motion.aside>
  );
}
