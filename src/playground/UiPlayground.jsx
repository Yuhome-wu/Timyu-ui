import '../styles/ui-system.css';
import '../design-system/tokens/tokens.css';
import { useRef, useLayoutEffect, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Toaster, TooltipProvider } from '../design-system/primitives/index.js';
import { CursorFeedbackToast } from '../design-system/patterns/index.js';
import DocsLayout from './DocsLayout.jsx';
import DocSearch from './DocSearch.jsx';
import { DEFAULT_ROUTE_ID, getRouteLabel, isKnownHash, isKnownRoute, readRouteFromHash } from './docSections.js';
import { getDocTarget } from '../design-system/fixtures/docsSearch.fixtures.js';
import { getCaseShowcaseData } from '../design-system/fixtures/caseShowcase.fixtures.js';
import HomeSection from './sections/HomeSection.jsx';
import LabSection from './sections/LabSection.jsx';
import PrinciplesSection from './sections/PrinciplesSection.jsx';
import ComponentsSection from './sections/ComponentsSection.jsx';
import ColorsSection from './sections/ColorsSection.jsx';
import TypographySection from './sections/TypographySection.jsx';
import SpacingSection from './sections/SpacingSection.jsx';
import LayoutSection from './sections/LayoutSection.jsx';
import PrimitivesSection from './sections/PrimitivesSection.jsx';
import PatternsSection from './sections/PatternsSection.jsx';
import ChartsSection from './sections/ChartsSection.jsx';
import MotionSection from './sections/MotionSection.jsx';
import BackgroundStudioSection from './sections/BackgroundStudioSection.jsx';
import IconStudioSection from './sections/IconStudioSection.jsx';
import GlassworkStudioSection from './sections/GlassworkStudioSection.jsx';
import TemplatesSection from './sections/TemplatesSection.jsx';

