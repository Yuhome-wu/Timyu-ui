import { useEffect, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue } from 'motion/react';
import {
  BarChart3,
  BookOpen,
  Boxes,
  Compass,
  Grid2x2,
  Layers,
  Menu,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Ruler,
  Sparkles,
  Type,
  Wand2,
} from 'lucide-react';
import { AnimatedThemeToggler } from '@/components/ui/animated-theme-toggler';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export const DOC_SECTIONS = [
  { id: 'principles', group: '基础规范', index: '01', label: '设计概览', icon: Compass },
  { id: 'colors', group: '基础规范', index: '02', label: '色彩系统', icon: Palette },
  { id: 'typography', group: '基础规范', index: '03', label: '字体排版', icon: Type },
  { id: 'spacing', group: '基础规范', index: '04', label: '间距系统', icon: Ruler },
  { id: 'layout', group: '基础规范', index: '05', label: '布局与响应式', icon: Grid2x2 },
  { id: 'primitives', group: '组件资产', index: '06', label: '基础组件', icon: Boxes },
  { id: 'patterns', group: '组件资产', index: '07', label: '组合组件', icon: Layers },
  { id: 'charts', group: '专项工坊', index: '08', label: '图表规范', icon: BarChart3 },
  { id: 'motion', group: '专项工坊', index: '09', label: '交互与动画', icon: Sparkles },
  { id: 'backgrounds', group: '专项工坊', index: '10', label: 'Background Studio', icon: Wand2 },
  { id: 'templates', group: '专项工坊', index: '11', label: '参考案例', icon: BookOpen },
];

const NAV_GROUPS = ['基础规范', '组件资产', '专项工坊'];

