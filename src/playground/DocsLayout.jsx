import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue } from 'motion/react';
import { ArrowLeft, ListTree, Menu, Search } from 'lucide-react';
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
import useJellyDockMotion from '@/design-system/patterns/useJellyDockMotion';
import usePrefersReducedMotion from '@/lib/usePrefersReducedMotion';
import { readPreference, writePreference } from '@/lib/preferenceStorage';
import { DOC_SECTIONS, COMPONENTS_ROUTE } from './docSections.js';

export { DOC_SECTIONS };

const NAV_GROUPS = ['基础规范', '组件资产', '专项工坊'];

/** 组件总览是独立路由，但归入「组件资产」分组并固定排在该组首项。 */
const COMPONENT_GROUP = '组件资产';

/** 实验室子页：与实验室入口共用高亮，并提供「返回实验室」入口；站点分区判定只认这一份列表。 */
const LAB_CHILD_IDS = ['backgrounds', 'morphicons', 'glasswork'];

/** 顶栏一级导航：全部是原生 hash 链接，修饰点击 / 中键新标签页交给浏览器。 */
const PRIMARY_NAV = [
  { id: 'home', label: '首页', href: '#home' },
  { id: 'principles', label: '设计系统', href: '#principles' },
  { id: 'lab', label: '实验室', href: '#lab' },
  { id: 'templates', label: '作品', href: '#templates' },
];

const SIDEBAR_COLLAPSE_KEY = 'timyu-docs-sidebar-collapsed';

const HEADER_HEIGHT_DESKTOP = 'calc(var(--ds-space-12) + var(--ds-space-5))';

/** 顶栏之下的净空：悬浮侧栏顶边与正文卡片上沿共用，焦点滚入正文时也用它做 scroll-margin。 */
const HEADER_CLEARANCE = `calc(${HEADER_HEIGHT_DESKTOP} + var(--ds-space-4))`;

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

/** 顶栏图标按钮：窄屏点击区放大到 space-10，桌面回到 space-8；底色走类名，hover 才不会被内联样式盖住。 */
const ICON_BUTTON_CLASS = `inline-flex shrink-0 items-center justify-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-2)] cursor-pointer transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] h-[var(--ds-space-10)] min-w-[var(--ds-space-10)] lg:h-[var(--ds-space-8)] lg:min-w-[var(--ds-space-8)] ${FOCUS_RING_CLASS}`;

/**
 * 顶栏一级导航的高亮区域，也是站点分区的唯一判定：只有设计系统页才挂悬浮目录。
 *
 * @param {string} section 当前板块 id（home / lab / 原 12 个文档 id）
 * @returns {'home' | 'principles' | 'lab' | 'templates'}
 */
function getActiveArea(section) {
  if (section === 'home') return 'home';
  if (section === 'lab' || LAB_CHILD_IDS.includes(section)) return 'lab';
  if (section === 'templates') return 'templates';
  return 'principles';
}

/**
 * 顶栏桌面条目：原生 a 固定占位、命中区、焦点与 aria-current；果冻变换只落在内层胶囊上。
 *
 * @param {Object} props
 * @param {{ id: string, label: string, href: string }} props.item
 * @param {number} props.index 条目在 PRIMARY_NAV 内的数字索引
 * @param {boolean} props.isActive
 * @param {import('motion/react').MotionValue<number | null>} props.mouseX 指针 clientX，只有鼠标会写入
 * @param {number} props.selectedIndex 当前选中条目的数字索引
 * @param {boolean} props.reducedMotion 是否偏好减少动态
 * @param {number} props.magnification 指针邻近放大倍率
 * @param {number} props.jelly 果冻形变强度
 */
