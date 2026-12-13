import { useEffect, useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue } from 'motion/react';
import { PanelLeftClose } from 'lucide';
import MorphIcon from '@/components/MorphIcon';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import usePrefersReducedMotion from '@/lib/usePrefersReducedMotion';
import { SPACING_TOKENS } from '../tokens/spacing.js';

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

/** 选中底短促滑行：只表达「当前位置变了」，不做持续循环。 */
const ACTIVE_PILL_TRANSITION = { type: 'spring', stiffness: 420, damping: 34, mass: 0.4 };

/** 悬停胶囊跨行连续滑行：与选中底同一套弹簧语言，阻尼更松一点才有「滑了过去」的跟随感。 */
const HOVER_PILL_TRANSITION = { type: 'spring', stiffness: 380, damping: 30, mass: 0.6 };

/** 位移一律从 --ds-space-1 派生（1 格 = 4px），不写字面像素。 */
const SPACE_1 = Number.parseFloat(SPACING_TOKENS.scale[1]);

/** 行级磁吸：整行（图标 + 文字 + 胶囊）一起位移，水平 1 格、垂直半格。 */
const ITEM_MAGNET = { x: SPACE_1, y: -SPACE_1 / 2 };
const ITEM_TRANSITION = { type: 'spring', stiffness: 420, damping: 26 };

/** 静止目标：减少动态或折叠窄栏时显式归零，正在悬停的栏/行也会立刻复位。 */
const ITEM_REST = { x: 0, y: 0 };

/** 整栏悬起：只表达「鼠标在这块面板上」，抬起 1 格 + 极小缩放。 */
const SHELL_LIFT = { y: -SPACE_1, scale: 1.004 };
const SHELL_TRANSITION = { type: 'spring', stiffness: 280, damping: 22 };
const SHELL_REST = { y: 0, scale: 1 };

/** 当前项强于 hover：当前项吃满渐变令牌，hover 取同令牌的六成。 */
const HOVER_PILL_OPACITY = 'calc(var(--ds-gradient-hover-opacity) * 0.6)';

