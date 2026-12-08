import { useState } from 'react';
import { Check, Copy, Code2, Info, SlidersHorizontal } from 'lucide-react';
import { dsFeedbackToast } from '../design-system/patterns/CursorFeedbackToast.jsx';

const STATUS_BADGE_MAP = {
  template: {
    label: '待选模板',
    bg: 'var(--ds-accent-teal-soft)',
    color: 'var(--ds-accent-teal)',
  },
  pattern: {
    label: '组合组件',
    bg: 'var(--ds-accent-blue-soft)',
    color: 'var(--ds-accent-blue)',
  },
  spec: {
    label: '规范模块',
    bg: 'var(--ds-surface-pill)',
    color: 'var(--ds-text-subtle)',
  },
};

/**
 * Standardized Documentation Showcase Card.
 * Every component block delivers:
 * 1) Live preview, 2) Interactive state controls, 3) Usage guidance,
 * 4) Design parameters table, 5) Copyable code example.
 *
 * @param {Object} props
 * @param {string} props.title
 * @param {string} [props.description]
 * @param {'template' | 'pattern' | 'spec'} [props.status='template']
 * @param {import('react').ReactNode} [props.controls]
 * @param {import('react').ReactNode} props.children
 * @param {string[]} [props.usage]
 * @param {Array<{ param: string, value: string, note?: string }>} [props.params]
 * @param {string} [props.code]
 */
export default function ComponentPreviewBox({
  title,
  description,
  status = 'template',
  controls,
  children,
  usage = [],
  params = [],
  code = '',
}) {
  const [activeTab, setActiveTab] = useState('usage');
  const [copied, setCopied] = useState(false);

  const badge = STATUS_BADGE_MAP[status] || STATUS_BADGE_MAP.spec;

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
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className="text-[15px] font-semibold leading-[1.35]"
              style={{ color: 'var(--ds-text-primary)' }}
            >
              {title}
            </h3>
            <span
              className="inline-flex items-center rounded-full px-2 py-[2px] text-[11px] font-medium"
              style={{ backgroundColor: badge.bg, color: badge.color }}
            >
              {badge.label}
            </span>
          </div>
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
                <li>遵循 Light Canonical V1.0 令牌，避免硬编码色值与业务耦合文案。</li>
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