export default function UiPlayground() {
  const [route, setRoute] = useState(readRouteFromHash);
  const [searchOpen, setSearchOpen] = useState(false);
  // 组件总览的检索词与分类：进详情再返回 / 浏览器后退时保留本轮筛选，刷新自然清空，不落存储。
  const [catalogView, setCatalogView] = useState({ query: '', filterId: 'all' });
  const searchOpenerRef = useRef(null);
  const searchOpenRef = useRef(false);
  // 首访首页不抢标题焦点；深链接与后续跳转/前进后退仍由标题接收焦点。
  const shouldFocusHeadingRef = useRef(isKnownHash());
  const { section, target } = route;
  // 只有搜索索引里真实存在的「板块 + 示例」组合才算独立详情；未知与跨组目标一律回落连续浏览。
  const detailEntry = getDocTarget(section, target);
  // 作品页的 target 是作品 id：空或未知 id 一律回落到列表，由 TemplatesSection 自己判定。
  const caseEntry = section === 'templates' ? getCaseShowcaseData(target) : null;
  const detailId = detailEntry ? detailEntry.target : caseEntry?.id ?? '';

  // 搜索入口统一记录触发点，关闭时把焦点还给它（DocsLayout 负责渲染按钮）。
  // 已打开时直接忽略重复触发，保证 Ctrl/Cmd+K 连按不会把触发点覆盖成弹层输入框。
  const openSearch = () => {
    if (searchOpenRef.current) return;
    searchOpenRef.current = true;
    const active = document.activeElement;
    searchOpenerRef.current = active instanceof HTMLElement ? active : null;
    setSearchOpen(true);
  };

  const handleSearchOpenChange = (next) => {
    searchOpenRef.current = next;
    setSearchOpen(next);
  };

  // Ctrl/Cmd+K 的唯一注册处：组合页演示不再自行绑定。
  useEffect(() => {
    const onKeyDown = (event) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      openSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      shouldFocusHeadingRef.current = true;
      setRoute(readRouteFromHash());
    };
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  // 滚动位置由本组件统一接管，避免刷新/前进后退时浏览器把旧位置又盖回来。
  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useEffect(() => {
    const label = getRouteLabel(section);
    const detailName = detailEntry ? detailEntry.label : caseEntry?.title;
    const detailTitle = detailName ? `${detailName} · ${label}` : label;
    document.title =
      !label || section === DEFAULT_ROUTE_ID ? "TimYu'ui" : `${detailTitle} · TimYu'ui`;
  }, [section, detailEntry, caseEntry]);

  // 切换板块后把焦点交给标题；独立详情滚动到页面顶部，让返回入口与概览导航在位；
  // 连续浏览页内的子目标仍定位到对应示例卡标题。普通切换不做平滑滚动。
  // 依赖整个 route 对象：每次导航都生成新对象，同板块重复点击也能重新定位。
  // 首访首页（无 hash、无子目标）不滚动也不抢焦点，避免开站即出现整行标题焦点框。
  useLayoutEffect(() => {
    const main = document.querySelector('main');
    if (!main) return;
    const targetBox = target ? main.querySelector(`[data-doc-id="${CSS.escape(target)}"]`) : null;
    const heading =
      targetBox?.querySelector('[data-doc-heading]') ?? main.querySelector('h1');
    if (!heading) return;

    const shouldFocus = Boolean(targetBox) || shouldFocusHeadingRef.current;
    if (!shouldFocus) return;
    shouldFocusHeadingRef.current = false;

    if (targetBox && !detailId) {
      // 连续浏览页内的子目标：移动端 sticky header 会盖住锚点标题，
      // 用实际 header 高度 + token 间隔撑开 scroll-margin
      const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
      heading.style.scrollMarginTop = `calc(${Math.round(headerHeight)}px + var(--ds-space-5))`;
      heading.scrollIntoView({ block: 'start' });
    } else {
      // 独立详情与板块顶部都滚到 0，页面上方的概览 / 原板块入口才不会被顶楼遮住
      window.scrollTo(0, 0);
    }

    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }, [route, detailId]);

  const navigateToSection = (nextSection, nextTarget = '') => {
    if (!isKnownRoute(nextSection)) return;
    shouldFocusHeadingRef.current = true;
    const hash = `#${nextSection}${nextTarget ? `/${nextTarget}` : ''}`;
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash);
    }
    setRoute({ section: nextSection, target: nextTarget });
  };

  const renderSection = () => {
    switch (section) {
      case 'home':
        return <HomeSection onNavigate={navigateToSection} />;
      case 'lab':
        return <LabSection onNavigate={navigateToSection} />;
      case 'principles':
        return <PrinciplesSection onNavigate={navigateToSection} />;
      case 'components':
        return (
          <ComponentsSection
            value={catalogView}
            onChange={setCatalogView}
            onNavigate={navigateToSection}
          />
        );
      case 'colors':
        return <ColorsSection />;
      case 'typography':
        return <TypographySection />;
      case 'spacing':
        return <SpacingSection />;
      case 'layout':
        return <LayoutSection />;
      case 'primitives':
        return <PrimitivesSection detailId={detailId} onNavigate={navigateToSection} />;
      case 'patterns':
        return <PatternsSection detailId={detailId} onNavigate={navigateToSection} />;
      case 'charts':
        return <ChartsSection detailId={detailId} onNavigate={navigateToSection} />;
      case 'motion':
        return <MotionSection detailId={detailId} onNavigate={navigateToSection} />;
      case 'backgrounds':
        return <BackgroundStudioSection />;
      case 'morphicons':
        return <IconStudioSection target={target} />;
      case 'glasswork':
        return <GlassworkStudioSection />;
      case 'templates':
        return <TemplatesSection target={target} onNavigate={navigateToSection} />;
      default:
        return <HomeSection onNavigate={navigateToSection} />;
    }
  };

  const handleSearchSelect = (entry) => {
    navigateToSection(entry.section, entry.target || '');
  };

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={200}>
        <Toaster position="top-right" richColors />
        <CursorFeedbackToast />
        <DocsLayout
          activeSection={section}
          onSelectSection={navigateToSection}
          onOpenSearch={openSearch}
        >
          {renderSection()}
        </DocsLayout>
        <DocSearch
          open={searchOpen}
          onOpenChange={handleSearchOpenChange}
          onSelect={handleSearchSelect}
          openerRef={searchOpenerRef}
        />
      </TooltipProvider>
    </MotionConfig>
  );
}
