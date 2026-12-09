import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Boxes,
  Compass,
  Grid2x2,
  Layers,
  Menu,
  Palette,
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

export const DOC_SECTIONS = [
  { id: 'principles', group: '基础规范', index: '01', label: '设计原则', icon: Compass },
  { id: 'colors', group: '基础规范', index: '02', label: '色彩系统', icon: Palette },
  { id: 'typography', group: '基础规范', index: '03', label: '字体排版', icon: Type },
  { id: 'spacing', group: '基础规范', index: '04', label: '间距系统', icon: Ruler },
  { id: 'layout', group: '基础规范', index: '05', label: '布局与响应式', icon: Grid2x2 },
  { id: 'primitives', group: '组件资产', index: '06', label: '基础组件', icon: Boxes },
  { id: 'patterns', group: '组件资产', index: '07', label: '组合组件', icon: Layers },
  { id: 'charts', group: '专项规范', index: '08', label: '图表规范', icon: BarChart3 },
  { id: 'motion', group: '专项规范', index: '09', label: '交互与动画', icon: Sparkles },
  { id: 'backgrounds', group: '专项规范', index: '10', label: 'Background Studio', icon: Wand2 },
  { id: 'templates', group: '专项规范', index: '11', label: '参考案例', icon: BookOpen },
];

const NAV_GROUPS = ['基础规范', '组件资产', '专项规范'];

function SidebarNav({ activeSection, onSelect }) {
  return (
    <nav aria-label="设计系统文档目录" className="space-y-5">
      {NAV_GROUPS.map((groupName) => (
        <div key={groupName}>
          <p
            className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wide"
            style={{ color: 'var(--ds-text-muted)' }}
          >
            {groupName}
          </p>
          <ul className="space-y-0.5">
            {DOC_SECTIONS.filter((s) => s.group === groupName).map((sec) => {
              const Icon = sec.icon;
              const isActive = sec.id === activeSection;
              return (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelect(sec.id);
                    }}
                    className="flex items-center justify-between gap-2 rounded-[var(--ds-radius-control)] px-2.5 py-2 text-xs transition-colors hover:bg-[var(--ds-surface-row-hover)]"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--ds-surface-pill)'
                        : 'transparent',
                      color: isActive
                        ? 'var(--ds-text-primary)'
                        : 'var(--ds-text-subtle)',
                      fontWeight: isActive ? 600 : 500,
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <Icon
                        className="size-3.5 shrink-0"
                        strokeWidth={1.7}
                        style={{
                          color: isActive
                            ? 'var(--ds-accent-teal)'
                            : 'var(--ds-text-muted)',
                        }}
                      />
                      <span>{sec.label}</span>
                    </span>
                    <span
                      className="text-[10px]"
                      style={{
                        color: 'var(--ds-text-muted)',
                        fontFamily: 'var(--ds-font-mono)',
                      }}
                    >
                      {sec.index}
                    </span>
                  </a>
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
 * Design System V1.0 Documentation Site Shell (Light Canonical).
 */
export default function DocsLayout({ activeSection, onSelectSection, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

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
      {/* Sticky Top Header */}
      <header
        className="sticky top-0 border-b backdrop-blur"
        style={{
          zIndex: 'var(--ds-z-sticky)',
          borderColor: 'var(--ds-border-default)',
          backgroundColor: 'color-mix(in srgb, var(--ds-surface-card) 88%, transparent)',
        }}
      >
        <div
          className="mx-auto flex h-14 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-7"
          style={{ maxWidth: 'var(--ds-layout-max-width)' }}
        >
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {/* Mobile Drawer Trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="打开文档导航"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--ds-radius-control)] border lg:hidden cursor-pointer"
                  style={{ borderColor: 'var(--ds-border-default)' }}
                >
                  <Menu className="size-4" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-4">
                <SheetHeader className="mb-4 text-left">
                  <SheetTitle className="text-sm">My Design System V1.1</SheetTitle>
                  <SheetDescription className="text-xs">
                    11 大规范板块 · Hash 锚点快速切换
                  </SheetDescription>
                </SheetHeader>
                <SidebarNav activeSection={activeSection} onSelect={handleSelect} />
              </SheetContent>
            </Sheet>

            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <span
                className="grid size-7 shrink-0 place-items-center rounded-[var(--ds-radius-control)] text-xs font-bold"
                style={{
                  backgroundColor: 'var(--ds-text-primary)',
                  color: 'var(--ds-text-inverse)',
                }}
              >
                DS
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="truncate text-sm font-bold leading-none">
                    My Design System
                  </span>
                  <span
                    className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold sm:px-2"
                    style={{
                      backgroundColor: 'var(--ds-accent-teal-soft)',
                      color: 'var(--ds-accent-teal)',
                    }}
                  >
                    <span className="sm:hidden">V1.1</span>
                    <span className="hidden sm:inline">V1.1 · Light / Dark</span>
                  </span>
                </div>
                <p
                  className="mt-0.5 hidden text-[11px] sm:block"
                  style={{ color: 'var(--ds-text-muted)' }}
                >
                  设计规范 · 双轨 Design Tokens · 解耦组件资产 · 前端工程模板
                </p>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className="hidden rounded-full border px-2.5 py-1 text-[11px] md:inline-flex"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
                color: 'var(--ds-text-muted)',
              }}
            >
              当前板块：{currentMeta.index} {currentMeta.label}
            </span>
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
          </div>
        </div>
      </header>

      {/* Main Container: Floating Sticky Left Sidebar + Content Stage */}
      <div
        className="mx-auto grid grid-cols-1 gap-6 px-4 py-6 sm:px-7 lg:grid-cols-[248px_minmax(0,1fr)]"
        style={{ maxWidth: 'var(--ds-layout-max-width)' }}
      >
        <aside className="hidden lg:block">
          <div
            className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border p-3.5 shadow-[0_12px_32px_-14px_rgba(24,24,27,0.08),0_2px_8px_-2px_rgba(24,24,27,0.03)] dark:shadow-[0_16px_36px_-12px_rgba(0,0,0,0.45),0_2px_10px_-2px_rgba(0,0,0,0.28)]"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-card)',
            }}
          >
            <SidebarNav activeSection={activeSection} onSelect={handleSelect} />
            <div
              className="mt-4 rounded-[var(--ds-radius-inner)] border p-2.5 text-[11px] leading-[1.55]"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
                color: 'var(--ds-text-muted)',
              }}
            >
              <p className="font-semibold" style={{ color: 'var(--ds-text-primary)' }}>
                规范优先级红线
              </p>
              <p className="mt-1">
                截图复现任务 &gt; 项目特有规范 &gt; 个人通用规范
              </p>
            </div>
          </div>
        </aside>

        <main className="min-w-0 space-y-6 pb-12">{children}</main>
      </div>
    </div>
  );
}
