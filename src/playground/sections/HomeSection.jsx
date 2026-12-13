import { useRef, useState } from 'react';
import { ArrowRight, ArrowUp, ArrowUpRight, Asterisk, Maximize2 } from 'lucide-react';
import { Button } from '../../design-system/primitives/index.js';
import { CASE_SHOWCASE_LIST } from '../../design-system/fixtures/template.fixtures.js';
import { HOME_RECENT_UPDATES } from '../../design-system/fixtures/home.fixtures.js';
import { createDocLinkHandler } from '../docLink.js';
import CasePreviewDialog from '../CasePreviewDialog.jsx';
import PaletteSculpture from '../PaletteSculpture.jsx';

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

const TEXT_LINK_CLASS = `inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-2)] font-medium transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`;

/** 等宽小标签：署名、序号、日期与「相关组件」共用一套排版。 */
const MONO_LABEL_STYLE = {
  fontFamily: 'var(--ds-font-mono)',
  fontSize: 'var(--ds-font-xs)',
  letterSpacing: '0.12em',
  color: 'var(--ds-text-muted)',
};

/** 精选、更新与页脚共用同一条分隔线与上下节奏。 */
const SECTION_CLASS =
  'mt-[var(--ds-space-8)] border-t pt-[var(--ds-space-6)] lg:mt-[var(--ds-space-10)] lg:pt-[var(--ds-space-7)]';

const FEATURED_RELATED_LABELS = ['SearchableSelect', 'CommandCombobox', 'MagicCard'];

const REPO_URL = 'https://github.com/Yuhome-wu/Timyu-ui';

/**
 * 分区标题：等宽序号 + 标题，右侧可选动作，两个分区与右侧链接共用同一行高。
 *
 * @param {Object} props
 * @param {string} props.id 标题 id（与分区 aria-labelledby 对应）
 * @param {string} props.index 两位序号
 * @param {string} props.title 分区名
 * @param {import('react').ReactNode} [props.action]
 */
function SectionHeading({ id, index, title, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-[var(--ds-space-4)] gap-y-[var(--ds-space-2)]">
      <h2
        className="flex items-baseline gap-[var(--ds-space-2)] font-semibold"
        id={id}
        style={{ fontSize: 'var(--ds-font-metric)' }}
      >
        <span aria-hidden="true" style={MONO_LABEL_STYLE}>
          {index} /
        </span>
        {title}
      </h2>
      {action}
    </div>
  );
}

/**
 * 首页：品牌首屏 + 精选作品 + 最近更新 + 页脚。
 * 水平留白与最大宽度由本板块负责（与顶栏同一版心），DocsLayout 只提供唯一的 main 包裹。
 *
 * @param {Object} props
 * @param {(section: string, target?: string) => void} [props.onNavigate] 站内跳转
 */
