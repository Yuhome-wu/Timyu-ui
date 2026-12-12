import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Expand } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../design-system/primitives/index.js';
import { CASE_SHOWCASE_LIST } from '../../design-system/fixtures/template.fixtures.js';

/*
 * AI-READABLE DESIGN PRINCIPLES (hidden from visual UI showcase):
 * 1. 纸面克制、内容先行：清爽留白、1px 细边框与低透明度柔和阴影，让视线聚焦在核心数据、交互与产品内容本身。
 * 2. 语义令牌、明暗双色：所有颜色、圆角、阴影与间距统一收敛在 --ds-* 语义变量中，一套代码原生适配浅色与深色主题。
 * 3. 业务解耦、开箱复用：组件与演示数据彻底分离，所有组合模式与基础控件均可通过 props 快速接入新页面或新项目。
 * 4. 克制动效、无障碍优先：交互反馈保持干脆利落，图表、背景与微交互统一响应 prefers-reduced-motion 与键盘导航。
 * Stack: React 19 · Tailwind CSS v4 · Shadcn UI · Magic UI · React Bits · Motion · ECharts SVG · Lucide & Iconify.
 */

const GITHUB_URL = 'https://github.com/Yuhome-wu/Timyu-ui';

// 案例首页简介以本组件为准：冻结案例的时间筛选只切换下拉自身取值，不联动 KPI 与图表数据，
// 因此不写「用顶部筛选切换时间范围」，改用与静态基准一致的描述。
const CASE_INTRO_BY_ID = {
  '2026.12.7':
    '把营收、客户和订单放在同一张工作台。上方展示关键指标，下方并排呈现趋势图、客户分布和业务明细。',
};

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

const FOOTER_LINK_CLASS = `rounded-[var(--ds-radius-item)] px-[var(--ds-space-1)] transition-colors hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`;

