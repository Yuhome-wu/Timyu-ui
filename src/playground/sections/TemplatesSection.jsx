import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2 } from 'lucide-react';
import { Button } from '../../design-system/primitives/index.js';
import { CASE_SHOWCASE_LIST } from '../../design-system/fixtures/template.fixtures.js';
import { createDocLinkHandler } from '../docLink.js';
import CasePreviewDialog from '../CasePreviewDialog.jsx';
import CrystalStage from '../CrystalStage.jsx';

/** @typedef {import('../../design-system/fixtures/caseShowcase.fixtures.js').CaseShowcaseData & { cover: string }} CaseShowcaseItem */

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

const MONO_LABEL_STYLE = {
  fontFamily: 'var(--ds-font-mono)',
  fontSize: 'var(--ds-font-xs)',
  letterSpacing: '0.08em',
  color: 'var(--ds-text-muted)',
};

/** 资产去向宽屏三列共享同一列轨：结论列固定宽度，避免各行「理由」起点错位。 */
const ASSET_GRID_CLASS =
  'md:grid-cols-[minmax(0,1fr)_calc(var(--ds-space-12)*2)_minmax(0,2fr)] md:gap-x-[var(--ds-space-6)]';

const REVIEW_FIELDS = [
  { key: 'challenge', label: '难点' },
  { key: 'decision', label: '选择' },
  { key: 'limit', label: '边界' },
];

const VERDICT_STYLES = {
  复用: {
    backgroundColor: 'var(--ds-status-success-bg)',
    borderColor: 'var(--ds-status-success-border)',
    color: 'var(--ds-status-success-text)',
  },
  实验: {
    backgroundColor: 'var(--ds-status-warning-bg)',
    borderColor: 'var(--ds-status-warning-border)',
    color: 'var(--ds-status-warning-text)',
  },
  仅限案例: {
    backgroundColor: 'var(--ds-surface-soft)',
    borderColor: 'var(--ds-border-default)',
    color: 'var(--ds-text-subtle)',
  },
};

/**
 * 作品索引条目：封面、标题与「查看复盘」共用单个原生复盘链接，短名称避免朗读日期与简介；
 * 「打开案例」并排在同一动作基线上且位于独立叠层，不嵌套、不被覆盖。
 *
 * @param {Object} props
 * @param {CaseShowcaseItem} props.item
 * @param {boolean} props.coverFailed
 * @param {(item: CaseShowcaseItem) => void} props.onCoverError
 * @param {(section: string, target?: string) => void} [props.onNavigate]
 */
