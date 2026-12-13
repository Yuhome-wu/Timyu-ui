import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '../design-system/primitives/index.js';

/**
 * 真实案例截图查看器（复用 primitives 的 Dialog）。
 *
 * 弹窗高度锁定在视口内：头部标题与按钮、底部说明固定，中部为可局部横纵滚动的图像区。
 * 「查看原图」按原始像素宽度展示（超出时横向与纵向滚动），
 * 「适应窗口」把整图按自然比例缩进可视区并居中。
 *
 * @param {Object} props
 * @param {{ id: string, date: string, title: string, cover: string } | null} props.item 当前案例，null 表示关闭
 * @param {() => void} props.onClose 关闭回调
 * @param {{ current: HTMLElement | null }} props.triggerRef 触发按钮，关闭时归还焦点
 */
export default function CasePreviewDialog({ item, onClose, triggerRef }) {
  const [fitToWindow, setFitToWindow] = useState(false);
  const regionRef = useRef(null);
  const itemId = item?.id ?? '';

  // 每次打开新案例都回到「查看原图」的默认可读尺寸
  useEffect(() => {
    setFitToWindow(false);
  }, [itemId]);

  // 切换缩放方式后把滚动位置复位，避免沿用上一态的偏移
  useEffect(() => {
    regionRef.current?.scrollTo({ top: 0, left: 0 });
  }, [fitToWindow, itemId]);

  return (
    <Dialog
      open={Boolean(item)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="flex h-[85vh] flex-col gap-[var(--ds-space-3)] p-[var(--ds-space-4)]"
        style={{ maxWidth: 'min(calc(100vw - var(--ds-space-8)), var(--ds-layout-max-width))' }}
        onCloseAutoFocus={(event) => {
          // 显式把焦点还给触发按钮，而不是依赖浏览器默认落点
          event.preventDefault();
          triggerRef?.current?.focus?.();
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-[var(--ds-space-2)]">
          <DialogTitle className="min-w-0" style={{ fontSize: 'var(--ds-font-heading)' }}>
            {item ? `${item.date} · ${item.title}` : '案例截图'}
          </DialogTitle>
          <div
            role="group"
            aria-label="截图缩放方式"
            className="flex min-w-0 flex-wrap items-center gap-[var(--ds-space-1)]"
          >
            <Button
              size="sm"
              variant={fitToWindow ? 'secondary' : 'outline'}
              aria-pressed={fitToWindow}
              onClick={() => setFitToWindow(true)}
            >
              <Minimize2
                className="hidden size-[var(--ds-space-3)] sm:block"
                aria-hidden="true"
              />
              适应窗口
            </Button>
            <Button
              size="sm"
              variant={fitToWindow ? 'outline' : 'secondary'}
              aria-pressed={!fitToWindow}
              onClick={() => setFitToWindow(false)}
            >
              <Maximize2
                className="hidden size-[var(--ds-space-3)] sm:block"
                aria-hidden="true"
              />
              查看原图
            </Button>
            <DialogClose asChild>
              <Button size="sm" variant="outline">
                关闭
              </Button>
            </DialogClose>
          </div>
        </div>

        <div
          ref={regionRef}
          role="region"
          tabIndex={0}
          aria-label={item ? `${item.title} 截图，可横向与纵向滚动` : '案例截图'}
          className={`min-h-0 flex-1 overflow-auto rounded-[var(--ds-radius-inner)] border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] ${
            fitToWindow ? 'flex items-center justify-center' : ''
          }`}
          style={{
            borderColor: 'var(--ds-border-default)',
            backgroundColor: 'var(--ds-surface-soft)',
          }}
        >
          {item ? (
            <img
              src={item.cover}
              alt={`${item.title} 实景截图`}
              className={
                fitToWindow
                  ? 'block h-auto max-h-full max-w-full object-contain'
                  : 'block h-auto max-w-none'
              }
            />
          ) : null}
        </div>

        {item ? (
          <p
            className="text-[length:var(--ds-font-xs)]"
            style={{ color: 'var(--ds-text-muted)' }}
          >
            {fitToWindow ? '已缩放到适应窗口。' : '按原始像素显示，可横向与纵向滚动。'}
          </p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
