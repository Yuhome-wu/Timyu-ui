import { useState } from 'react';
import { Check, Copy, Code2, Info, SlidersHorizontal } from 'lucide-react';
import { dsFeedbackToast } from '../design-system/patterns/CursorFeedbackToast.jsx';

/**
 * Standardized UI Library Showcase Card.
 * Delivers live preview, interactive controls, usage guidance,
 * design parameters table, and copyable code example.
 */
export default function ComponentPreviewBox({
  title,
  description,
  controls,
  children,
  usage = [],
  params = [],
  code = '',
}) {
  const [activeTab, setActiveTab] = useState('usage');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      dsFeedbackToast.success('代码示例已复制');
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
        className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4"
        style={{ borderColor: 'var(--ds-border-default)' }}
      >
        <div className="min-w-0">
          <h3
            className="text-[15px] font-semibold leading-[1.35]"
            style={{ color: 'var(--ds-text-primary)' }}
          >
            {title}
          </h3>
          {description ? (
            <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              {description}
            </p>
          ) : null}
        </div>
        {controls ? (
          <div className="flex flex-wrap items-center gap-2">{controls}</div>
        ) : null}
      </div>

      {/* Live Preview Stage */}
      <div
        className="border-b px-5 py-6"
        style={{
          borderColor: 'var(--ds-border-default)',
          backgroundColor: 'var(--ds-surface-soft)',
        }}
      >
        {children}
      </div>

      {/* Details Tabs: Usage / Design Params / Code */}
      <div className="px-5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="inline-flex rounded-[var(--ds-radius-control)] p-0.5"
            style={{ backgroundColor: 'var(--ds-surface-pill)' }}
          >
            <button
              type="button"
              onClick={() => setActiveTab('usage')}
              className={`inline-flex items-center gap-1.5 rounded-[var(--ds-radius-item)] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'usage' ? 'bg-[var(--ds-surface-card)] shadow-2xs' : ''
              }`}
              style={{
                color:
                  activeTab === 'usage'
                    ? 'var(--ds-text-primary)'
                    : 'var(--ds-text-muted)',
              }}
            >
              <Info className="size-3.5" />
              使用说明
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('params')}
              className={`inline-flex items-center gap-1.5 rounded-[var(--ds-radius-item)] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'params' ? 'bg-[var(--ds-surface-card)] shadow-2xs' : ''
              }`}
              style={{
                color:
                  activeTab === 'params'
                    ? 'var(--ds-text-primary)'
                    : 'var(--ds-text-muted)',
              }}
            >
              <SlidersHorizontal className="size-3.5" />
              设计参数
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`inline-flex items-center gap-1.5 rounded-[var(--ds-radius-item)] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'code' ? 'bg-[var(--ds-surface-card)] shadow-2xs' : ''
              }`}
              style={{
                color:
                  activeTab === 'code'
                    ? 'var(--ds-text-primary)'
                    : 'var(--ds-text-muted)',
              }}
            >
              <Code2 className="size-3.5" />
              代码示例
            </button>
          </div>

          {activeTab === 'code' && code ? (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-[var(--ds-radius-item)] border px-2 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
              style={{
                borderColor: 'var(--ds-border-default)',
                color: 'var(--ds-text-subtle)',
              }}
            >
              {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
              {copied ? '已复制' : '复制代码'}
            </button>
          ) : null}
        </div>

        <div className="mt-3">
          {activeTab === 'usage' ? (
            <ul
              className="space-y-1.5 text-xs leading-[1.6]"
              style={{ color: 'var(--ds-text-subtle)' }}
            >
              {usage.length > 0 ? (
                usage.map((line, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 size-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: 'var(--ds-accent-teal)' }}
                    />
                    <span>{line}</span>
                  </li>
                ))
              ) : (
                <li>统一基于 --ds-* 语义令牌构建，支持浅色与深色模式自动适配。</li>
              )}
            </ul>
          ) : null}

          {activeTab === 'params' ? (
            <div
              className="overflow-x-auto rounded-[var(--ds-radius-control)] border"
              style={{ borderColor: 'var(--ds-border-default)' }}
            >
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b"
                    style={{
                      backgroundColor: 'var(--ds-surface-soft)',
                      borderColor: 'var(--ds-border-default)',
                      color: 'var(--ds-text-muted)',
                    }}
                  >
                    <th className="px-3 py-2 font-medium">参数 / Token</th>
                    <th className="px-3 py-2 font-medium">规范值</th>
                    <th className="px-3 py-2 font-medium">说明</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--ds-border-default)' }}>
                  {params.map((row) => (
                    <tr key={row.param}>
                      <td
                        className="px-3 py-2 font-medium whitespace-nowrap"
                        style={{
                          fontFamily: 'var(--ds-font-mono)',
                          color: 'var(--ds-text-primary)',
                        }}
                      >
                        {row.param}
                      </td>
                      <td
                        className="px-3 py-2 whitespace-nowrap"
                        style={{
                          fontFamily: 'var(--ds-font-mono)',
                          color: 'var(--ds-accent-blue)',
                        }}
                      >
                        {row.value}
                      </td>
                      <td className="px-3 py-2" style={{ color: 'var(--ds-text-muted)' }}>
                        {row.note || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {activeTab === 'code' ? (
            <pre
              className="overflow-x-auto rounded-[var(--ds-radius-control)] border p-3.5 text-xs leading-[1.6]"
              style={{
                backgroundColor: '#18181b',
                borderColor: '#27272a',
                color: '#f4f4f5',
                fontFamily: 'var(--ds-font-mono)',
              }}
            >
              <code>{code}</code>
            </pre>
          ) : null}
        </div>
      </div>
    </section>
  );
}