function SidebarNavItem({
  item,
  isActive,
  isHovered,
  collapsed,
  labelStyle,
  layoutScope,
  reducedMotion,
  magnetEnabled,
  onHover,
  onSelect,
}) {
  const Icon = item.icon;

  const itemNode = (
    <motion.button
      type="button"
      // 只在鼠标进入置悬停；离开交给导航整体（行间 1 格间距不会把胶囊卸载重建）。
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') onHover(item.id);
      }}
      onFocus={() => onHover(item.id)}
      onClick={() => onSelect?.(item.id)}
      aria-current={isActive ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      whileHover={magnetEnabled ? ITEM_MAGNET : ITEM_REST}
      whileTap={magnetEnabled ? { scale: 0.98 } : undefined}
      transition={magnetEnabled ? ITEM_TRANSITION : { duration: 0 }}
      // 不裁切：跨行滑动的胶囊与它的悬浮阴影必须越出本行边界。
      className={`group relative flex w-full items-center rounded-[var(--ds-radius-inner)] text-left cursor-pointer ${FOCUS_RING_CLASS}`}
      style={{
        height: 'var(--ds-layout-sidebar-item-height)',
        color:
          isActive || isHovered ? 'var(--ds-text-primary)' : 'var(--ds-text-subtle)',
        fontSize: 'var(--ds-font-sm)',
        fontWeight: isActive ? 600 : 500,
      }}
    >
      {/* 悬停：单个共享胶囊在行间连续滑行，比当前项更淡，无描边、无彩边 */}
      {isHovered && !isActive ? (
        <motion.span
          aria-hidden="true"
          layoutId={`${layoutScope}-hover-pill`}
          transition={reducedMotion ? { duration: 0 } : HOVER_PILL_TRANSITION}
          className="pointer-events-none absolute inset-0 rounded-[var(--ds-radius-inner)] shadow-[var(--ds-shadow-float)]"
        >
          <span
            className="absolute inset-0 rounded-[inherit]"
            style={{
              backgroundImage: 'var(--ds-gradient-mint-sky)',
              opacity: HOVER_PILL_OPACITY,
            }}
          />
        </motion.span>
      ) : null}

      {/* 当前项：吃满渐变令牌 + 中性文字色实心细短标记，无描边 */}
      {isActive ? (
        <motion.span
          aria-hidden="true"
          layoutId={`${layoutScope}-active-pill`}
          transition={reducedMotion ? { duration: 0 } : ACTIVE_PILL_TRANSITION}
          className="pointer-events-none absolute inset-0 rounded-[var(--ds-radius-inner)] shadow-[var(--ds-shadow-float)]"
        >
          <span
            className="absolute inset-0 rounded-[inherit]"
            style={{
              backgroundImage: 'var(--ds-gradient-mint-sky)',
              opacity: 'var(--ds-gradient-hover-opacity)',
            }}
          />
          <span
            className="absolute top-1/2 -translate-y-1/2 rounded-[var(--ds-radius-pill)]"
            style={{
              left: 'var(--ds-space-1)',
              width: 'calc(var(--ds-space-1) / 2)',
              height: 'var(--ds-space-4)',
              backgroundColor: 'var(--ds-text-primary)',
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
              color:
                isActive || isHovered
                  ? 'var(--ds-text-primary)'
                  : 'var(--ds-text-muted)',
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
              color:
                isActive || isHovered
                  ? 'var(--ds-text-primary)'
                  : 'var(--ds-text-muted)',
            }}
          >
            {item.badge}
          </span>
        ) : null}
      </span>
    </motion.button>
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
 * expanded and collapsed), a single gradient hover capsule that glides spring-connected from row to row
 * (independent float shadow, whole-row magnetic offset so icon and label never drift apart), a
 * shared-layout active pill with its own marker, a pointer-tracked neutral inner glow, panel lift on
 * hover (fixed mode only), current item stronger than hover (solid short text-color marker, no heavy
 * border), visible keyboard focus ring, and a single-row fixed-height header/footer.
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
 * @param {'fixed' | 'embedded'} [props.mode='fixed'] fixed 用于全屏应用壳（悬停整栏抬起）；embedded 用于卡片/分栏内嵌展示（不抬起）
 * @param {string} [props.offsetTop='var(--ds-space-5)'] fixed 模式顶边偏移；外壳带 sticky 顶栏时用 calc() 让出顶栏高度
 * @param {string} [props.layoutScope='floating-sidebar'] 同屏多实例的命名空间标记，不同实例互不串位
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
  offsetTop = 'var(--ds-space-5)',
  layoutScope = 'floating-sidebar',
  ariaLabel = '主导航',
  className = '',
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(defaultCollapsed);
  const [hoveredId, setHoveredId] = useState(null);
  const headerRowRef = useRef(null);
  const collapseButtonRef = useRef(null);
  // 折叠与展开都会卸载当前焦点所在控件：收起后落到 header 槽里的展开入口，展开后落回收起按钮。
  const pendingFocusRef = useRef(null);

  const isControlled = typeof controlledCollapsed === 'boolean';
  const collapsed = isControlled ? controlledCollapsed : uncontrolledCollapsed;

  const toggleCollapsed = () => {
    const next = !collapsed;
    setHoveredId(null);
    pendingFocusRef.current = next ? 'header' : 'toggle';
    if (!isControlled) setUncontrolledCollapsed(next);
    onCollapsedChange?.(next);
  };

  const handleCollapseClick = () => {
    toggleCollapsed();
  };

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;
    if (pending === 'header') {
      const nextFocus = headerRowRef.current?.querySelector(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      nextFocus?.focus();
      return;
    }
    // 展开入口整体卸载后焦点会掉到 body；没有收起按钮（collapsible=false）时保持原状，不抢焦点。
    collapseButtonRef.current?.focus();
  });

  // 整栏抬起只属于应用外壳；内嵌示例与移动端 Sheet 不能整栏上浮（也不挂外壳悬浮阴影）。
  const shellFloats = mode === 'fixed';
  const shellLiftEnabled = shellFloats && !reducedMotion;
  // 折叠窄栏里图标必须水平固定，只保留胶囊强调；减少动态时同样不磁吸。
  const magnetEnabled = !reducedMotion && !collapsed;

  const pointerX = useMotionValue(-260);
  const pointerY = useMotionValue(-260);
  // 中性内层环境光：只用前景令牌做低透明混色，明暗两种主题都只是变亮/变暗一点，不给边线染色。
  const ambientGlow = useMotionTemplate`radial-gradient(calc(var(--ds-space-12) * 5) circle at ${pointerX}px ${pointerY}px, color-mix(in srgb, var(--ds-text-primary) 6%, transparent), transparent)`;

  const slotCtx = { collapsed, toggleCollapsed };
  const resolvedHeader = typeof header === 'function' ? header(slotCtx) : header;
  const resolvedToolbar = typeof toolbar === 'function' ? toolbar(slotCtx) : toolbar;
  const resolvedFooter = typeof footer === 'function' ? footer(slotCtx) : footer;

  const positionClass =
    mode === 'fixed'
      ? 'fixed bottom-[var(--ds-space-5)] left-[var(--ds-space-5)]'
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
    <motion.aside
      initial={false}
      whileHover={shellLiftEnabled ? SHELL_LIFT : SHELL_REST}
      transition={shellLiftEnabled ? SHELL_TRANSITION : { duration: 0 }}
      onPointerMove={(event) => {
        if (reducedMotion) return;
        const rect = event.currentTarget.getBoundingClientRect();
        pointerX.set(event.clientX - rect.left);
        pointerY.set(event.clientY - rect.top);
      }}
      onPointerLeave={() => {
        pointerX.set(-260);
        pointerY.set(-260);
        setHoveredId(null);
      }}
      data-layout-scope={layoutScope}
      className={`group/sidebar flex flex-col overflow-hidden rounded-[var(--ds-radius-shell)] border backdrop-blur-md transition-[width,box-shadow] duration-[var(--ds-duration-normal)] ease-out ${positionClass} ${shellFloats ? 'shadow-[var(--ds-shadow-card-hover)] hover:shadow-[var(--ds-shadow-popover)]' : ''} ${
        collapsed
          ? 'w-[var(--ds-layout-sidebar-collapsed-width)]'
          : 'w-[var(--ds-layout-sidebar-width)]'
      } ${className}`}
      style={{
        top: mode === 'fixed' ? offsetTop : undefined,
        zIndex: mode === 'fixed' ? 'var(--ds-z-sticky)' : undefined,
        borderColor: 'var(--ds-border-default)',
        backgroundColor: 'var(--ds-surface-glass)',
        color: 'var(--ds-text-primary)',
        fontFamily: 'var(--ds-font-sans)',
      }}
    >
      {/* 跟随指针的中性内层环境光 */}
      {reducedMotion ? null : (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[var(--ds-duration-enter)] group-hover/sidebar:opacity-100"
          style={{ background: ambientGlow }}
        />
      )}

      {/* Single-Row Fixed-Height Header (0px vertical shift) */}
      {resolvedHeader || collapsible ? (
        <div
          ref={headerRowRef}
          className="relative z-10 flex shrink-0 items-center overflow-hidden border-b"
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
              ref={collapseButtonRef}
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
          className="relative z-10 shrink-0"
          style={{ padding: 'var(--ds-space-3) var(--ds-space-3) 0' }}
        >
          {resolvedToolbar}
        </div>
      ) : null}

      {/* Scrollable Navigation Groups (Anchored 46px Left Rail = 0px Icon Shift) */}
      <div
        className={`relative z-10 flex-1 overflow-y-auto ${
          collapsed ? 'ds-sidebar-scroll-capsule' : 'ds-sidebar-scroll'
        }`}
        style={{ padding: 'var(--ds-space-4) var(--ds-space-3)' }}
      >
        <nav
          aria-label={ariaLabel}
          className="space-y-[var(--ds-space-4)]"
          // 离开整个导航或焦点真正离开导航才清悬停，行间间隙保持在途胶囊。
          onPointerLeave={() => setHoveredId(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHoveredId(null);
          }}
        >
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
                    isHovered={item.id === hoveredId}
                    collapsed={collapsed}
                    labelStyle={fadeStyle}
                    layoutScope={layoutScope}
                    reducedMotion={reducedMotion}
                    magnetEnabled={magnetEnabled}
                    onHover={setHoveredId}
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
          className="relative z-10 flex shrink-0 items-center overflow-hidden border-t"
          style={{
            height: 'var(--ds-layout-sidebar-footer-height)',
            paddingInline: 'var(--ds-space-3)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          {resolvedFooter}
        </div>
      ) : null}
    </motion.aside>
  );
}