export default function HomeSection({ onNavigate }) {
  const [featured] = CASE_SHOWCASE_LIST;
  const [previewCase, setPreviewCase] = useState(null);
  const [coverFailed, setCoverFailed] = useState(false);
  const coverTriggerRef = useRef(null);

  const relatedComponents = featured
    ? FEATURED_RELATED_LABELS.map((label) =>
        featured.relatedComponents.find((item) => item.label === label)
      ).filter(Boolean)
    : [];

  const updateGroups = HOME_RECENT_UPDATES.reduce((groups, entry) => {
    const last = groups[groups.length - 1];
    if (last && last.date === entry.date) last.items.push(entry);
    else groups.push({ date: entry.date, items: [entry] });
    return groups;
  }, []);

  const handleBackToTop = () => {
    if (onNavigate) onNavigate('home');
    else window.scrollTo(0, 0);
  };

  return (
    <div className="mx-auto w-full max-w-[var(--ds-layout-max-width)] px-[var(--ds-space-4)] pt-[var(--ds-space-5)] pb-[var(--ds-space-8)] sm:px-[var(--ds-space-7)] lg:px-[var(--ds-space-8)] lg:pb-[var(--ds-space-10)]">
      <section className="grid items-center gap-[var(--ds-space-7)] md:grid-cols-2 lg:min-h-[calc(68vh_-_var(--ds-space-12)_-_var(--ds-space-5))] lg:gap-[var(--ds-space-12)]">
        <div className="min-w-0">
          <p className="flex items-center gap-[var(--ds-space-2)]" style={MONO_LABEL_STYLE}>
            <Asterisk className="size-[var(--ds-space-3)] shrink-0" aria-hidden="true" />
            TIMYU / DESIGN STUDIO
          </p>
          <h1
            className="mt-[var(--ds-space-3)] font-bold"
            style={{
              fontSize: 'var(--ds-font-display)',
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
            }}
          >
            TimYu&apos;ui
          </h1>
          <p
            className="mt-[var(--ds-space-4)] text-[length:var(--ds-font-heading)] sm:text-[length:var(--ds-font-metric)]"
            style={{ color: 'var(--ds-text-subtle)' }}
          >
            个人设计系统与前端交互实验室
          </p>
          <p
            className="mt-[var(--ds-space-3)]"
            style={{
              maxWidth: '32ch',
              fontSize: 'var(--ds-font-body)',
              lineHeight: 1.7,
              color: 'var(--ds-text-muted)',
            }}
          >
            我把项目里反复用到的组件、喜欢的配色和交互实验收在这里。
          </p>
          <div className="mt-[var(--ds-space-6)] flex flex-wrap items-center gap-x-[var(--ds-space-2)] gap-y-[var(--ds-space-3)] sm:gap-x-[var(--ds-space-4)]">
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

        <div className="flex min-w-0 items-center justify-center">
          <div className="w-full max-w-[min(100%,max(52vh,calc(var(--ds-space-12)*6)))]">
            <PaletteSculpture />
          </div>
        </div>
      </section>

      {featured ? (
        <section aria-labelledby="home-featured" className={SECTION_CLASS} style={{ borderColor: 'var(--ds-border-default)' }}>
          <SectionHeading
            id="home-featured"
            index="01"
            title="精选作品"
            action={
              <a
                href="#templates"
                onClick={createDocLinkHandler(onNavigate, 'templates')}
                className={TEXT_LINK_CLASS}
                style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-subtle)' }}
              >
                全部作品
                <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
              </a>
            }
          />

          <div className="mt-[var(--ds-space-6)] grid gap-[var(--ds-space-5)] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr] lg:gap-x-[var(--ds-space-8)]">
            <div className="min-w-0 lg:col-start-1 lg:row-start-1">
              <p style={MONO_LABEL_STYLE}>{featured.date}</p>
              <h3
                className="mt-[var(--ds-space-2)] font-semibold"
                style={{ fontSize: 'var(--ds-font-large)' }}
              >
                {featured.title}
              </h3>
            </div>

            <div
              className="order-2 min-w-0 rounded-[var(--ds-radius-card)] border p-[var(--ds-space-3)] sm:p-[var(--ds-space-5)] lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
                boxShadow:
                  '0 var(--ds-space-2) var(--ds-space-6) color-mix(in srgb, var(--ds-overlay-scrim) 10%, transparent)',
              }}
            >
              {coverFailed ? (
                <p
                  className="grid place-items-center rounded-[var(--ds-radius-inner)] border border-dashed px-[var(--ds-space-4)] py-[var(--ds-space-8)] text-center"
                  style={{
                    borderColor: 'var(--ds-border-default)',
                    backgroundColor: 'var(--ds-surface-card)',
                    fontSize: 'var(--ds-font-body)',
                    color: 'var(--ds-text-muted)',
                  }}
                >
                  预览图暂不可用，请用「打开案例」查看成品。
                </p>
              ) : (
                <button
                  type="button"
                  ref={coverTriggerRef}
                  onClick={() => setPreviewCase(featured)}
                  aria-label={`查看「${featured.title}」大图`}
                  className={`group relative block w-full cursor-pointer overflow-hidden rounded-[var(--ds-radius-inner)] border border-[var(--ds-border-default)] transition-colors motion-reduce:transition-none hover:border-[var(--ds-border-hover)] ${FOCUS_RING_CLASS}`}
                >
                  <img
                    src={featured.cover}
                    alt=""
                    onError={() => setCoverFailed(true)}
                    className="block aspect-[16/9] w-full object-cover object-top"
                  />
                  <span
                    className="absolute right-[var(--ds-space-3)] bottom-[var(--ds-space-3)] inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-pill)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] font-medium transition-colors motion-reduce:transition-none group-hover:border-[var(--ds-border-hover)] group-hover:bg-[var(--ds-surface-muted)]"
                    style={{
                      color: 'var(--ds-text-primary)',
                      fontSize: 'var(--ds-font-sm)',
                    }}
                  >
                    <Maximize2 className="size-[var(--ds-space-3)]" aria-hidden="true" />
                    查看大图
                  </span>
                </button>
              )}
            </div>

            <div className="order-3 min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start">
              <p
                style={{
                  fontSize: 'var(--ds-font-body)',
                  lineHeight: 1.75,
                  color: 'var(--ds-text-muted)',
                  textWrap: 'balance',
                }}
              >
                {featured.intro}
              </p>
              <div className="mt-[var(--ds-space-5)]">
                <Button
                  asChild
                  variant="outline"
                  className="rounded-[var(--ds-radius-pill)]"
                  style={{ fontSize: 'var(--ds-font-body)', height: 'var(--ds-space-10)' }}
                >
                  <a
                    href={featured.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-[var(--ds-space-1)]"
                  >
                    打开案例
                    <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
                  </a>
                </Button>
              </div>
              <div className="mt-[var(--ds-space-5)]">
                <p style={MONO_LABEL_STYLE}>相关组件</p>
                <ul className="mt-[var(--ds-space-2)] flex flex-col items-start gap-[var(--ds-space-1)]">
                  {relatedComponents.map((item) => (
                    <li key={item.label}>
                      <a
                        href={`#${item.section}/${item.target}`}
                        onClick={createDocLinkHandler(onNavigate, item.section, item.target)}
                        className={`inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-1)] py-[var(--ds-space-1)] font-medium transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
                        style={{ fontSize: 'var(--ds-font-body)' }}
                      >
                        {item.label}
                        <ArrowUpRight
                          className="size-[var(--ds-space-3)] shrink-0"
                          style={{ color: 'var(--ds-text-muted)' }}
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section
        aria-labelledby="home-updates"
        className={SECTION_CLASS}
        style={{ borderColor: 'var(--ds-border-default)' }}
      >
        <SectionHeading id="home-updates" index="02" title="最近更新" />
        <ul className="mt-[var(--ds-space-4)]">
          {updateGroups.map((group) => (
            <li
              key={group.date}
              className="grid gap-x-[var(--ds-space-5)] gap-y-[var(--ds-space-2)] border-t py-[var(--ds-space-3)] lg:grid-cols-[auto_minmax(0,1fr)]"
              style={{ borderColor: 'var(--ds-border-default)' }}
            >
              <p className="lg:pt-[var(--ds-space-2)]" style={MONO_LABEL_STYLE}>
                {group.date}
              </p>
              <ul className="min-w-0">
                {group.items.map((entry) => {
                  const hash = `#${entry.section}${entry.target ? `/${entry.target}` : ''}`;
                  return (
                    <li key={entry.id}>
                      <a
                        href={hash}
                        onClick={createDocLinkHandler(onNavigate, entry.section, entry.target)}
                        className={`grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-[var(--ds-space-4)] gap-y-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-2)] transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] lg:gap-x-[var(--ds-space-6)] ${FOCUS_RING_CLASS}`}
                      >
                        <span className="font-medium" style={{ fontSize: 'var(--ds-font-body)' }}>
                          {entry.label}
                        </span>
                        <span
                          className="col-start-1 row-start-2 lg:col-start-2 lg:row-start-1"
                          style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-muted)' }}
                        >
                          {entry.note}
                        </span>
                        <ArrowRight
                          className="col-start-2 row-start-1 size-[var(--ds-space-4)] shrink-0 lg:col-start-3"
                          style={{ color: 'var(--ds-text-muted)' }}
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <footer className={SECTION_CLASS} style={{ borderColor: 'var(--ds-border-default)' }}>
        <div className="flex flex-col gap-[var(--ds-space-3)] sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-[var(--ds-space-2)]" style={MONO_LABEL_STYLE}>
            <Asterisk className="size-[var(--ds-space-3)] shrink-0" aria-hidden="true" />
            TimYu&apos;ui
          </p>
          <div className="flex flex-wrap items-center gap-x-[var(--ds-space-2)] gap-y-[var(--ds-space-1)]">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className={TEXT_LINK_CLASS}
              style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-subtle)' }}
            >
              GitHub
              <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleBackToTop}
              className={`inline-flex cursor-pointer items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-2)] font-medium transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
              style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-subtle)' }}
            >
              <ArrowUp className="size-[var(--ds-space-3)]" aria-hidden="true" />
              回到顶部
            </button>
          </div>
        </div>
      </footer>

      <CasePreviewDialog
        item={previewCase}
        onClose={() => setPreviewCase(null)}
        triggerRef={coverTriggerRef}
      />
    </div>
  );
}