function PrimaryNavDockItem({
  item,
  index,
  isActive,
  mouseX,
  selectedIndex,
  reducedMotion,
  magnification,
  jelly,
}) {
  const tileRef = useRef(null);
  const transform = useJellyDockMotion({
    tileRef,
    mouseX,
    index,
    selectedIndex,
    reducedMotion,
    magnification,
    jelly,
  });

  return (
    <li>
      <a
        ref={tileRef}
        href={item.href}
        aria-current={isActive ? 'page' : undefined}
        className={`group relative flex items-center justify-center rounded-[var(--ds-radius-pill)] whitespace-nowrap ${FOCUS_RING_CLASS}`}
        style={{
          height: 'var(--ds-space-8)',
          paddingInline: 'var(--ds-space-4)',
          fontSize: 'var(--ds-font-body)',
          // 布局字重恒为选中态：胶囊宽度由它决定，选中切换不会把邻项推开。
          fontWeight: 600,
        }}
      >
        {/* 宽度占位：按选中字重排版但不可见，内层文字换字重时盒子宽度不变。 */}
        <span aria-hidden="true" className="invisible">
          {item.label}
        </span>
        <motion.span
          className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[var(--ds-radius-pill)] whitespace-nowrap text-[var(--ds-text-muted)] transition-colors motion-reduce:transition-none group-hover:bg-[var(--ds-surface-hover)] group-hover:text-[var(--ds-text-primary)]"
          style={{
            transform,
            transformOrigin: 'center bottom',
            // 选中项用前景色实底反白：明暗两种主题下都是最明确的一档反差，不引入渐变。
            // 非选中态不写内联底色/文字色，hover 才有真实反馈。
            color: isActive ? 'var(--ds-text-inverse)' : undefined,
            backgroundColor: isActive ? 'var(--ds-text-primary)' : undefined,
            fontWeight: isActive ? 600 : 500,
          }}
        >
          {item.label}
        </motion.span>
      </a>
    </li>
  );
}

/**
 * 一级导航：顶栏横向胶囊与移动抽屉纵向列表共用同一份链接与高亮判断。
 *
 * @param {Object} props
 * @param {'header' | 'sheet'} props.variant
 * @param {string} props.activeArea 当前所属区域 id
 * @param {boolean} props.floating 是否作为悬浮胶囊呈现（文档页弱化容器，避免与侧栏争抢）
 * @param {boolean} props.reducedMotion 是否偏好减少动态
 * @param {(event: import('react').MouseEvent<HTMLAnchorElement>, id: string) => void} [props.onLinkClick]
 */
