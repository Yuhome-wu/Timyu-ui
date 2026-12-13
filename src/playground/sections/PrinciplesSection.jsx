import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  COMPONENT_CATALOG_GROUPS,
  COMPONENT_CATALOG_ITEMS,
} from '@/design-system/fixtures/docsSearch.fixtures.js';
import { getSectionTitle } from '../docSections.js';
import { createDocLinkHandler } from '../docLink.js';

/*
 * AI-READABLE DESIGN PRINCIPLES (hidden from visual UI showcase):
 * 1. 纸面克制、内容先行：清爽留白、1px 细边框与低透明度柔和阴影，让视线聚焦在核心数据、交互与产品内容本身。
 * 2. 语义令牌、明暗双色：所有颜色、圆角、阴影与间距统一收敛在 --ds-* 语义变量中，一套代码原生适配浅色与深色主题。
 * 3. 业务解耦、开箱复用：组件与演示数据彻底分离，所有组合模式与基础控件均可通过 props 快速接入新页面或新项目。
 * 4. 克制动效、无障碍优先：交互反馈保持干脆利落，图表、背景与微交互统一响应 prefers-reduced-motion 与键盘导航。
 * Stack: React 19 · Tailwind CSS v4 · Shadcn UI · Magic UI · React Bits · Motion · ECharts SVG · Lucide & Iconify.
 */

const GITHUB_URL = 'https://github.com/Yuhome-wu/Timyu-ui';

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

const FOOTER_LINK_CLASS = `rounded-[var(--ds-radius-item)] px-[var(--ds-space-1)] transition-colors hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`;

/** 设计系统入口分组：只导向已有的文档板块，标题与序号统一取自 DOC_SECTIONS。 */
const ENTRY_GROUPS = [
  {
    id: 'foundation',
    title: '设计基础',
    description: '颜色、字体、间距与布局的规范页。',
    sections: ['colors', 'typography', 'spacing', 'layout'],
  },
  {
    id: 'primitives',
    title: '基础组件',
    description: '基础控件与图标的可运行示例。',
    sections: ['primitives'],
  },
  {
    id: 'patterns',
    title: '组合模式',
    description: '指标卡、通知、选择框与悬浮侧栏等组合组件。',
    sections: ['patterns'],
  },
  {
    id: 'charts-motion',
    title: '图表与动效',
    description: '图表规范页与交互动效演示。',
    sections: ['charts', 'motion'],
  },
];

/**
 * 设计概览：设计系统的入口页，只说明各页用途并给出跳转。
 * 参考案例统一在「作品」与首页精选里，这里不再重复仪表盘展板。
 *
 * @param {Object} props
 * @param {(section: string, target?: string) => void} [props.onNavigate] 站内跳转
 */
export default function PrinciplesSection({ onNavigate }) {
  return (
    <div className="space-y-[var(--ds-space-6)]">
      <header className="space-y-[var(--ds-space-2)]">
        <h1 className="font-bold tracking-tight" style={{ fontSize: 'var(--ds-font-metric)' }}>
          {getSectionTitle('principles')}
        </h1>
        <p style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-subtle)' }}>
          查阅设计规范，预览组件并复制示例代码。
        </p>
      </header>

      {/* 组件总览入口：数量全部由搜索索引派生，不在这里写死 */}
      <a
        href="#components"
        onClick={createDocLinkHandler(onNavigate, 'components')}
        className={`flex min-w-0 flex-wrap items-center justify-between gap-[var(--ds-space-3)] rounded-[var(--ds-radius-card)] border px-[var(--ds-space-4)] py-[var(--ds-space-4)] transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
        style={{
          borderColor: 'var(--ds-border-default)',
          backgroundColor: 'var(--ds-surface-soft)',
        }}
      >
        <span className="flex min-w-0 flex-col gap-[var(--ds-space-1)]">
          <span className="font-semibold" style={{ fontSize: 'var(--ds-font-heading)' }}>
            组件总览
          </span>
          <span style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-muted)' }}>
            按用途查找示例，查看用法和代码。
          </span>
        </span>
        <span
          className="flex shrink-0 items-center gap-[var(--ds-space-2)]"
          style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-subtle)' }}
        >
          {COMPONENT_CATALOG_ITEMS.length} 组示例 · {COMPONENT_CATALOG_GROUPS.length} 个分类
          <ArrowRight className="size-[var(--ds-space-4)] shrink-0" aria-hidden="true" />
        </span>
      </a>

      <div>
        {ENTRY_GROUPS.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`principles-${group.id}`}
            className="grid gap-[var(--ds-space-2)] border-t py-[var(--ds-space-4)] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-[var(--ds-space-6)]"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <div>
              <h2
                className="font-semibold"
                id={`principles-${group.id}`}
                style={{ fontSize: 'var(--ds-font-heading)' }}
              >
                {group.title}
              </h2>
              <p
                className="mt-[var(--ds-space-1)]"
                style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-muted)' }}
              >
                {group.description}
              </p>
            </div>
            <ul className="flex flex-wrap gap-x-[var(--ds-space-4)] gap-y-[var(--ds-space-1)] lg:justify-end">
              {group.sections.map((section) => (
                <li key={section}>
                  <a
                    href={`#${section}`}
                    onClick={createDocLinkHandler(onNavigate, section)}
                    className={`inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] transition-colors hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
                    style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-subtle)' }}
                  >
                    <span>{getSectionTitle(section)}</span>
                    <ArrowRight
                      className="size-[var(--ds-space-3)] shrink-0"
                      style={{ color: 'var(--ds-text-muted)' }}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <nav
        aria-label="站点入口"
        className="flex flex-wrap items-center gap-[var(--ds-space-4)] border-t pt-[var(--ds-space-4)]"
        style={{ borderColor: 'var(--ds-border-default)' }}
      >
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className={`${FOOTER_LINK_CLASS} inline-flex items-center gap-[var(--ds-space-1)]`}
          style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-subtle)' }}
        >
          GitHub 仓库
          <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
        </a>
      </nav>
    </div>
  );
}
