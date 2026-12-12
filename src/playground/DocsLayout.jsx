import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Menu } from 'lucide-react';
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
import { DOC_SECTIONS } from './docSections.js';

export { DOC_SECTIONS };

const NAV_GROUPS = ['基础规范', '组件资产', '专项工坊'];

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

/**
 * TimYu'ui Personal UI Library Shell — Powered by reusable FloatingSidebar Pattern.
 */
export default function DocsLayout({ activeSection, onSelectSection, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [brandTipOpen, setBrandTipOpen] = useState(false);
  const reducedMotion = useReducedMotion() === true;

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

  const handleSelect = (id) => {
    setMobileOpen(false);
    onSelectSection(id);
  };

  const fadeStyle = (hidden) => ({
    opacity: hidden ? 0 : 1,
    transition: reducedMotion ? 'none' : 'opacity var(--ds-duration-fast) ease-out',
  });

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
      {/* Mobile-only Compact Header */}
      <header
        className="sticky top-0 border-b lg:hidden"
        style={{
          zIndex: 'var(--ds-z-sticky)',
          borderColor: 'var(--ds-border-default)',
          backgroundColor: 'var(--ds-surface-card)',
        }}
      >
        <div
          className="flex items-center justify-between gap-[var(--ds-space-2)] px-[var(--ds-space-3)]"
          style={{ height: 'var(--ds-space-12)' }}
        >
          <div className="flex min-w-0 items-center gap-[var(--ds-space-2)]">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="打开导航菜单"
                  className={`inline-flex shrink-0 items-center justify-center rounded-[var(--ds-radius-control)] border cursor-pointer hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
                  style={{
                    width: 'var(--ds-space-8)',
                    height: 'var(--ds-space-8)',
                    borderColor: 'var(--ds-border-default)',
                  }}
                >
                  <Menu className="size-[var(--ds-space-4)]" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[var(--ds-layout-sidebar-width)] p-[var(--ds-space-4)]"
              >
                <SheetHeader className="mb-[var(--ds-space-4)] text-left">
                  <SheetTitle style={{ fontSize: 'var(--ds-font-body)' }}>TimYu&apos;ui</SheetTitle>
                  <SheetDescription style={{ fontSize: 'var(--ds-font-xs)' }}>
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
                  className="w-full border-0"
                />
              </SheetContent>
            </Sheet>

            <span
              className="grid shrink-0 place-items-center font-bold"
              style={{
                width: 'var(--ds-space-7)',
                height: 'var(--ds-space-7)',
                borderRadius: 'var(--ds-radius-control)',
                backgroundColor: 'var(--ds-text-primary)',
                color: 'var(--ds-text-inverse)',
                fontSize: 'var(--ds-font-sm)',
              }}
            >
              TU
            </span>
            <span
              className="truncate font-bold"
              style={{ fontSize: 'var(--ds-font-body)' }}
            >
              TimYu&apos;ui
            </span>
          </div>

          <AnimatedThemeToggler
            aria-label="切换浅色与深色模式"
            className={`inline-flex shrink-0 items-center justify-center rounded-[var(--ds-radius-control)] border cursor-pointer hover:bg-[var(--ds-surface-hover)] [&_svg]:size-[var(--ds-space-4)] ${FOCUS_RING_CLASS}`}
            style={{
              width: 'var(--ds-space-8)',
              height: 'var(--ds-space-8)',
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
                  className={`flex min-w-0 flex-1 items-center text-left cursor-pointer ${FOCUS_RING_CLASS}`}
                >
                  <span
                    className="flex shrink-0 items-center justify-center"
                    style={{ width: 'var(--ds-layout-sidebar-rail)' }}
                  >
                    <span
                      className="grid place-items-center font-bold"
                      style={{
                        width: 'var(--ds-space-8)',
                        height: 'var(--ds-space-8)',
                        borderRadius: 'var(--ds-radius-inner)',
                        backgroundColor: 'var(--ds-text-primary)',
                        color: 'var(--ds-text-inverse)',
                        fontSize: 'var(--ds-font-sm)',
                      }}
                    >
                      TU
                    </span>
                  </span>
                  <div
                    aria-hidden={isCollapsed}
                    className="min-w-0 overflow-hidden whitespace-nowrap"
                    style={fadeStyle(isCollapsed)}
                  >
                    <div className="flex items-center gap-[var(--ds-space-2)]">
                      <span
                        className="truncate font-bold leading-none"
                        style={{ fontSize: 'var(--ds-font-body)' }}
                      >
                        TimYu&apos;ui
                      </span>
                      <span
                        className="shrink-0 rounded-full font-medium"
                        style={{
                          padding: 'var(--ds-space-1) var(--ds-space-2)',
                          backgroundColor: 'var(--ds-surface-pill)',
                          color: 'var(--ds-text-muted)',
                          fontFamily: 'var(--ds-font-mono)',
                          fontSize: 'var(--ds-font-ring)',
                        }}
                      >
                        v1.2
                      </span>
                    </div>
                    <p
                      className="truncate"
                      style={{
                        marginTop: 'var(--ds-space-1)',
                        fontSize: 'var(--ds-font-xs)',
                        color: 'var(--ds-text-muted)',
                      }}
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
            <span
              className="flex shrink-0 items-center justify-center"
              style={{ width: 'var(--ds-layout-sidebar-rail)' }}
            >
              <AnimatedThemeToggler
                aria-label="切换浅色与深色模式"
                title="切换浅色 / 深色模式"
                className={`inline-flex shrink-0 items-center justify-center rounded-[var(--ds-radius-control)] border cursor-pointer hover:bg-[var(--ds-surface-hover)] [&_svg]:size-[var(--ds-space-4)] ${FOCUS_RING_CLASS}`}
                style={{
                  width: 'var(--ds-space-8)',
                  height: 'var(--ds-space-8)',
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-card)',
                  color: 'var(--ds-text-primary)',
                }}
              />
            </span>
            <span
              aria-hidden={isCollapsed}
              className="truncate whitespace-nowrap font-medium"
              style={{
                fontSize: 'var(--ds-font-sm)',
                color: 'var(--ds-text-muted)',
                ...fadeStyle(isCollapsed),
              }}
            >
              明暗外观
            </span>
          </div>
        )}
      />

      {/* Main Content Canvas — padding glides with the sidebar width */}
      <div
        className={`lg:py-[var(--ds-space-5)] lg:pr-[var(--ds-space-5)] ${
          collapsed
            ? 'lg:pl-[calc(var(--ds-space-5)+var(--ds-layout-sidebar-collapsed-width)+var(--ds-space-4))]'
            : 'lg:pl-[calc(var(--ds-space-5)+var(--ds-layout-sidebar-width)+var(--ds-space-4))]'
        }`}
        style={{
          transition: reducedMotion ? 'none' : 'padding var(--ds-duration-normal) ease-out',
        }}
      >
        <div
          className="min-h-[calc(100vh-var(--ds-space-12))] lg:min-h-[calc(100vh-var(--ds-space-10))] lg:rounded-[var(--ds-radius-shell)] lg:border"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <div className="mx-auto max-w-[var(--ds-layout-max-width)] px-[var(--ds-space-4)] py-[var(--ds-space-5)] sm:px-[var(--ds-space-7)] lg:px-[var(--ds-space-8)] lg:py-[var(--ds-space-8)]">
            <main className="min-w-0 space-y-[var(--ds-space-5)] pb-[var(--ds-space-10)]">
              {children}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