function PrimaryNav({ variant, activeArea, floating, reducedMotion, onLinkClick }) {
  const isSheet = variant === 'sheet';
  const mouseX = useMotionValue(null);
  const selectedIndex = PRIMARY_NAV.findIndex((item) => item.id === activeArea);
  // 文档页旁边还有悬浮目录：果冻幅度收一档，但挤压回弹仍然看得见。
  const magnification = floating ? 1.1 : 1.07;
  const jelly = floating ? 0.46 : 0.38;

  return (
    <nav aria-label="主导航" className={isSheet ? 'flex flex-col' : 'hidden lg:flex'}>
      <ul
        className={`flex ${
          isSheet
            ? 'flex-col gap-[var(--ds-space-1)]'
            : `items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-pill)] p-[var(--ds-space-2)] ${
                floating ? 'border bg-[var(--ds-surface-card)] shadow-[var(--ds-shadow-card-hover)]' : ''
              }`
        }`}
        style={
          !isSheet && floating
            ? { borderColor: 'var(--ds-border-default)' }
            : undefined
        }
        // 触屏与笔不写入指针位置：果冻只在鼠标悬停时生效，触摸后不会留下悬停态。
        onPointerMove={
          isSheet
            ? undefined
            : (event) => mouseX.set(event.pointerType === 'mouse' ? event.clientX : null)
        }
        onPointerLeave={isSheet ? undefined : () => mouseX.set(null)}
      >
        {PRIMARY_NAV.map((item, index) => {
          const isActive = activeArea === item.id;
          return isSheet ? (
            <li key={item.id}>
              <a
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={onLinkClick ? (event) => onLinkClick(event, item.id) : undefined}
                className={`flex items-center rounded-[var(--ds-radius-pill)] whitespace-nowrap transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] hover:text-[var(--ds-text-primary)] ${
                  isActive ? '' : 'text-[var(--ds-text-muted)]'
                } ${FOCUS_RING_CLASS}`}
                style={{
                  height: 'var(--ds-space-10)',
                  paddingInline: 'var(--ds-space-4)',
                  justifyContent: 'flex-start',
                  // 选中项用前景色实底反白：明暗两种主题下都是最明确的一档反差，不引入渐变。
                  // 非选中态不写内联底色/文字色，hover 才有真实反馈。
                  color: isActive ? 'var(--ds-text-inverse)' : undefined,
                  backgroundColor: isActive ? 'var(--ds-text-primary)' : undefined,
                  fontSize: 'var(--ds-font-body)',
                  fontWeight: isActive ? 600 : 500,
                }}
              >
                {item.label}
              </a>
            </li>
          ) : (
            <PrimaryNavDockItem
              key={item.id}
              item={item}
              index={index}
              isActive={isActive}
              mouseX={mouseX}
              selectedIndex={selectedIndex}
              reducedMotion={reducedMotion}
              magnification={magnification}
              jelly={jelly}
            />
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * 顶栏搜索入口：文档页桌面显示紧凑按钮 + Ctrl K 提示，其余页面与窄屏只留图标。
 *
 * @param {Object} props
 * @param {() => void} props.onOpen
 * @param {boolean} props.compact
 */
function HeaderSearchButton({ onOpen, compact }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="打开搜索（Ctrl K）"
      title="搜索（Ctrl K）"
      className={ICON_BUTTON_CLASS}
      style={{ color: 'var(--ds-text-muted)' }}
    >
      <Search
        aria-hidden="true"
        className="size-[var(--ds-space-4)] shrink-0"
        strokeWidth={1.7}
      />
      {compact ? (
        <>
          <span className="hidden lg:inline" style={{ fontSize: 'var(--ds-font-body)' }}>
            搜索
          </span>
          <kbd
            className="hidden lg:inline-flex items-center rounded-[var(--ds-radius-checkbox)] border px-[var(--ds-space-1)]"
            style={{
              height: 'var(--ds-space-5)',
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-soft)',
              color: 'var(--ds-text-subtle)',
              fontFamily: 'var(--ds-font-mono)',
              fontSize: 'var(--ds-font-xs)',
            }}
          >
            Ctrl K
          </kbd>
        </>
      ) : null}
    </button>
  );
}

/**
 * TimYu'ui 全站外壳：统一 sticky 顶栏 + 仅设计系统页显示的悬浮目录。
 *
 * - 所有页面共用唯一 `<main>` 包裹 children；首页由 children 自己负责水平留白与最大宽度。
 * - 设计系统页保留悬浮侧栏与卡片画布；实验室 / 实验页 / 作品页提供无侧栏的居中布局。
 *
 * @param {Object} props
 * @param {string} props.activeSection 当前路由 id（home / lab / 原 12 个文档 id）
 * @param {(section: string, target?: string) => void} props.onSelectSection
 * @param {() => void} [props.onOpenSearch] 打开全局搜索（对话框与快捷键由集成方提供）
 * @param {import('react').ReactNode} props.children
 */
export default function DocsLayout({
  activeSection,
  onSelectSection,
  onOpenSearch,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => readPreference(SIDEBAR_COLLAPSE_KEY) === '1'
  );
  const pendingNavigationRef = useRef(null);
  const mainRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const canSearch = typeof onOpenSearch === 'function';

  const activeArea = getActiveArea(activeSection);
  const showSidebar = activeArea === 'principles';
  const isHome = activeArea === 'home';

  useEffect(() => {
    const saved = readPreference('theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (saved === 'light') {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const sidebarGroups = useMemo(
    () =>
      NAV_GROUPS.map((label) => {
        const items = DOC_SECTIONS.filter(
          (section) => section.group === label && getActiveArea(section.id) === 'principles'
        ).map((section) => ({
          id: section.id,
          label: section.label,
          badge: section.index,
          icon: section.icon,
        }));
        return {
          label,
          // 组件总览没有章节序号，用图标 + 名称作为首项，不挤占 12 个板块的编号。
          items:
            label === COMPONENT_GROUP
              ? [
                  {
                    id: COMPONENTS_ROUTE.id,
                    label: COMPONENTS_ROUTE.label,
                    icon: COMPONENTS_ROUTE.icon,
                  },
                  ...items,
                ]
              : items,
        };
      }).filter((group) => group.items.length > 0),
    []
  );

  const handleCollapsedChange = (next) => {
    setCollapsed(next);
    writePreference(SIDEBAR_COLLAPSE_KEY, next ? '1' : '0');
  };

  // 抽屉里的选择一律延后到 onCloseAutoFocus：此时焦点陷阱已卸载，新标题才能真正拿到焦点。
  const deferNavigation = (id) => {
    pendingNavigationRef.current = id;
    setMobileOpen(false);
  };

  const handleSidebarSelect = (id) => {
    if (!mobileOpen) {
      onSelectSection(id);
      return;
    }
    deferNavigation(id);
  };

  const handleSheetLinkClick = (event, id) => {
    // 修饰点击与中键保持浏览器原生行为（新标签页 / 新窗口）。
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    deferNavigation(id);
  };

  const handleMobileOpenChange = (open) => {
    if (open) pendingNavigationRef.current = null;
    setMobileOpen(open);
  };

  // 条目跳转后焦点必须落在板块标题上，Radix 关闭时不能把焦点拉回菜单触发按钮。
  const handleSheetCloseAutoFocus = (event) => {
    const pending = pendingNavigationRef.current;
    if (!pending) return;
    pendingNavigationRef.current = null;
    event.preventDefault();
    onSelectSection(pending);
  };

  const handleSkipToContent = (event) => {
    // 跳至内容不能改写 hash，否则会被路由当成一次板块跳转。
    event.preventDefault();
    mainRef.current?.focus();
  };

  const mainProps = {
    ref: mainRef,
    id: 'docs-main',
    tabIndex: -1,
    style: { scrollMarginTop: HEADER_CLEARANCE },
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
      <a
        href="#docs-main"
        onClick={handleSkipToContent}
        // 只切换透明度与命中测试：sr-only / not-sr-only 之间会互相覆盖定位与内距，改用确定性的显隐。
        className="fixed top-[var(--ds-space-2)] left-[var(--ds-space-2)] z-[var(--ds-z-modal)] rounded-[var(--ds-radius-control)] px-[var(--ds-space-3)] py-[var(--ds-space-2)] opacity-0 pointer-events-none transition-opacity motion-reduce:transition-none focus:opacity-100 focus:pointer-events-auto"
        style={{
          backgroundColor: 'var(--ds-text-primary)',
          color: 'var(--ds-text-inverse)',
          fontSize: 'var(--ds-font-sm)',
          fontWeight: 600,
        }}
      >
        跳至内容
      </a>

      {/* 全站统一顶栏：品牌 / 一级导航 / 搜索与主题 */}
      <header
        className="sticky top-0"
        style={{
          zIndex: 'var(--ds-z-sticky)',
          backgroundColor: 'var(--ds-surface-page)',
        }}
      >
        <div
          className={`flex h-[var(--ds-space-12)] items-center gap-[var(--ds-space-3)] px-[var(--ds-space-3)] sm:px-[var(--ds-space-5)] lg:h-[calc(var(--ds-space-12)_+_var(--ds-space-5))] ${
            showSidebar
              ? 'lg:px-[var(--ds-space-5)]'
              : 'mx-auto w-full max-w-[var(--ds-layout-max-width)] lg:px-[var(--ds-space-8)]'
          }`}
        >
          <div className="flex min-w-0 flex-1 items-center gap-[var(--ds-space-2)]">
            <Sheet open={mobileOpen} onOpenChange={handleMobileOpenChange}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="打开导航菜单"
                  className={`${ICON_BUTTON_CLASS} lg:hidden`}
                >
                  <Menu aria-hidden="true" className="size-[var(--ds-space-4)]" strokeWidth={1.7} />
                </button>
              </SheetTrigger>
              <SheetContent
                side="left"
                onCloseAutoFocus={handleSheetCloseAutoFocus}
                className="w-[calc(var(--ds-layout-sidebar-width)+var(--ds-space-8))] p-[var(--ds-space-4)]"
              >
                {/* 抽屉整体滚动：横屏矮视口下目录保持自然高度，不被压扁成几像素 */}
                <div className="flex min-h-0 flex-1 flex-col gap-[var(--ds-space-4)] overflow-y-auto">
                  <SheetHeader className="shrink-0 text-left">
                    <SheetTitle style={{ fontSize: 'var(--ds-font-body)' }}>
                      TimYu&apos;ui
                    </SheetTitle>
                    <SheetDescription style={{ fontSize: 'var(--ds-font-xs)' }}>
                      个人设计系统与前端交互实验室
                    </SheetDescription>
                  </SheetHeader>
                  <div className="shrink-0">
                    <PrimaryNav
                      variant="sheet"
                      activeArea={activeArea}
                      floating={false}
                      reducedMotion={reducedMotion}
                      onLinkClick={handleSheetLinkClick}
                    />
                  </div>
                  {showSidebar ? (
                    <>
                      <div
                        aria-hidden="true"
                        className="shrink-0 border-t"
                        style={{ borderColor: 'var(--ds-border-default)' }}
                      />
                      <div className="shrink-0">
                        <FloatingSidebar
                          groups={sidebarGroups}
                          activeId={activeSection}
                          onSelect={handleSidebarSelect}
                          mode="embedded"
                          collapsible={false}
                          layoutScope="docs-mobile"
                          ariaLabel="设计系统目录"
                          className="w-full border-0"
                        />
                      </div>
                    </>
                  ) : null}
                </div>
              </SheetContent>
            </Sheet>

            <a
              href="#home"
              className={`flex min-w-0 items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] ${FOCUS_RING_CLASS}`}
            >
              <span
                aria-hidden="true"
                className="hidden shrink-0 place-items-center font-bold sm:grid"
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
              <span className="truncate font-bold" style={{ fontSize: 'var(--ds-font-heading)' }}>
                TimYu&apos;ui
              </span>
            </a>
          </div>

          <PrimaryNav
            variant="header"
            activeArea={activeArea}
            floating={!showSidebar}
            reducedMotion={reducedMotion}
          />

          <div className="flex flex-none items-center justify-end gap-[var(--ds-space-2)] lg:flex-1">
            {canSearch ? (
              <HeaderSearchButton onOpen={onOpenSearch} compact={showSidebar} />
            ) : null}
            <AnimatedThemeToggler
              aria-label="切换浅色与深色模式"
              title="切换浅色 / 深色模式"
              className={`${ICON_BUTTON_CLASS} [&_svg]:size-[var(--ds-space-4)]`}
              style={{ color: 'var(--ds-text-primary)' }}
            />
          </div>
        </div>
      </header>

      {/* 仅设计系统页显示的悬浮目录：整岛抬升、连续指针胶囊与手动折叠都保持原样 */}
      {showSidebar ? (
        <FloatingSidebar
          groups={sidebarGroups}
          activeId={activeSection}
          onSelect={handleSidebarSelect}
          collapsed={collapsed}
          onCollapsedChange={handleCollapsedChange}
          mode="fixed"
          offsetTop={HEADER_CLEARANCE}
          layoutScope="docs-desktop"
          ariaLabel="设计系统目录"
          className="hidden lg:flex"
          header={({ collapsed: isCollapsed, toggleCollapsed }) =>
            isCollapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="flex min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={toggleCollapsed}
                      aria-label="展开侧边栏"
                      className={`flex min-w-0 flex-1 items-center rounded-[var(--ds-radius-item)] cursor-pointer hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
                    >
                      <span
                        className="flex shrink-0 items-center justify-center"
                        style={{ width: 'var(--ds-layout-sidebar-rail)' }}
                      >
                        <ListTree
                          aria-hidden="true"
                          className="size-[var(--ds-space-4)] shrink-0"
                          strokeWidth={1.7}
                          style={{ color: 'var(--ds-text-primary)' }}
                        />
                      </span>
                    </button>
                  </span>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={14} className="pointer-events-none">
                  展开侧边栏
                </TooltipContent>
              </Tooltip>
            ) : (
              <div className="flex min-w-0 flex-1 items-center">
                <span
                  className="flex shrink-0 items-center justify-center"
                  style={{ width: 'var(--ds-layout-sidebar-rail)' }}
                >
                  <ListTree
                    aria-hidden="true"
                    className="size-[var(--ds-space-4)] shrink-0"
                    strokeWidth={1.7}
                    style={{ color: 'var(--ds-text-muted)' }}
                  />
                </span>
                <span
                  className="truncate font-semibold whitespace-nowrap"
                  style={{ fontSize: 'var(--ds-font-body)' }}
                >
                  设计系统
                </span>
              </div>
            )
          }
        />
      ) : null}

      {/* 首页不包卡片：children 自己负责水平留白与最大宽度 */}
      {isHome ? (
        <main {...mainProps} className="min-w-0 pb-[var(--ds-space-10)] focus:outline-none">
          {children}
        </main>
      ) : (
        <div
          className={`lg:pt-[var(--ds-space-4)] lg:pb-[var(--ds-space-5)] lg:pr-[var(--ds-space-5)] ${
            showSidebar
              ? collapsed
                ? 'lg:pl-[calc(var(--ds-space-5)+var(--ds-layout-sidebar-collapsed-width)+var(--ds-space-4))]'
                : 'lg:pl-[calc(var(--ds-space-5)+var(--ds-layout-sidebar-width)+var(--ds-space-4))]'
              : 'lg:pl-[var(--ds-space-5)]'
          }`}
          style={{
            transition: reducedMotion ? 'none' : 'padding var(--ds-duration-normal) ease-out',
          }}
        >
          {/* 最小高度 = 视口减去顶栏与上下内距：卡片铺满可视区，又不给页面制造无意义的纵向滚动 */}
          <div
            className="min-h-[calc(100vh_-_var(--ds-space-12))] lg:min-h-[calc(100vh_-_var(--ds-space-12)_-_var(--ds-space-5)_-_var(--ds-space-4)_-_var(--ds-space-5))] lg:rounded-[var(--ds-radius-shell)] lg:border"
            style={{
              backgroundColor: 'var(--ds-surface-card)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            <div className="mx-auto max-w-[var(--ds-layout-max-width)] px-[var(--ds-space-4)] py-[var(--ds-space-5)] sm:px-[var(--ds-space-7)] lg:px-[var(--ds-space-8)] lg:py-[var(--ds-space-8)]">
              <main
                {...mainProps}
                className="min-w-0 space-y-[var(--ds-space-5)] pb-[var(--ds-space-10)] focus:outline-none"
              >
                {LAB_CHILD_IDS.includes(activeSection) ? (
                  <a
                    href="#lab"
                    className={`inline-flex items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
                    style={{
                      color: 'var(--ds-text-muted)',
                      fontSize: 'var(--ds-font-sm)',
                      fontWeight: 500,
                    }}
                  >
                    <ArrowLeft
                      aria-hidden="true"
                      className="size-[var(--ds-space-4)] shrink-0"
                      strokeWidth={1.7}
                    />
                    返回实验室
                  </a>
                ) : null}
                {children}
              </main>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