function SidebarNav({ activeSection, onSelect, collapsed = false, layoutScope = 'desktop' }) {
  const [hoveredId, setHoveredId] = useState(null);

  return (
    <nav
      aria-label="组件库目录"
      className={collapsed ? 'space-y-3' : 'space-y-5'}
      onPointerLeave={() => setHoveredId(null)}
    >
      {NAV_GROUPS.map((groupName) => (
        <div key={groupName}>
          {!collapsed ? (
            <p
              className="mb-1.5 px-2.5 text-[11px] font-medium tracking-wide"
              style={{ color: 'var(--ds-text-muted)' }}
            >
              {groupName}
            </p>
          ) : (
            <div
              className="mx-auto mb-2 h-px w-5"
              style={{ backgroundColor: 'var(--ds-border-default)' }}
            />
          )}
          <ul className="space-y-1">
            {DOC_SECTIONS.filter((s) => s.group === groupName).map((sec) => {
              const Icon = sec.icon;
              const isActive = sec.id === activeSection;
              const isHovered = sec.id === hoveredId;
              const linkNode = (
                <motion.a
                  href={`#${sec.id}`}
                  onPointerEnter={() => setHoveredId(sec.id)}
                  onFocus={() => setHoveredId(sec.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelect(sec.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  whileHover={{ x: collapsed ? 0 : 4, y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className={`group relative flex items-center rounded-[11px] text-xs transition-colors ${
                    collapsed ? 'justify-center p-2.5' : 'justify-between gap-2 px-3 py-2'
                  }`}
                  style={{
                    color:
                      isActive || isHovered
                        ? 'var(--ds-text-primary)'
                        : 'var(--ds-text-subtle)',
                    fontWeight: isActive ? 600 : 500,
                  }}
                >
                  {/* Magnetic Fluid Hover Pill that glides smoothly between items */}
                  {isHovered && !isActive ? (
                    <motion.span
                      layoutId={`floating-sidebar-hover-${layoutScope}`}
                      className="absolute inset-0 rounded-[11px] border border-[#2ca59d]/35 bg-[#2ca59d]/[0.14] shadow-[0_6px_18px_-6px_rgba(44,165,157,0.30)] dark:border-[#2ca59d]/45 dark:bg-[#2ca59d]/[0.22] dark:shadow-[0_8px_22px_-6px_rgba(44,165,157,0.40)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.7 }}
                    />
                  ) : null}

                  {/* Elevated Active Tile + Spring Teal Indicator */}
                  {isActive ? (
                    <motion.span
                      layoutId={`floating-sidebar-active-${layoutScope}`}
                      className="absolute inset-0 rounded-[11px] border border-[#2ca59d]/45 shadow-[0_8px_20px_-6px_rgba(24,24,27,0.14),0_2px_6px_-2px_rgba(44,165,157,0.16)] dark:border-[#2ca59d]/50 dark:shadow-[0_10px_24px_-6px_rgba(0,0,0,0.65)]"
                      style={{
                        backgroundColor: 'var(--ds-surface-card)',
                      }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    >
                      {!collapsed ? (
                        <span
                          className="absolute top-1/2 left-1 h-4 w-[3px] -translate-y-1/2 rounded-full"
                          style={{ backgroundColor: 'var(--ds-accent-teal)' }}
                        />
                      ) : null}
                    </motion.span>
                  ) : null}

                  <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                    <Icon
                      className="size-4 shrink-0 transition-transform duration-200 group-hover:scale-115 group-hover:-rotate-3"
                      strokeWidth={1.7}
                      style={{
                        color:
                          isActive || isHovered
                            ? 'var(--ds-accent-teal)'
                            : 'var(--ds-text-muted)',
                      }}
                    />
                    {!collapsed ? <span className="truncate">{sec.label}</span> : null}
                  </span>
                  {!collapsed ? (
                    <span
                      className="relative z-10 shrink-0 text-[10px] font-semibold transition-colors"
                      style={{
                        color:
                          isActive || isHovered
                            ? 'var(--ds-accent-teal)'
                            : 'var(--ds-text-muted)',
                        fontFamily: 'var(--ds-font-mono)',
                      }}
                    >
                      {sec.index}
                    </span>
                  ) : null}
                </motion.a>
              );

              return (
                <li key={sec.id}>
                  {collapsed ? (
                    <Tooltip>
                      <TooltipTrigger asChild>{linkNode}</TooltipTrigger>
                      <TooltipContent side="right" sideOffset={10}>
                        {sec.index} · {sec.label}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    linkNode
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/**
 * TimYu'ui Personal UI Library Shell — Independent Floating Sidebar Architecture.
 */
export default function DocsLayout({ activeSection, onSelectSection, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pointerX = useMotionValue(-240);
  const pointerY = useMotionValue(-240);
  const sidebarGlow = useMotionTemplate`radial-gradient(260px circle at ${pointerX}px ${pointerY}px, rgba(44, 165, 157, 0.14), transparent 70%)`;

  useEffect(() => {
    const saved = window.localStorage.getItem('theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (saved === 'light') {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const currentMeta =
    DOC_SECTIONS.find((s) => s.id === activeSection) || DOC_SECTIONS[0];

  const handleSelect = (id) => {
    setMobileOpen(false);
    onSelectSection(id);
  };

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: 'var(--ds-surface-page)',
        color: 'var(--ds-text-primary)',
        fontFamily: 'var(--ds-font-sans)',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {/* Mobile-only Compact Floating Header */}
      <header
        className="sticky top-0 border-b backdrop-blur-md lg:hidden"
        style={{
          zIndex: 'var(--ds-z-sticky)',
          borderColor: 'var(--ds-border-default)',
          backgroundColor: 'color-mix(in srgb, var(--ds-surface-card) 88%, transparent)',
        }}
      >
        <div className="flex h-14 items-center justify-between gap-2 px-3">
          <div className="flex min-w-0 items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="打开导航菜单"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--ds-radius-control)] border cursor-pointer"
                  style={{ borderColor: 'var(--ds-border-default)' }}
                >
                  <Menu className="size-4" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-4">
                <SheetHeader className="mb-4 text-left">
                  <SheetTitle className="text-sm">TimYu&apos;ui</SheetTitle>
                  <SheetDescription className="text-xs">
                    个人可复用 UI 组件库
                  </SheetDescription>
                </SheetHeader>
                <SidebarNav
                  activeSection={activeSection}
                  onSelect={handleSelect}
                  layoutScope="mobile"
                />
              </SheetContent>
            </Sheet>

            <span
              className="grid size-7 shrink-0 place-items-center rounded-[var(--ds-radius-control)] text-xs font-bold"
              style={{
                backgroundColor: 'var(--ds-text-primary)',
                color: 'var(--ds-text-inverse)',
              }}
            >
              TU
            </span>
            <span className="truncate text-sm font-bold">TimYu&apos;ui</span>
          </div>

          <AnimatedThemeToggler
            aria-label="切换浅色与深色模式"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--ds-radius-control)] border transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer [&_svg]:size-4"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-card)',
              color: 'var(--ds-text-primary)',
            }}
          />
        </div>
      </header>

      {/* Desktop Independent Full-Height Floating Sidebar */}
      <motion.aside
        initial={false}
        whileHover={{ y: -5, scale: 1.006 }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerX.set(e.clientX - rect.left);
          pointerY.set(e.clientY - rect.top);
        }}
        onPointerLeave={() => {
          pointerX.set(-240);
          pointerY.set(-240);
        }}
        className={`group/sidebar fixed top-5 bottom-5 left-5 hidden flex-col overflow-hidden rounded-[22px] border border-[var(--ds-border-default)] backdrop-blur-xl transition-[width,border-color,box-shadow] duration-250 ease-out hover:border-[#2ca59d]/50 lg:flex shadow-[0_14px_38px_-14px_rgba(24,24,27,0.10),0_2px_10px_-2px_rgba(24,24,27,0.04)] hover:shadow-[0_28px_60px_-14px_rgba(24,24,27,0.20),0_8px_22px_-4px_rgba(44,165,157,0.12)] dark:shadow-[0_18px_44px_-12px_rgba(0,0,0,0.55),0_2px_12px_-2px_rgba(0,0,0,0.32)] dark:hover:shadow-[0_32px_68px_-12px_rgba(0,0,0,0.82),0_8px_24px_-4px_rgba(44,165,157,0.18)] ${
          collapsed ? 'w-[72px]' : 'w-[254px]'
        }`}
        style={{
          zIndex: 'var(--ds-z-sticky)',
          backgroundColor: 'color-mix(in srgb, var(--ds-surface-soft) 92%, transparent)',
        }}
      >
        {/* Subtle Pointer-Tracking Ambient Glow */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/sidebar:opacity-100"
          style={{ background: sidebarGlow }}
        />
        {/* Brand + Collapse Toggle */}
        <div
          className={`flex items-center border-b py-3.5 ${
            collapsed ? 'flex-col gap-2 px-2' : 'justify-between px-4'
          }`}
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <button
            type="button"
            onClick={() => handleSelect('principles')}
            className="flex min-w-0 items-center gap-2.5 text-left cursor-pointer"
          >
            <span
              className="grid size-8 shrink-0 place-items-center rounded-[10px] text-xs font-bold tracking-tight"
              style={{
                backgroundColor: 'var(--ds-text-primary)',
                color: 'var(--ds-text-inverse)',
              }}
            >
              TU
            </span>
            {!collapsed ? (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-bold leading-none">
                    TimYu&apos;ui
                  </span>
                  <span
                    className="rounded-full px-1.5 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: 'var(--ds-accent-teal-soft)',
                      color: 'var(--ds-accent-teal)',
                      fontFamily: 'var(--ds-font-mono)',
                    }}
                  >
                    v1.1
                  </span>
                </div>
                <p
                  className="mt-0.5 truncate text-[11px]"
                  style={{ color: 'var(--ds-text-muted)' }}
                >
                  Personal UI Library
                </p>
              </div>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? '展开侧边栏' : '收起侧边栏'}
            title={collapsed ? '展开侧边栏' : '收起侧边栏'}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-[var(--ds-radius-item)] transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
            style={{ color: 'var(--ds-text-muted)' }}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" strokeWidth={1.7} />
            ) : (
              <PanelLeftClose className="size-4" strokeWidth={1.7} />
            )}
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <SidebarNav
            activeSection={activeSection}
            onSelect={handleSelect}
            collapsed={collapsed}
            layoutScope="desktop"
          />
        </div>

        {/* Clean Footer: Theme Switch */}
        <div
          className={`flex items-center border-t py-3 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          {!collapsed ? (
            <span className="text-xs font-medium" style={{ color: 'var(--ds-text-muted)' }}>
              明暗外观
            </span>
          ) : null}
          <AnimatedThemeToggler
            aria-label="切换浅色与深色模式"
            title="切换浅色 / 深色模式"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--ds-radius-control)] border transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer [&_svg]:size-4"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-soft)',
              color: 'var(--ds-text-primary)',
            }}
          />
        </div>
      </motion.aside>

      {/* Main Content Canvas */}
      <div
        className={`transition-[padding] duration-200 ease-out ${
          collapsed ? 'lg:pl-[104px]' : 'lg:pl-[284px]'
        }`}
      >
        <div className="mx-auto max-w-[1120px] px-4 py-6 sm:px-8 lg:py-8">
          {/* Minimal Eyebrow Breadcrumb */}
          <div className="mb-5 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5" style={{ color: 'var(--ds-text-muted)' }}>
              <span>{currentMeta.group}</span>
              <span>/</span>
              <span className="font-medium" style={{ color: 'var(--ds-text-primary)' }}>
                {currentMeta.index} {currentMeta.label}
              </span>
            </div>
          </div>

          <main className="min-w-0 space-y-6 pb-12">{children}</main>
        </div>
      </div>
    </div>
  );
}
