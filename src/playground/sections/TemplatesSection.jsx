import { useState } from 'react';
import { ArrowUpRight, Expand } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../design-system/primitives/index.js';
import { CASE_SHOWCASE_LIST } from '../../design-system/fixtures/template.fixtures.js';
import { DOC_SECTIONS } from '../docSections.js';

const TEMPLATES_SECTION = DOC_SECTIONS.find((section) => section.id === 'templates');

export default function TemplatesSection() {
  const [previewCase, setPreviewCase] = useState(null);

  return (
    <div className="space-y-[var(--ds-space-5)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--ds-space-2)]">
        <h1
          className="font-bold tracking-tight"
          style={{ fontSize: 'var(--ds-font-metric)' }}
        >
          {TEMPLATES_SECTION.index}. {TEMPLATES_SECTION.label}
        </h1>
        {/* AI-NOTE: 每完成新案例在 template.fixtures.js 追加记录与截图封面即可自动上墙 */}
        <span
          className="rounded-[var(--ds-radius-pill)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] font-medium"
          style={{
            backgroundColor: 'var(--ds-accent-teal-soft)',
            color: 'var(--ds-text-subtle)',
            fontSize: 'var(--ds-font-xs)',
          }}
        >
          已收录 {CASE_SHOWCASE_LIST.length} 个真实案例
        </span>
      </div>

      {/* Real Cases Grid */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-[var(--ds-space-5)] lg:grid-cols-[repeat(2,minmax(0,1fr))]">
        {CASE_SHOWCASE_LIST.map((item) => (
          <article
            key={item.id}
            className="flex min-w-0 flex-col overflow-hidden rounded-[var(--ds-radius-card)] border transition-colors hover:border-[var(--ds-border-hover)]"
            style={{
              backgroundColor: 'var(--ds-surface-card)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            {/* Cover Image (clickable for full preview) */}
            <button
              type="button"
              onClick={() => setPreviewCase(item)}
              className="relative block w-full overflow-hidden border-b text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
              }}
            >
              <img
                src={item.cover}
                alt={`${item.title} 实景截图`}
                className="aspect-[16/11] w-full object-cover object-top"
              />
              <span
                className="absolute right-[var(--ds-space-3)] bottom-[var(--ds-space-3)] inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-pill)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] font-medium"
                style={{
                  backgroundColor: 'var(--ds-text-primary)',
                  color: 'var(--ds-text-inverse)',
                  fontSize: 'var(--ds-font-xs)',
                }}
              >
                <Expand className="size-[var(--ds-space-3)]" />
                查看大图
              </span>
            </button>

            {/* Case Details */}
            <div className="flex flex-1 flex-col justify-between p-[var(--ds-space-5)]">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-[var(--ds-space-2)]">
                  <span
                    className="rounded-[var(--ds-radius-pill)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] font-semibold"
                    style={{
                      backgroundColor: 'var(--ds-accent-blue-soft)',
                      color: 'var(--ds-accent-blue)',
                      fontFamily: 'var(--ds-font-mono)',
                      fontSize: 'var(--ds-font-xs)',
                    }}
                  >
                    {item.date}
                  </span>
                  <span
                    className="rounded-[var(--ds-radius-pill)] px-[var(--ds-space-2)] py-[var(--ds-space-1)]"
                    style={{
                      backgroundColor: 'var(--ds-surface-pill)',
                      color: 'var(--ds-text-subtle)',
                      fontSize: 'var(--ds-font-xs)',
                    }}
                  >
                    {item.status}
                  </span>
                </div>

                <h2
                  className="mt-[var(--ds-space-3)] font-semibold"
                  style={{ fontSize: 'var(--ds-font-heading)' }}
                >
                  {item.title}
                </h2>
                <p
                  className="mt-[var(--ds-space-2)]"
                  style={{
                    fontSize: 'var(--ds-font-sm)',
                    lineHeight: 1.6,
                    color: 'var(--ds-text-muted)',
                  }}
                >
                  {item.summary}
                </p>

                <div className="mt-[var(--ds-space-3)] flex flex-wrap gap-[var(--ds-space-2)]">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[var(--ds-radius-item)] border px-[var(--ds-space-2)] py-[var(--ds-space-1)]"
                      style={{
                        borderColor: 'var(--ds-border-default)',
                        backgroundColor: 'var(--ds-surface-soft)',
                        color: 'var(--ds-text-subtle)',
                        fontFamily: 'var(--ds-font-mono)',
                        fontSize: 'var(--ds-font-xs)',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className="mt-[var(--ds-space-4)] flex flex-wrap items-center justify-end gap-[var(--ds-space-2)] border-t pt-[var(--ds-space-4)]"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                {item.previewUrl ? (
                  <Button
                    size="sm"
                    asChild
                    className="rounded-[var(--ds-radius-control)]"
                    style={{ fontSize: 'var(--ds-font-sm)' }}
                  >
                    <a
                      href={item.previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-[var(--ds-space-1)]"
                    >
                      <span>打开案例</span>
                      <ArrowUpRight className="size-[var(--ds-space-3)]" />
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Fullscreen Screenshot Lightbox Dialog */}
      <Dialog open={Boolean(previewCase)} onOpenChange={(open) => !open && setPreviewCase(null)}>
        <DialogContent className="sm:max-w-[var(--ds-layout-max-width)] p-[var(--ds-space-4)]">
          {previewCase ? (
            <>
              <DialogHeader>
                <DialogTitle style={{ fontSize: 'var(--ds-font-heading)' }}>
                  {previewCase.date} · {previewCase.title}
                </DialogTitle>
                <DialogDescription style={{ fontSize: 'var(--ds-font-sm)' }}>
                  {previewCase.summary}
                </DialogDescription>
              </DialogHeader>
              <div
                className="max-h-[75vh] overflow-auto rounded-[var(--ds-radius-inner)] border"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <img
                  src={previewCase.cover}
                  alt={`${previewCase.title} 高清预览`}
                  className="w-full"
                />
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
