import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Boxes,
  Compass,
  Grid2x2,
  Layers,
  Menu,
  Palette,
  PanelLeftOpen,
  Ruler,
  Shapes,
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
import { FloatingSidebar } from '@/design-system/patterns';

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
  { id: 'morphicons', group: '专项工坊', index: '11', label: 'MorphIcon Studio', icon: Shapes },
  { id: 'templates', group: '专项工坊', index: '12', label: '参考案例', icon: BookOpen },
];

const NAV_GROUPS = ['基础规范', '组件资产', '专项工坊'];

/**
 * TimYu'ui Personal UI Library Shell — Powered by reusable FloatingSidebar Pattern.
 */
export default function DocsLayout({ activeSection, onSelectSection, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [brandTipOpen, setBrandTipOpen] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem('theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (saved === 'light') {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const sidebarGroups = useMemo(
    () =>
      NAV_GROUPS.map((label) => ({
        label,
        items: DOC_SECTIONS.filter((s) => s.group === label).map((sec) => ({
          id: sec.id,
          label: sec.label,
          badge: sec.index,
          icon: sec.icon,
        })),
      })),
    []
  );

  const currentMeta =
    DOC_SECTIONS.find((s) => s.id === activeSection) || DOC_SECTIONS[0];

  const handleSelect = (id) => {
    setMobileOpen(false);
    onSelectSection(id);
  };

  return (
    <div
      className="min-h-screen bg-[color-mix(in_srgb,var(--ds-surface-pill)_85%,var(--ds-border-default))] dark:bg-[var(--ds-surface-page)]"
      style={{
        color: 'var(--ds-text-primary)',
        fontFamily: 'var(--ds-font-sans)',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {/* Mobile-only Compact Header */}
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
                <FloatingSidebar
                  groups={sidebarGroups}
                  activeId={activeSection}
                  onSelect={handleSelect}
                  mode="embedded"
                  collapsible={false}
                  layoutScope="docs-mobile"
                  className="w-full border-0 shadow-none hover:shadow-none"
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

      {/* Desktop Reusable FloatingSidebar Pattern */}
      <FloatingSidebar
        groups={sidebarGroups}
        activeId={activeSection}
        onSelect={handleSelect}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        mode="fixed"
        layoutScope="docs-desktop"
        ariaLabel="组件库目录"
        className="hidden lg:flex"
        header={({ collapsed: isCollapsed, toggleCollapsed }) => (
          <Tooltip open={isCollapsed && brandTipOpen}>
            <TooltipTrigger asChild>
              <span className="flex min-w-0 flex-1 items-center">
                <button
                  type="button"
                  onPointerEnter={() => setBrandTipOpen(true)}
                  onPointerLeave={() => setBrandTipOpen(false)}
                  onFocus={() => setBrandTipOpen(true)}
                  onBlur={() => setBrandTipOpen(false)}
                  onClick={() => {
                    setBrandTipOpen(false);
                    if (isCollapsed) toggleCollapsed();
                    else handleSelect('principles');
                  }}
                  aria-label={isCollapsed ? '展开侧边栏' : '返回设计概览'}
                  className="group/brand flex min-w-0 flex-1 items-center text-left cursor-pointer"
                >
                  <span className="flex w-[46px] shrink-0 items-center justify-center">
                    <span
                      className="relative grid size-8 place-items-center overflow-hidden rounded-[10px] text-xs font-bold tracking-tight transition-transform duration-150 group-hover/brand:scale-105"
                      style={{
                        backgroundColor: 'var(--ds-text-primary)',
                        color: 'var(--ds-text-inverse)',
                      }}
                    >
                      <span
                        className={`transition-opacity duration-150 ${
                          isCollapsed ? 'group-hover/brand:opacity-0' : ''
                        }`}
                      >
                        TU
                      </span>
                      {isCollapsed ? (
                        <PanelLeftOpen
                          aria-hidden="true"
                          className="absolute size-4 opacity-0 transition-opacity duration-150 group-hover/brand:opacity-100"
                          strokeWidth={1.8}
                        />
                      ) : null}
                    </span>
                  </span>
                  <div
                    aria-hidden={isCollapsed}
                    className="min-w-0 overflow-hidden whitespace-nowrap"
                    style={{
                      opacity: isCollapsed ? 0 : 1,
                      transition: isCollapsed
                        ? 'opacity 90ms ease-out'
                        : 'opacity 160ms ease-out 70ms',
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold leading-none">
                        TimYu&apos;ui
                      </span>
                      <span
                        className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium"
                        style={{
                          backgroundColor: 'var(--ds-surface-pill)',
                          color: 'var(--ds-text-muted)',
                          fontFamily: 'var(--ds-font-mono)',
                        }}
                      >
                        v1.2
                      </span>
                    </div>
                    <p
                      className="mt-0.5 truncate text-[11px]"
                      style={{ color: 'var(--ds-text-muted)' }}
                    >
                      Personal UI Library
                    </p>
                  </div>
                </button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={14} className="pointer-events-none">
              展开侧边栏
            </TooltipContent>
          </Tooltip>
        )}
        footer={({ collapsed: isCollapsed }) => (
          <div className="flex w-full items-center">
            <span className="flex w-[46px] shrink-0 items-center justify-center">
              <AnimatedThemeToggler
                aria-label="切换浅色与深色模式"
                title="切换浅色 / 深色模式"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--ds-radius-control)] border transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer [&_svg]:size-4"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-card)',
                  color: 'var(--ds-text-primary)',
                }}
              />
            </span>
            <span
              aria-hidden={isCollapsed}
              className="truncate whitespace-nowrap text-xs font-medium"
              style={{
                color: 'var(--ds-text-muted)',
                opacity: isCollapsed ? 0 : 1,
                transition: isCollapsed ? 'opacity 90ms ease-out' : 'opacity 160ms ease-out 70ms',
              }}
            >
              明暗外观
            </span>
          </div>
        )}
      />

      {/* Right Twin Island: Main Content Canvas (matched 240ms cubic-bezier(0.2, 0, 0, 1) glide) */}
      <div
        className={`transition-[padding] duration-[240ms] ease-[cubic-bezier(0.2,0,0,1)] lg:py-5 lg:pr-5 ${
          collapsed ? 'lg:pl-[108px]' : 'lg:pl-[290px]'
        }`}
      >
        <div
          className="min-h-[calc(100vh-56px)] bg-[var(--ds-surface-page)] dark:bg-[color-mix(in_srgb,var(--ds-surface-card)_60%,var(--ds-surface-page))] lg:min-h-[calc(100vh-40px)] lg:rounded-[var(--ds-radius-shell)] lg:border lg:border-[var(--ds-border-default)] lg:shadow-[0_14px_38px_-14px_rgba(24,24,27,0.08),0_2px_10px_-2px_rgba(24,24,27,0.03)] dark:lg:shadow-[0_18px_44px_-12px_rgba(0,0,0,0.45),0_2px_12px_-2px_rgba(0,0,0,0.28)]"
        >
          <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-7 lg:px-9 lg:py-8">
            <main className="min-w-0 space-y-5 pb-10">{children}</main>
          </div>
        </div>
      </div>
    </div>
  );
}