export default function PrinciplesSection({ onNavigate }) {
  const [previewCase, setPreviewCase] = useState(null);

  // 站内深链接优先走路由回调（不刷新、不丢滚动接管）；未接入时退回原生 hash 跳转。
  const jumpTo = (section, target = '') => (event) => {
    if (!onNavigate) return;
    // Ctrl/Cmd/Shift/Alt 与中键点击交给浏览器，保留原生打开方式。
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(section, target);
  };

  return (
    <div className="space-y-[var(--ds-space-6)]">
      <header className="space-y-[var(--ds-space-2)]">
        <h1
          className="font-bold tracking-tight"
          style={{ fontSize: 'var(--ds-font-large)' }}
        >
          TimYu&apos;ui
        </h1>
        <p style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-subtle)' }}>
          个人设计系统与前端组件库
        </p>
      </header>

      {CASE_SHOWCASE_LIST.map((item) => (
        <article
          key={item.id}
          className="flex flex-col gap-[var(--ds-space-5)] lg:grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start lg:gap-[var(--ds-space-7)]"
        >
          {/* 封面：保持原始比例完整呈现，点击放大 */}
          <button
            type="button"
            onClick={() => setPreviewCase(item)}
            aria-label={`放大查看「${item.title}」截图`}
            className={`relative order-2 block w-full overflow-hidden rounded-[var(--ds-radius-card)] border text-left cursor-pointer lg:order-none ${FOCUS_RING_CLASS}`}
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-soft)',
            }}
          >
            <img src={item.cover} alt={`${item.title} 实景截图`} className="block w-full" />
            <span
              className="absolute right-[var(--ds-space-3)] bottom-[var(--ds-space-3)] inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-pill)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] font-medium"
              style={{
                backgroundColor: 'var(--ds-text-primary)',
                color: 'var(--ds-text-inverse)',
                fontSize: 'var(--ds-font-xs)',
              }}
            >
              <Expand className="size-[var(--ds-space-3)]" aria-hidden="true" />
              查看大图
            </span>
          </button>

          {/* 案例信息：移动端拆开排序为「标题 → 截图 → 说明 → 操作 → 关联组件」，宽屏收拢成右栏 */}
          <div className="contents lg:block lg:space-y-[var(--ds-space-4)]">
            <h2
              className="order-1 font-semibold"
              style={{ fontSize: 'var(--ds-font-heading)' }}
            >
              {item.title}
            </h2>

            <p
              className="order-3"
              style={{
                fontSize: 'var(--ds-font-sm)',
                lineHeight: 1.6,
                color: 'var(--ds-text-muted)',
              }}
            >
              {CASE_INTRO_BY_ID[item.id] ?? item.summary}
            </p>

            <div className="order-4 flex flex-wrap items-center gap-[var(--ds-space-3)]">
              {item.previewUrl ? (
                <Button
                  asChild
                  className="rounded-[var(--ds-radius-control)]"
                  style={{ fontSize: 'var(--ds-font-body)' }}
                >
                  <a
                    href={item.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-[var(--ds-space-1)]"
                  >
                    <span>打开案例</span>
                    <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
                  </a>
                </Button>
              ) : null}
              <Button
                variant="outline"
                asChild
                className="rounded-[var(--ds-radius-control)]"
                style={{ fontSize: 'var(--ds-font-body)' }}
              >
                <a href="#patterns" onClick={jumpTo('patterns')}>
                  查看组件
                </a>
              </Button>
            </div>

            <nav aria-label="关联组件" className="order-5">
              <h3
                className="font-medium"
                style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}
              >
                关联组件
              </h3>
              <ul className="mt-[var(--ds-space-2)] space-y-[var(--ds-space-1)]">
                {item.relatedComponents.map((component) => (
                  <li key={component.label}>
                    <a
                      href={`#${component.section}/${component.target}`}
                      onClick={jumpTo(component.section, component.target)}
                      className={`flex items-center justify-between gap-[var(--ds-space-2)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] transition-colors hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
                      style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-subtle)' }}
                    >
                      <span>{component.label}</span>
                      <ArrowRight
                        className="size-[var(--ds-space-3)] shrink-0"
                        aria-hidden="true"
                        style={{ color: 'var(--ds-text-muted)' }}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </article>
      ))}

      <nav
        aria-label="站点入口"
        className="flex flex-wrap items-center gap-[var(--ds-space-4)] border-t pt-[var(--ds-space-4)]"
        style={{ borderColor: 'var(--ds-border-default)' }}
      >
        <a
          href="#colors"
          onClick={jumpTo('colors')}
          className={FOOTER_LINK_CLASS}
          style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-subtle)' }}
        >
          设计规范
        </a>
        <a
          href="#primitives"
          onClick={jumpTo('primitives')}
          className={FOOTER_LINK_CLASS}
          style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-subtle)' }}
        >
          组件文档
        </a>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className={FOOTER_LINK_CLASS}
          style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-subtle)' }}
        >
          GitHub 仓库
        </a>
      </nav>

      <Dialog open={Boolean(previewCase)} onOpenChange={(open) => !open && setPreviewCase(null)}>
        <DialogContent className="sm:max-w-[var(--ds-layout-max-width)] p-[var(--ds-space-4)]">
          {previewCase ? (
            <>
              <DialogHeader>
                <DialogTitle style={{ fontSize: 'var(--ds-font-heading)' }}>
                  {previewCase.title}
                </DialogTitle>
                <DialogDescription style={{ fontSize: 'var(--ds-font-sm)' }}>
                  {CASE_INTRO_BY_ID[previewCase.id] ?? previewCase.summary}
                </DialogDescription>
              </DialogHeader>
              <div
                className="max-h-[75vh] overflow-auto rounded-[var(--ds-radius-inner)] border"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <img
                  src={previewCase.cover}
                  alt={`${previewCase.title} 高清预览`}
                  className="block w-full"
                />
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
