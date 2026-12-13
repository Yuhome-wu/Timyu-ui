import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Button } from '../../design-system/primitives/index.js';
import { CASE_SHOWCASE_LIST } from '../../design-system/fixtures/template.fixtures.js';
import { HOME_RECENT_UPDATES } from '../../design-system/fixtures/home.fixtures.js';
import { createDocLinkHandler } from '../docLink.js';
import PaletteSculpture from '../PaletteSculpture.jsx';

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

const TEXT_LINK_CLASS = `inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-2)] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`;

/**
 * 首页：左侧大字标题与两个入口，右侧互动作品「四色叠影」，
 * 下方「精选作品」与「最近更新」。留白与最大宽度由本板块自己负责，
 * DocsLayout 只提供唯一的 main 包裹。
 *
 * @param {Object} props
 * @param {(section: string, target?: string) => void} [props.onNavigate] 站内跳转
 */
export default function HomeSection({ onNavigate }) {
  return (
    <div className="mx-auto w-full max-w-[var(--ds-layout-max-width)] px-[var(--ds-space-4)] py-[var(--ds-space-8)] sm:px-[var(--ds-space-7)] lg:px-[var(--ds-space-8)] lg:py-[var(--ds-space-12)]">
      {/* 首屏：桌面双列 9:11（约 45% : 55%），窄屏自然堆叠，不留巨大空屏 */}
      <section className="grid items-center gap-[var(--ds-space-7)] lg:min-h-[62vh] lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] lg:gap-[var(--ds-space-12)]">
        <div className="min-w-0">
          <h1
            className="font-bold"
            style={{
              fontSize: 'var(--ds-font-display)',
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
            }}
          >
            TimYu&apos;ui
          </h1>
          <p
            className="mt-[var(--ds-space-4)]"
            style={{ fontSize: 'var(--ds-font-heading)', color: 'var(--ds-text-subtle)' }}
          >
            个人设计系统与前端交互实验室
          </p>
          <div className="mt-[var(--ds-space-7)] flex flex-wrap items-center gap-x-[var(--ds-space-2)] gap-y-[var(--ds-space-3)] sm:gap-x-[var(--ds-space-4)]">
            <Button
              asChild
              className="rounded-[var(--ds-radius-pill)]"
              style={{
                fontSize: 'var(--ds-font-body)',
                height: 'var(--ds-space-10)',
                // 内距收在主按钮上：320px 宽时两个入口才能同排
                paddingInline: 'var(--ds-space-3)',
              }}
            >
              <a
                href="#principles"
                onClick={createDocLinkHandler(onNavigate, 'principles')}
                className="inline-flex items-center gap-[var(--ds-space-2)]"
              >
                探索设计系统
                <ArrowRight className="size-[var(--ds-space-4)]" aria-hidden="true" />
              </a>
            </Button>
            <a
              href="#lab"
              onClick={createDocLinkHandler(onNavigate, 'lab')}
              className={`${TEXT_LINK_CLASS} min-h-[var(--ds-space-10)]`}
              style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-subtle)' }}
            >
              进入实验室
              <ArrowRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 互动作品：四色叠影（方形舞台随父容器宽度自适应） */}
        <div className="flex min-w-0 items-center justify-center">
          <div className="w-full max-w-[58vh]">
            <PaletteSculpture />
          </div>
        </div>
      </section>

      {/* 精选作品：直接复用参考案例的真实封面与直达链接 */}
      <section
        aria-labelledby="home-featured"
        className="mt-[var(--ds-space-12)] border-t pt-[var(--ds-space-8)]"
        style={{ borderColor: 'var(--ds-border-default)' }}
      >
        <h2 className="font-semibold" id="home-featured" style={{ fontSize: 'var(--ds-font-heading)' }}>
          精选作品
        </h2>
        <div className="mt-[var(--ds-space-4)] space-y-[var(--ds-space-4)]">
          {CASE_SHOWCASE_LIST.map((item) => (
            <article
              key={item.id}
              className="grid overflow-hidden rounded-[var(--ds-radius-card)] border lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-card)',
              }}
            >
              {/* 封面链接在 overflow-hidden 容器内，焦点环用 inset ring 才不会被父级裁掉 */}
              <a
                href={item.previewUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`打开「${item.title}」案例`}
                className="block overflow-hidden rounded-t-[var(--ds-radius-card)] border-b focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ds-border-focus)] focus-visible:outline-none lg:rounded-t-none lg:rounded-l-[var(--ds-radius-card)] lg:border-r lg:border-b-0"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <img src={item.cover} alt={`${item.title} 实景截图`} className="block w-full" />
              </a>
              <div className="flex min-w-0 flex-col justify-center gap-[var(--ds-space-3)] p-[var(--ds-space-5)]">
                <h3 className="font-semibold" style={{ fontSize: 'var(--ds-font-heading)' }}>
                  {item.title}
                </h3>
                <p
                  style={{
                    fontSize: 'var(--ds-font-body)',
                    lineHeight: 1.6,
                    color: 'var(--ds-text-muted)',
                  }}
                >
                  {item.intro}
                </p>
                <div className="flex flex-wrap items-center gap-x-[var(--ds-space-4)] gap-y-[var(--ds-space-2)]">
                  <Button
                    asChild
                    variant="outline"
                    className="rounded-[var(--ds-radius-control)]"
                    style={{ fontSize: 'var(--ds-font-body)' }}
                  >
                    <a
                      href={item.previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-[var(--ds-space-1)]"
                    >
                      打开案例
                      <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
                    </a>
                  </Button>
                  <a
                    href="#templates"
                    onClick={createDocLinkHandler(onNavigate, 'templates')}
                    className={TEXT_LINK_CLASS}
                    style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-subtle)' }}
                  >
                    全部作品
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 最近更新：真实导航行，不写发布日期与版本号 */}
      <section aria-labelledby="home-updates" className="mt-[var(--ds-space-10)]">
        <h2 className="font-semibold" id="home-updates" style={{ fontSize: 'var(--ds-font-heading)' }}>
          最近更新
        </h2>
        <ul className="mt-[var(--ds-space-4)]">
          {HOME_RECENT_UPDATES.map((entry) => {
            const hash = `#${entry.section}${entry.target ? `/${entry.target}` : ''}`;
            return (
              <li key={entry.id} className="border-t" style={{ borderColor: 'var(--ds-border-default)' }}>
                <a
                  href={hash}
                  onClick={createDocLinkHandler(onNavigate, entry.section, entry.target)}
                  className={`flex items-center justify-between gap-[var(--ds-space-3)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-3)] transition-colors hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
                >
                  <span className="min-w-0">
                    <span className="block font-medium" style={{ fontSize: 'var(--ds-font-body)' }}>
                      {entry.label}
                    </span>
                    <span
                      className="block"
                      style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-muted)' }}
                    >
                      {entry.note}
                    </span>
                  </span>
                  <ArrowRight
                    className="size-[var(--ds-space-4)] shrink-0"
                    style={{ color: 'var(--ds-text-muted)' }}
                    aria-hidden="true"
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
