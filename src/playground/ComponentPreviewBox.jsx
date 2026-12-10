import { useState } from 'react';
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
 * @param {string} [props.description] AI-readable spec note (hidden in UI)
 * @param {import('react').ReactNode} [props.controls]
 * @param {import('react').ReactNode} props.children
 * @param {string[]} [props.usage] AI-readable usage rules (hidden in UI)
 * @param {Array<{ param: string, value: string, note?: string }>} [props.params] AI-readable token params (hidden in UI)
 * @param {string} [props.code]
 */
export default function ComponentPreviewBox({
  title,
  controls,
  children,
  code = '',
}) {
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      dsFeedbackToast.success('代码已复制');
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      dsFeedbackToast.info('当前环境不支持剪贴板写入，请手动选中复制');
    }
  };

  return (
    <section
      className="overflow-hidden rounded-[var(--ds-radius-card)] border"
      style={{
        backgroundColor: 'var(--ds-surface-card)',
        borderColor: 'var(--ds-border-default)',
      }}
    >
      {/* Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
        style={{ borderColor: 'var(--ds-border-default)' }}
      >
        <h3
          className="text-[15px] font-semibold leading-[1.35]"
          style={{ color: 'var(--ds-text-primary)' }}
        >
          {title}
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          {controls}
          {code ? (
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              className="inline-flex h-7 items-center gap-1 rounded-[var(--ds-radius-item)] border px-2.5 text-[11px] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
              style={{
                borderColor: showCode
                  ? 'var(--ds-accent-teal)'
                  : 'var(--ds-border-default)',
                backgroundColor: showCode
                  ? 'var(--ds-accent-teal-soft)'
                  : 'var(--ds-surface-card)',
                color: showCode
                  ? 'var(--ds-accent-teal)'
                  : 'var(--ds-text-subtle)',
              }}
            >
              <Code2 className="size-3.5" />
              <span>代码</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Live Preview Stage */}
      <div
        className="px-5 py-6"
        style={{ backgroundColor: 'var(--ds-surface-soft)' }}
      >
        {children}
      </div>

      {/* Optional On-Demand Code Drawer */}
      {showCode && code ? (
        <div
          className="border-t px-5 py-3.5"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <div className="mb-2 flex items-center justify-end">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-[var(--ds-radius-item)] border px-2 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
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
            className="ds-code-scroll overflow-x-auto rounded-[var(--ds-radius-control)] border p-3.5 text-xs leading-[1.6]"
            style={{
              backgroundColor: '#18181b',
              borderColor: '#27272a',
              color: '#f4f4f5',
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
