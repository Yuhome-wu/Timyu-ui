import { useState } from 'react';
import { ArrowUpRight, Expand, FolderOpen, Plus } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../design-system/primitives/index.js';
import { CASE_SHOWCASE_LIST } from '../../design-system/fixtures/template.fixtures.js';

export default function TemplatesSection() {
  const [previewCase, setPreviewCase] = useState(null);

  return (
    <div className="space-y-6">
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold">11. 参考案例</h1>
            <p className="mt-1.5 text-xs leading-[1.6]" style={{ color: 'var(--ds-text-muted)' }}>
              集中展示基于本设计系统沉淀的真实页面案例。每完成一个新案例，在{' '}
              <code style={{ fontFamily: 'var(--ds-font-mono)' }}>template.fixtures.js</code>{' '}
              中追加一条记录与截图封面即可自动上墙。
            </p>
          </div>
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--ds-accent-teal-soft)',
              color: 'var(--ds-accent-teal)',
            }}
          >
            已收录 {CASE_SHOWCASE_LIST.length} 个真实案例
          </span>
        </div>
      </div>

      {/* Real Cases Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        {CASE_SHOWCASE_LIST.map((item) => (
          <article
            key={item.id}
            className="flex flex-col overflow-hidden rounded-[var(--ds-radius-card)] border transition-[border-color,box-shadow] duration-150 hover:border-[var(--ds-border-hover)] hover:shadow-[var(--ds-shadow-card-hover)]"
            style={{
              backgroundColor: 'var(--ds-surface-card)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            {/* Cover Image (clickable for full preview) */}
            <button
              type="button"
              onClick={() => setPreviewCase(item)}
              className="group relative block w-full overflow-hidden border-b text-left cursor-pointer"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
              }}
            >
              <img
                src={item.cover}
                alt={`${item.title} 实景截图`}
                className="aspect-[16/11] w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.01]"
              />
              <span
                className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium opacity-90 shadow-xs transition-opacity group-hover:opacity-100"
                style={{
                  backgroundColor: 'rgba(24, 24, 27, 0.82)',
                  color: '#ffffff',
                }}
              >
                <Expand className="size-3" />
                查看大图
              </span>
            </button>

            {/* Case Details */}
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--ds-accent-blue-soft)',
                      color: 'var(--ds-accent-blue)',
                      fontFamily: 'var(--ds-font-mono)',
                    }}
                  >
                    {item.date}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px]"
                    style={{
                      backgroundColor: 'var(--ds-surface-pill)',
                      color: 'var(--ds-text-subtle)',
                    }}
                  >
                    {item.status}
                  </span>
                </div>

                <h2 className="mt-2.5 text-base font-semibold">{item.title}</h2>
                <p
                  className="mt-1.5 text-xs leading-[1.6]"
                  style={{ color: 'var(--ds-text-muted)' }}
                >
                  {item.summary}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border px-2 py-0.5 text-[11px]"
                      style={{
                        borderColor: 'var(--ds-border-default)',
                        backgroundColor: 'var(--ds-surface-soft)',
                        color: 'var(--ds-text-subtle)',
                        fontFamily: 'var(--ds-font-mono)',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <span
                  className="inline-flex items-center gap-1.5 text-[11px]"
                  style={{
                    color: 'var(--ds-text-muted)',
                    fontFamily: 'var(--ds-font-mono)',
                  }}
                >
                  <FolderOpen className="size-3.5" />
                  {item.directory}
                </span>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => setPreviewCase(item)}
                  >
                    查看截图
                  </Button>
                  {item.previewUrl ? (
                    <Button size="sm" asChild className="h-7 text-xs">
                      <a
                        href={item.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1"
                      >
                        <span>打开本地预览</span>
                        <ArrowUpRight className="size-3" />
                      </a>
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          </article>
        ))}

        {/* Placeholder Card for Next Case */}
        <div
          className="flex min-h-[340px] flex-col items-center justify-center rounded-[var(--ds-radius-card)] border border-dashed p-6 text-center"
          style={{
            borderColor: 'var(--ds-border-hover)',
            backgroundColor: 'var(--ds-surface-soft)',
          }}
        >
          <span
            className="grid size-10 place-items-center rounded-full border bg-[var(--ds-surface-card)]"
            style={{
              borderColor: 'var(--ds-border-default)',
              color: 'var(--ds-text-muted)',
            }}
          >
            <Plus className="size-5" />
          </span>
          <h3 className="mt-3 text-sm font-semibold">等待下一个真实案例</h3>
          <p
            className="mt-1.5 max-w-xs text-xs leading-[1.6]"
            style={{ color: 'var(--ds-text-muted)' }}
          >
            在案例底座目录下完成新页面（如 <code style={{ fontFamily: 'var(--ds-font-mono)' }}>2026.12.8</code>）后，将实景截图放入{' '}
            <code style={{ fontFamily: 'var(--ds-font-mono)' }}>src/assets/cases/</code>{' '}
            并在 <code style={{ fontFamily: 'var(--ds-font-mono)' }}>CASE_SHOWCASE_LIST</code> 追加一条记录即可展示。
          </p>
        </div>
      </div>

      {/* Fullscreen Screenshot Lightbox Dialog */}
      <Dialog open={Boolean(previewCase)} onOpenChange={(open) => !open && setPreviewCase(null)}>
        <DialogContent className="max-w-5xl p-4">
          {previewCase ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">
                  {previewCase.date} · {previewCase.title}
                </DialogTitle>
                <DialogDescription className="text-xs">
                  目录：{previewCase.directory}
                  {previewCase.runHint ? ` ｜ 启动命令：${previewCase.runHint}` : ''}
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
