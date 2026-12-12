import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PanelLeftClose } from 'lucide';
import MorphIcon from '@/components/MorphIcon';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

/** 选中底短促滑行：只表达「当前位置变了」，不做持续循环。 */
const ACTIVE_PILL_TRANSITION = { type: 'spring', stiffness: 420, damping: 34, mass: 0.4 };

function SidebarNavItem({
  item,
  isActive,
  collapsed,
  labelStyle,
  layoutScope,
  reducedMotion,
  onSelect,
}) {
  const Icon = item.icon;

  const itemNode = (
    <button
      type="button"
      onClick={() => onSelect?.(item.id)}
      aria-current={isActive ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={`group relative flex w-full items-center overflow-hidden rounded-[var(--ds-radius-inner)] text-left cursor-pointer ${FOCUS_RING_CLASS}`}
      style={{
        height: 'var(--ds-layout-sidebar-item-height)',
        color: isActive ? 'var(--ds-text-primary)' : 'var(--ds-text-subtle)',
        fontSize: 'var(--ds-font-sm)',
        fontWeight: isActive ? 600 : 500,
      }}
    >
      {/* 悬停：薄荷晴空渐变淡入，图标与文字都不位移 */}
      {isActive ? null : (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[var(--ds-duration-fast)] ease-out group-hover:opacity-[var(--ds-gradient-hover-opacity)]"
          style={{ backgroundImage: 'var(--ds-gradient-mint-sky)' }}
        />
      )}

      {/* 选中：共享布局渐变底 + 低对比描边 + 清晰选中标记 */}
      {isActive ? (
        <motion.span
          aria-hidden="true"
          layoutId={`${layoutScope}-active-pill`}
          transition={reducedMotion ? { duration: 0 } : ACTIVE_PILL_TRANSITION}
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[var(--ds-radius-inner)] border"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <span
            className="absolute inset-0"
            style={{
              backgroundImage: 'var(--ds-gradient-mint-sky)',
              opacity: 'var(--ds-gradient-active-opacity)',
            }}
          />
          <span
            className="absolute top-1/2 -translate-y-1/2 rounded-[var(--ds-radius-pill)]"
            style={{
              left: 'var(--ds-space-1)',
              width: 'var(--ds-space-1)',
              height: 'var(--ds-space-4)',
              backgroundImage: 'var(--ds-gradient-mint-sky)',
            }}
          />
        </motion.span>
      ) : null}

      {/* Fixed 46px left rail keeps icons at the same x in expanded and collapsed states */}
      <span
        className="relative flex shrink-0 items-center justify-center"
        style={{ width: 'var(--ds-layout-sidebar-rail)' }}
      >
        {Icon ? (
          <Icon
            aria-hidden="true"
            className="size-[var(--ds-space-4)] shrink-0"
            strokeWidth={1.7}
            style={{
              color: isActive ? 'var(--ds-text-primary)' : 'var(--ds-text-muted)',
            }}
          />
        ) : null}
      </span>

      <span
        aria-hidden={collapsed}
        className="relative flex min-w-0 flex-1 items-center justify-between overflow-hidden whitespace-nowrap"
        style={{ gap: 'var(--ds-space-2)', paddingRight: 'var(--ds-space-3)', ...labelStyle }}
      >
        <span className="truncate">{item.label}</span>
        {item.badge ? (
          <span
            className="shrink-0 font-semibold"
            style={{
              fontSize: 'var(--ds-font-ring)',
              fontFamily: 'var(--ds-font-mono)',
              color: isActive ? 'var(--ds-text-primary)' : 'var(--ds-text-muted)',
            }}
          >
            {item.badge}
          </span>
        ) : null}
      </span>
    </button>
  );

  if (!collapsed) return <li>{itemNode}</li>;

  return (
    <li>
      <Tooltip>
        <TooltipTrigger asChild>{itemNode}</TooltipTrigger>
        <TooltipContent side="right" sideOffset={12} className="pointer-events-none">
          {item.label}
        </TooltipContent>
      </Tooltip>
    </li>
  );
}

/**
 * Reusable sidebar shell: lightly frosted surface, anchored 46px icon rail (0px X/Y icon shift between
 * expanded and collapsed), soft gradient hover sheen with a shared-layout active pill, visible keyboard
 * focus ring, and a single-row fixed-height header/footer. Width glides on collapse; collapsed labels
 * fall back to tooltips.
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
 * @param {import('react').ReactNode | ((ctx: { collapsed: boolean, toggleCollapsed: () => void }) => import('react').ReactNode)} [props.toolbar] 头部下方、导航上方的固定工具槽（如搜索入口）
 * @param {import('react').ReactNode | ((ctx: { collapsed: boolean, toggleCollapsed: () => void }) => import('react').ReactNode)} [props.footer]
 * @param {'fixed' | 'embedded'} [props.mode='fixed'] fixed 用于全屏应用壳；embedded 用于卡片/分栏内嵌展示
 * @param {string} [props.layoutScope='floating-sidebar'] 同屏多实例的命名空间标记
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
  toolbar,
  footer,
  mode = 'fixed',
  layoutScope = 'floating-sidebar',
  ariaLabel = '主导航',
  className = '',
}) {
  const reducedMotion = useReducedMotion() === true;
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(defaultCollapsed);
  const headerRowRef = useRef(null);
  const focusHeaderOnCollapseRef = useRef(false);

  const isControlled = typeof controlledCollapsed === 'boolean';
  const collapsed = isControlled ? controlledCollapsed : uncontrolledCollapsed;

  const toggleCollapsed = () => {
    const next = !collapsed;
    if (!isControlled) setUncontrolledCollapsed(next);
    onCollapsedChange?.(next);
  };

  const handleCollapseClick = () => {
    focusHeaderOnCollapseRef.current = true;
    toggleCollapsed();
  };

  // 收起后切换按钮整体卸载，焦点必须落到 header 槽里仍然可见的展开入口上。
  useEffect(() => {
    if (!focusHeaderOnCollapseRef.current) return;
    focusHeaderOnCollapseRef.current = false;
    if (!collapsed) return;
    const nextFocus = headerRowRef.current?.querySelector(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    );
    nextFocus?.focus();
  });

  const slotCtx = { collapsed, toggleCollapsed };
  const resolvedHeader = typeof header === 'function' ? header(slotCtx) : header;
  const resolvedToolbar = typeof toolbar === 'function' ? toolbar(slotCtx) : toolbar;
  const resolvedFooter = typeof footer === 'function' ? footer(slotCtx) : footer;

  const positionClass =
    mode === 'fixed'
      ? 'fixed top-[var(--ds-space-5)] bottom-[var(--ds-space-5)] left-[var(--ds-space-5)]'
      : 'relative h-full';

  const fadeStyle = {
    opacity: collapsed ? 0 : 1,
    transition: reducedMotion ? 'none' : 'opacity var(--ds-duration-fast) ease-out',
  };

  const dividerStyle = {
    opacity: collapsed ? 1 : 0,
    transition: reducedMotion ? 'none' : 'opacity var(--ds-duration-fast) ease-out',
  };

  return (
    <aside
      data-layout-scope={layoutScope}
      className={`flex flex-col overflow-hidden rounded-[var(--ds-radius-shell)] border backdrop-blur-md ${positionClass} ${
        collapsed
          ? 'w-[var(--ds-layout-sidebar-collapsed-width)]'
          : 'w-[var(--ds-layout-sidebar-width)]'
      } ${className}`}
      style={{
        zIndex: mode === 'fixed' ? 'var(--ds-z-sticky)' : undefined,
        borderColor: 'var(--ds-border-default)',
        backgroundColor: 'var(--ds-surface-glass)',
        color: 'var(--ds-text-primary)',
        fontFamily: 'var(--ds-font-sans)',
        transition: reducedMotion ? 'none' : 'width var(--ds-duration-normal) ease-out',
      }}
    >
      {/* Single-Row Fixed-Height Header (0px vertical shift) */}
      {resolvedHeader || collapsible ? (
        <div
          ref={headerRowRef}
          className="relative flex shrink-0 items-center overflow-hidden border-b"
          style={{
            height: 'var(--ds-layout-sidebar-header-height)',
            paddingInline: 'var(--ds-space-3)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <div
            className="flex min-w-0 flex-1 items-center"
            style={collapsible && !collapsed ? { paddingRight: 'var(--ds-space-8)' } : undefined}
          >
            {resolvedHeader}
          </div>
          {collapsible && !collapsed ? (
            <button
              type="button"
              onClick={handleCollapseClick}
              aria-label="收起侧边栏"
              title="收起侧边栏"
              className={`absolute top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-[var(--ds-radius-item)] cursor-pointer hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
              style={{
                right: 'var(--ds-space-3)',
                width: 'var(--ds-space-7)',
                height: 'var(--ds-space-7)',
                color: 'var(--ds-text-muted)',
              }}
            >
              <MorphIcon
                icon={PanelLeftClose}
                size={16}
                strokeWidth={1.7}
                spring="snappy"
              />
            </button>
          ) : null}
        </div>
      ) : null}

      {resolvedToolbar ? (
        <div
          className="shrink-0"
          style={{ padding: 'var(--ds-space-3) var(--ds-space-3) 0' }}
        >
          {resolvedToolbar}
        </div>
      ) : null}

      {/* Scrollable Navigation Groups (Anchored 46px Left Rail = 0px Icon Shift) */}
      <div
        className={`flex-1 overflow-y-auto ${
          collapsed ? 'ds-sidebar-scroll-capsule' : 'ds-sidebar-scroll'
        }`}
        style={{ padding: 'var(--ds-space-4) var(--ds-space-3)' }}
      >
        <nav aria-label={ariaLabel} className="space-y-[var(--ds-space-4)]">
          {groups.map((group) => (
            <div key={group.label}>
              {/* Fixed-Height Group Header <-> Centered Hairline Slot (0px vertical jump) */}
              <div
                className="relative flex items-center overflow-hidden"
                style={{ height: 'var(--ds-space-5)', marginBottom: 'var(--ds-space-2)' }}
              >
                <p
                  aria-hidden={collapsed}
                  className="truncate whitespace-nowrap font-medium tracking-wide"
                  style={{
                    paddingLeft: 'var(--ds-space-4)',
                    fontSize: 'var(--ds-font-xs)',
                    color: 'var(--ds-text-muted)',
                    ...fadeStyle,
                  }}
                >
                  {group.label}
                </p>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 border-t"
                  style={{
                    left: 'calc((var(--ds-layout-sidebar-rail) - var(--ds-space-5)) / 2)',
                    width: 'var(--ds-space-5)',
                    borderColor: 'var(--ds-border-default)',
                    ...dividerStyle,
                  }}
                />
              </div>

              <ul className="space-y-[var(--ds-space-1)]">
                {group.items.map((item) => (
                  <SidebarNavItem
                    key={item.id}
                    item={item}
                    isActive={item.id === activeId}
                    collapsed={collapsed}
                    labelStyle={fadeStyle}
                    layoutScope={layoutScope}
                    reducedMotion={reducedMotion}
                    onSelect={onSelect}
                  />
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Single-Row Fixed-Height Footer (0px vertical/horizontal shift) */}
      {resolvedFooter ? (
        <div
          className="flex shrink-0 items-center overflow-hidden border-t"
          style={{
            height: 'var(--ds-layout-sidebar-footer-height)',
            paddingInline: 'var(--ds-space-3)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          {resolvedFooter}
        </div>
      ) : null}
    </aside>
  );
}
