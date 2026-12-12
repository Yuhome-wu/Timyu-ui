import { useId, useRef, useState } from 'react';
import { Code2 } from 'lucide-react';
import { Check as CheckData, Copy as CopyData } from 'lucide';
import MorphIcon from '@/components/MorphIcon';
import { dsFeedbackToast } from '../design-system/patterns/CursorFeedbackToast.jsx';

/**
 * Minimal UI Library Showcase Card.
 *
 * NOTE FOR AI AGENTS:
 * `description`, `usage`, and `params` props are intentionally preserved on call sites
 * as machine-readable design specifications and guardrails for AI reference, while hidden
 * from the visual gallery UI to keep the showcase clean and distraction-free.
 *
 * @param {Object} props
 * @param {string} props.title
 * @param {string} [props.docId] 子目标锚点标识（配合 `#patterns/<docId>` 深链接定位）
 * @param {string} [props.description] AI-readable spec note (hidden in UI)
 * @param {import('react').ReactNode} [props.controls]
 * @param {import('react').ReactNode} props.children
 * @param {string[]} [props.usage] AI-readable usage rules (hidden in UI)
 * @param {Array<{ param: string, value: string, note?: string }>} [props.params] AI-readable token params (hidden in UI)
 * @param {string} [props.code]
 */
export default function ComponentPreviewBox({
  title,
  docId,
  controls,
  children,
  code = '',
}) {
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const codeId = useId();
  const codeRef = useRef(null);

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      dsFeedbackToast.success('代码已复制');
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // 剪贴板不可用时选中代码文本，键盘与鼠标都能直接手动复制
      const node = codeRef.current;
      if (node) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        node.focus({ preventScroll: true });
      }
      dsFeedbackToast.info('当前环境不支持剪贴板写入，代码已选中，请手动复制');
    }
  };

  return (
    <section
      data-doc-id={docId}
      className="overflow-hidden rounded-[var(--ds-radius-card)] border"
      style={{
        backgroundColor: 'var(--ds-surface-card)',
        borderColor: 'var(--ds-border-default)',
      }}
    >
      {/* Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-[var(--ds-space-3)] border-b px-[var(--ds-space-5)] py-[var(--ds-space-3)]"
        style={{ borderColor: 'var(--ds-border-default)' }}
      >
        <h3
          data-doc-heading={docId ? '' : undefined}
          tabIndex={docId ? -1 : undefined}
          className="rounded-[var(--ds-radius-item)] text-[length:var(--ds-font-growth)] font-semibold leading-[1.35]"
          style={{ color: 'var(--ds-text-primary)' }}
        >
          {title}
        </h3>

        <div className="flex flex-wrap items-center gap-[var(--ds-space-2)]">
          {controls}
          {code ? (
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              aria-expanded={showCode}
              aria-controls={codeId}
              aria-label={`${showCode ? '隐藏' : '查看'}「${title}」示例代码`}
              className="inline-flex h-[var(--ds-space-7)] items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] border px-[var(--ds-space-2)] text-[length:var(--ds-font-xs)] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] cursor-pointer"
              style={{
                borderColor: showCode
                  ? 'var(--ds-border-hover)'
                  : 'var(--ds-border-default)',
                backgroundColor: showCode
                  ? 'var(--ds-surface-pill)'
                  : 'var(--ds-surface-card)',
                color: showCode
                  ? 'var(--ds-text-primary)'
                  : 'var(--ds-text-subtle)',
              }}
            >
              <Code2 className="size-[var(--ds-space-3)]" />
              <span>代码</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Live Preview Stage */}
      <div
        className="px-[var(--ds-space-5)] py-[var(--ds-space-6)]"
        style={{ backgroundColor: 'var(--ds-surface-soft)' }}
      >
        {children}
      </div>

      {/* On-Demand Code Drawer：常驻以保持 aria-controls 目标存在，折叠时 hidden */}
      {code ? (
        <div
          id={codeId}
          hidden={!showCode}
          className="border-t px-[var(--ds-space-5)] py-[var(--ds-space-3)]"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <div className="mb-[var(--ds-space-2)] flex items-center justify-end">
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`复制「${title}」示例代码`}
              className="inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] border px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-[length:var(--ds-font-xs)] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] cursor-pointer"
              style={{
                borderColor: 'var(--ds-border-default)',
                color: 'var(--ds-text-subtle)',
              }}
            >
              <MorphIcon icon={copied ? CheckData : CopyData} size={12} strokeWidth={1.9} />
              <span>{copied ? '已复制' : '复制代码'}</span>
            </button>
          </div>
          <pre
            ref={codeRef}
            tabIndex={-1}
            className="overflow-x-auto rounded-[var(--ds-radius-control)] border p-[var(--ds-space-4)] text-[length:var(--ds-font-sm)] leading-[1.6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
            style={{
              backgroundColor: 'var(--ds-surface-soft)',
              borderColor: 'var(--ds-border-default)',
              color: 'var(--ds-text-primary)',
              fontFamily: 'var(--ds-font-mono)',
            }}
          >
            <code>{code}</code>
          </pre>
        </div>
      ) : null}
    </section>
  );
}