function CasePortfolioEntry({ item, coverFailed, onCoverError, onNavigate }) {
  const isCenteredArtwork = item.experiment === 'crystal';
  const hasCover = Boolean(item.cover) && !coverFailed;
  const meta = `${item.kind} · ${item.date}`;
  const detailHref = `#templates/${item.id}`;
  // 晶球居中构图用近方形画幅，仪表盘聚焦上半部用横向画幅与内衬留白
  const frameAspectClass = isCenteredArtwork
    ? 'aspect-[4/3] md:aspect-square'
    : 'aspect-[16/10]';

  return (
    <article className="isolate relative flex min-w-0 flex-col [&:has([data-case-primary]:hover)_[data-case-frame]]:border-[var(--ds-border-hover)] motion-safe:[&:has([data-case-primary]:hover)_[data-case-img]]:scale-[1.015]">
      <div
        data-case-frame=""
        className={`overflow-hidden rounded-[var(--ds-radius-card)] border border-[var(--ds-border-default)] transition-colors motion-reduce:transition-none ${
          isCenteredArtwork ? '' : 'p-[var(--ds-space-2)] sm:p-[var(--ds-space-3)]'
        }`}
        style={{ backgroundColor: 'var(--ds-surface-soft)' }}
      >
        {hasCover ? (
          <div
            className={`overflow-hidden ${
              isCenteredArtwork
                ? ''
                : 'rounded-[var(--ds-radius-inner)] border border-[var(--ds-border-default)]'
            }`}
            style={{ backgroundColor: 'var(--ds-surface-card)' }}
          >
            <img
              data-case-img=""
              src={item.cover}
              alt=""
              loading="lazy"
              onError={() => onCoverError(item)}
              className={`block w-full object-cover motion-safe:transition-transform motion-safe:duration-[var(--ds-duration-enter)] motion-safe:ease-out ${frameAspectClass} ${
                isCenteredArtwork ? 'object-center' : 'object-top'
              }`}
            />
          </div>
        ) : (
          <div
            className={`flex items-center justify-center px-[var(--ds-space-5)] py-[var(--ds-space-6)] text-center ${frameAspectClass} ${
              isCenteredArtwork
                ? ''
                : 'rounded-[var(--ds-radius-inner)] border border-dashed'
            }`}
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-card)',
            }}
          >
            <span
              className="font-medium"
              style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-muted)' }}
            >
              封面暂不可用
            </span>
          </div>
        )}
      </div>

      <div className="mt-[var(--ds-space-4)] min-w-0 space-y-[var(--ds-space-2)]">
        <p style={MONO_LABEL_STYLE}>{meta}</p>
        <h2
          className="font-semibold tracking-tight break-words"
          style={{
            fontSize: 'var(--ds-font-metric)',
            lineHeight: 1.25,
            color: 'var(--ds-text-primary)',
          }}
        >
          {item.title}
        </h2>
        <p
          className="text-pretty break-words"
          style={{
            fontSize: 'var(--ds-font-body)',
            lineHeight: 1.7,
            color: 'var(--ds-text-muted)',
            maxWidth: '54ch',
          }}
        >
          {item.intro}
        </p>
      </div>

      <div className="mt-[var(--ds-space-4)] flex flex-wrap items-center gap-[var(--ds-space-2)]">
        <Button
          asChild
          size="sm"
          variant="secondary"
          className={`group rounded-[var(--ds-radius-pill)] ${FOCUS_RING_CLASS}`}
          style={{ fontSize: 'var(--ds-font-sm)' }}
        >
          <a
            data-case-primary=""
            href={detailHref}
            onClick={createDocLinkHandler(onNavigate, 'templates', item.id)}
            aria-label={`${item.title} · 查看复盘`}
            className="inline-flex items-center gap-[var(--ds-space-1)] after:absolute after:inset-0 after:z-0 after:content-['']"
          >
            <span>查看复盘</span>
            <ArrowRight
              className="size-[var(--ds-space-3)] shrink-0 motion-safe:transition-transform motion-safe:duration-[var(--ds-duration-fast)] motion-safe:group-hover:translate-x-[var(--ds-space-1)]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </a>
        </Button>

        {item.previewUrl ? (
          <Button
            asChild
            size="sm"
            variant="outline"
            className={`relative z-10 rounded-[var(--ds-radius-pill)] ${FOCUS_RING_CLASS}`}
            style={{ fontSize: 'var(--ds-font-sm)' }}
          >
            <a
              href={item.previewUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${item.title} · 打开案例`}
              className="inline-flex items-center gap-[var(--ds-space-1)]"
            >
              <span>打开案例</span>
              <ArrowUpRight className="size-[var(--ds-space-3)] shrink-0" aria-hidden="true" />
            </a>
          </Button>
        ) : null}
      </div>
    </article>
  );
}

/**
 * 单件作品独立复盘视图：以留白与细分隔线组织设计复盘、资产去向与关联组件。
 *
 * @param {Object} props
 * @param {CaseShowcaseItem} props.item
 * @param {boolean} props.coverFailed
 * @param {(item: CaseShowcaseItem) => void} props.onCoverError
 * @param {(item: CaseShowcaseItem) => void} props.onOpenPreview
 * @param {import('react').RefObject<HTMLButtonElement | null>} props.previewTriggerRef
 * @param {(section: string, target?: string) => void} [props.onNavigate]
 */
function CaseReviewDetail({
  item,
  coverFailed,
  onCoverError,
  onOpenPreview,
  previewTriggerRef,
  onNavigate,
}) {
  const isCrystal = item.experiment === 'crystal';
  const hasCover = Boolean(item.cover) && !coverFailed;
  const meta = `${item.kind} · ${item.date}`;

  return (
    <article className="min-w-0 space-y-[var(--ds-space-8)]">
      <nav aria-label="作品导航">
        <a
          href="#templates"
          onClick={createDocLinkHandler(onNavigate, 'templates')}
          className={`inline-flex min-h-[var(--ds-space-8)] items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] font-medium text-[var(--ds-text-muted)] transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] hover:text-[var(--ds-text-primary)] ${FOCUS_RING_CLASS}`}
          style={{ fontSize: 'var(--ds-font-sm)' }}
        >
          <ArrowLeft className="size-[var(--ds-space-4)] shrink-0" strokeWidth={1.7} aria-hidden="true" />
          <span>全部作品</span>
        </a>
      </nav>

      <header className="min-w-0 space-y-[var(--ds-space-4)]">
        <div className="flex flex-wrap items-end justify-between gap-x-[var(--ds-space-6)] gap-y-[var(--ds-space-4)]">
          <div className="min-w-0 space-y-[var(--ds-space-2)]">
            <p style={MONO_LABEL_STYLE}>{meta}</p>
            <h1
              tabIndex={-1}
              className={`w-fit max-w-full rounded-[var(--ds-radius-item)] font-bold tracking-tight break-words ${FOCUS_RING_CLASS}`}
              style={{ fontSize: 'var(--ds-font-large)', color: 'var(--ds-text-primary)' }}
            >
              {item.title}
            </h1>
          </div>

          {item.previewUrl ? (
            <Button
              asChild
              className={`rounded-[var(--ds-radius-pill)] ${FOCUS_RING_CLASS}`}
              style={{
                fontSize: 'var(--ds-font-sm)',
                height: 'var(--ds-space-10)',
                paddingInline: 'var(--ds-space-4)',
              }}
            >
              <a
                href={item.previewUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${item.title} · 打开案例`}
                className="inline-flex items-center gap-[var(--ds-space-1)]"
              >
                <span>打开案例</span>
                <ArrowUpRight className="size-[var(--ds-space-4)] shrink-0" aria-hidden="true" />
              </a>
            </Button>
          ) : null}
        </div>

        <p
          className="text-pretty break-words"
          style={{
            fontSize: 'var(--ds-font-body)',
            lineHeight: 1.75,
            color: 'var(--ds-text-subtle)',
            maxWidth: '58ch',
          }}
        >
          {item.intro}
        </p>
      </header>

      {/* 胶片与展示位：晶球挂载独立实验舞台，其余作品展示可放大复核的真实封面 */}
      <section aria-label={isCrystal ? `${item.title} 交互舞台` : `${item.title} 作品画面`} className="min-w-0">
        {isCrystal ? (
          <CrystalStage cover={item.cover} />
        ) : hasCover ? (
          <div
            className="rounded-[var(--ds-radius-card)] border p-[var(--ds-space-2)] sm:p-[var(--ds-space-4)]"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-soft)',
            }}
          >
            <button
              type="button"
              ref={previewTriggerRef}
              onClick={() => onOpenPreview(item)}
              aria-label={`查看「${item.title}」原图`}
              className={`group relative block w-full cursor-pointer overflow-hidden rounded-[var(--ds-radius-inner)] border border-[var(--ds-border-default)] transition-colors motion-reduce:transition-none hover:border-[var(--ds-border-hover)] ${FOCUS_RING_CLASS}`}
              style={{ backgroundColor: 'var(--ds-surface-card)' }}
            >
              <img
                src={item.cover}
                alt=""
                onError={() => onCoverError(item)}
                className="block aspect-[16/10] w-full object-cover object-top"
              />
              <span
                className="absolute right-[var(--ds-space-3)] bottom-[var(--ds-space-3)] inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-pill)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] font-medium transition-colors motion-reduce:transition-none group-hover:border-[var(--ds-border-hover)] group-hover:bg-[var(--ds-surface-hover)]"
                style={{
                  color: 'var(--ds-text-primary)',
                  fontSize: 'var(--ds-font-sm)',
                }}
              >
                <Maximize2 className="size-[var(--ds-space-3)] shrink-0" aria-hidden="true" />
                <span>查看原图</span>
              </span>
            </button>
          </div>
        ) : (
          <p
            className="rounded-[var(--ds-radius-card)] border border-dashed px-[var(--ds-space-5)] py-[var(--ds-space-8)] text-center break-words"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-soft)',
              fontSize: 'var(--ds-font-body)',
              lineHeight: 1.7,
              color: 'var(--ds-text-muted)',
            }}
          >
            {item.previewUrl
              ? '封面图暂不可用，可直接通过「打开案例」访问成品，以下复盘记录仍可完整阅读。'
              : '封面图暂不可用，以下复盘记录仍可完整阅读。'}
          </p>
        )}
      </section>

      <section
        aria-labelledby="case-review-heading"
        className="min-w-0 space-y-[var(--ds-space-5)] border-t pt-[var(--ds-space-7)]"
        style={{ borderColor: 'var(--ds-border-default)' }}
      >
        <h2
          id="case-review-heading"
          className="font-semibold"
          style={{ fontSize: 'var(--ds-font-heading)', color: 'var(--ds-text-primary)' }}
        >
          设计复盘
        </h2>
        <dl className="grid grid-cols-1 gap-x-[var(--ds-space-8)] gap-y-[var(--ds-space-5)] md:grid-cols-3">
          {REVIEW_FIELDS.map(({ key, label }) => (
            <div
              key={key}
              className="min-w-0 space-y-[var(--ds-space-2)] border-t pt-[var(--ds-space-3)]"
              style={{ borderColor: 'var(--ds-border-default)' }}
            >
              <dt style={MONO_LABEL_STYLE}>{label}</dt>
              <dd
                className="text-pretty break-words"
                style={{
                  fontSize: 'var(--ds-font-body)',
                  lineHeight: 1.75,
                  color: 'var(--ds-text-primary)',
                }}
              >
                {item.review[key]}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {item.assets.length > 0 ? (
        <section
          aria-labelledby="case-assets-heading"
          className="min-w-0 space-y-[var(--ds-space-4)] border-t pt-[var(--ds-space-7)]"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <h2
            id="case-assets-heading"
            className="font-semibold"
            style={{ fontSize: 'var(--ds-font-heading)', color: 'var(--ds-text-primary)' }}
          >
            资产去向
          </h2>

          <div className="min-w-0">
            <div
              aria-hidden="true"
              className={`hidden pb-[var(--ds-space-2)] md:grid ${ASSET_GRID_CLASS}`}
              style={MONO_LABEL_STYLE}
            >
              <span>资产</span>
              <span>结论</span>
              <span>理由</span>
            </div>

            <ul className="min-w-0">
              {item.assets.map((asset) => (
                <li
                  key={asset.name}
                  className={`grid grid-cols-1 gap-y-[var(--ds-space-2)] border-t py-[var(--ds-space-4)] md:items-baseline ${ASSET_GRID_CLASS}`}
                  style={{ borderColor: 'var(--ds-border-default)' }}
                >
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-[var(--ds-space-2)] md:contents">
                    <span
                      className="min-w-0 font-medium break-words"
                      style={{
                        fontSize: 'var(--ds-font-body)',
                        color: 'var(--ds-text-primary)',
                      }}
                    >
                      {asset.name}
                    </span>
                    <span
                      className="inline-flex w-fit shrink-0 items-center justify-self-start rounded-[var(--ds-radius-pill)] border px-[var(--ds-space-2)] py-[var(--ds-space-1)] font-medium whitespace-nowrap"
                      style={{
                        ...(VERDICT_STYLES[asset.verdict] ?? VERDICT_STYLES.仅限案例),
                        fontSize: 'var(--ds-font-xs)',
                        lineHeight: 1.2,
                      }}
                    >
                      {asset.verdict}
                    </span>
                  </div>
                  <p
                    className="min-w-0 text-pretty break-words"
                    style={{
                      fontSize: 'var(--ds-font-body)',
                      lineHeight: 1.65,
                      color: 'var(--ds-text-muted)',
                    }}
                  >
                    {asset.reason}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {item.relatedComponents.length > 0 ? (
        <section
          aria-labelledby="case-related-heading"
          className="min-w-0 space-y-[var(--ds-space-4)] border-t pt-[var(--ds-space-7)]"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <h2
            id="case-related-heading"
            className="font-semibold"
            style={{ fontSize: 'var(--ds-font-heading)', color: 'var(--ds-text-primary)' }}
          >
            关联组件
          </h2>
          <ul className="flex min-w-0 flex-wrap gap-[var(--ds-space-2)]">
            {item.relatedComponents.map((entry) => {
              const href = `#${entry.section}${entry.target ? `/${entry.target}` : ''}`;
              return (
                <li key={`${entry.section}/${entry.target}/${entry.label}`} className="max-w-full">
                  <a
                    href={href}
                    onClick={createDocLinkHandler(onNavigate, entry.section, entry.target || '')}
                    className={`inline-flex min-h-[var(--ds-space-8)] max-w-full items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-pill)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] font-medium transition-colors motion-reduce:transition-none hover:border-[var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
                    style={{
                      fontSize: 'var(--ds-font-sm)',
                      color: 'var(--ds-text-primary)',
                    }}
                  >
                    <span className="break-words">{entry.label}</span>
                    <ArrowUpRight
                      className="size-[var(--ds-space-3)] shrink-0"
                      style={{ color: 'var(--ds-text-muted)' }}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <footer
        aria-label="来源与许可"
        className="min-w-0 border-t pt-[var(--ds-space-6)]"
        style={{ borderColor: 'var(--ds-border-default)' }}
      >
        <dl className="grid grid-cols-1 gap-x-[var(--ds-space-8)] gap-y-[var(--ds-space-4)] sm:grid-cols-2">
          <div className="min-w-0 space-y-[var(--ds-space-1)]">
            <dt style={MONO_LABEL_STYLE}>来源</dt>
            <dd
              className="break-words"
              style={{
                fontSize: 'var(--ds-font-sm)',
                lineHeight: 1.65,
                color: 'var(--ds-text-subtle)',
              }}
            >
              {item.source}
            </dd>
          </div>
          <div className="min-w-0 space-y-[var(--ds-space-1)]">
            <dt style={MONO_LABEL_STYLE}>许可</dt>
            <dd
              className="break-words"
              style={{
                fontSize: 'var(--ds-font-sm)',
                lineHeight: 1.65,
                color: 'var(--ds-text-subtle)',
              }}
            >
              {item.license}
            </dd>
          </div>
        </dl>
      </footer>
    </article>
  );
}

/**
 * 作品集与单件复盘板块（`#templates` / `#templates/<id>`）。
 *
 * - 无 `target` 或未知 `target` 回落作品索引；
 * - 命中作品 id 时独立渲染设计复盘、资产去向与关联组件；
 * - 封面查看器复用 `CasePreviewDialog` 并在关闭时归还焦点。
 *
 * @param {Object} props
 * @param {string} [props.target=''] 当前路由子目标（空或作品 id）
 * @param {(section: string, target?: string) => void} [props.onNavigate] 站内跳转回调
 */
export default function TemplatesSection({ target = '', onNavigate }) {
  const [previewCase, setPreviewCase] = useState(null);
  const [failedCovers, setFailedCovers] = useState(() => new Set());
  const previewTriggerRef = useRef(null);

  const activeCase = target
    ? CASE_SHOWCASE_LIST.find((entry) => entry.id === target) ?? null
    : null;

  useEffect(() => {
    setPreviewCase(null);
  }, [activeCase?.id]);

  const handleCoverError = (item) => {
    const key = `${item.id}:${item.cover}`;
    setFailedCovers((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  const isCoverFailed = (item) => failedCovers.has(`${item.id}:${item.cover}`);

  if (activeCase) {
    return (
      <>
        <CaseReviewDetail
          item={activeCase}
          coverFailed={isCoverFailed(activeCase)}
          onCoverError={handleCoverError}
          onOpenPreview={(item) => setPreviewCase(item)}
          previewTriggerRef={previewTriggerRef}
          onNavigate={onNavigate}
        />
        <CasePreviewDialog
          item={previewCase}
          onClose={() => setPreviewCase(null)}
          triggerRef={previewTriggerRef}
        />
      </>
    );
  }

  return (
    <div className="min-w-0 space-y-[var(--ds-space-8)]">
      <header className="min-w-0 space-y-[var(--ds-space-2)]">
        <h1
          tabIndex={-1}
          className={`w-fit max-w-full rounded-[var(--ds-radius-item)] font-bold tracking-tight break-words ${FOCUS_RING_CLASS}`}
          style={{ fontSize: 'var(--ds-font-large)', color: 'var(--ds-text-primary)' }}
        >
          作品
        </h1>
        <p
          className="text-pretty break-words"
          style={{
            fontSize: 'var(--ds-font-body)',
            lineHeight: 1.7,
            color: 'var(--ds-text-subtle)',
            maxWidth: '48ch',
          }}
        >
          看成品，读设计取舍，找可复用的细节。
        </p>
      </header>

      {CASE_SHOWCASE_LIST.length === 0 ? (
        <p
          className="rounded-[var(--ds-radius-card)] border border-dashed px-[var(--ds-space-5)] py-[var(--ds-space-10)] text-center"
          style={{
            borderColor: 'var(--ds-border-default)',
            backgroundColor: 'var(--ds-surface-soft)',
            fontSize: 'var(--ds-font-body)',
            color: 'var(--ds-text-muted)',
          }}
        >
          暂未收录作品。
        </p>
      ) : (
        <div className="grid grid-cols-1 items-start gap-x-[var(--ds-space-8)] gap-y-[var(--ds-space-10)] md:grid-cols-[minmax(0,1.38fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)] xl:gap-x-[var(--ds-space-10)]">
          {CASE_SHOWCASE_LIST.map((item) => (
            <CasePortfolioEntry
              key={item.id}
              item={item}
              coverFailed={isCoverFailed(item)}
              onCoverError={handleCoverError}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
