import { useId, useRef, useState } from 'react';
import { Code2, Info } from 'lucide-react';
import { Check as CheckData, Copy as CopyData } from 'lucide';
import MorphIcon from '@/components/MorphIcon';
import { dsFeedbackToast } from '../design-system/patterns/CursorFeedbackToast.jsx';

const TOGGLE_CLASS =
  'inline-flex h-[var(--ds-space-7)] items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] border px-[var(--ds-space-2)] text-[length:var(--ds-font-xs)] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] cursor-pointer';

/**
 * 文档示例卡：默认只展示可交互的真实示例，代码与说明按需展开。
 *
 * @param {Object} props
 * @param {string} props.title 示例标题（同时是深链接可聚焦标题）
 * @param {string} [props.docId] 子目标标识（`#<section>/<docId>`）
 * @param {import('react').ReactNode} [props.controls] 示例级控件（禁用态、变体切换等）
 * @param {import('react').ReactNode} props.children 真实示例
 * @param {string[]} [props.usage] 适用场景与用法
 * @param {Array<{ param: string, value: string, note?: string }>} [props.params] 参数与取值
 * @param {string[]} [props.a11y] 键盘操作与无障碍约束
 * @param {string} [props.code] 可独立运行的示例模块
 */
export default function ComponentPreviewBox({
  title,
  docId,
  controls,
  children,
  usage = [],
  params = [],
  a11y = [],
  code = '',
}) {
  const [showCode, setShowCode] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [copied, setCopied] = useState(false);
  const baseId = useId();
  const codeId = `${baseId}-code`;
  const infoId = `${baseId}-info`;
  const codeRef = useRef(null);

  const hasInfo = usage.length > 0 || params.length > 0 || a11y.length > 0;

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
        className="flex flex-wrap items-center justify-between gap-[var(--ds-space-3)] border-b px-[var(--ds-space-3)] py-[var(--ds-space-3)] sm:px-[var(--ds-space-5)]"
        style={{ borderColor: 'var(--ds-border-default)' }}
      >
        <h2
          data-doc-heading={docId ? '' : undefined}
          tabIndex={docId ? -1 : undefined}
          className="rounded-[var(--ds-radius-item)] text-[length:var(--ds-font-heading)] font-semibold leading-[1.35]"
          style={{ color: 'var(--ds-text-primary)' }}
        >
          {title}
        </h2>

        <div className="flex flex-wrap items-center gap-[var(--ds-space-2)]">
          {controls}
          {hasInfo ? (
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              aria-expanded={showInfo}
              aria-controls={infoId}
              aria-label={`${title}：说明`}
              className={TOGGLE_CLASS}
              style={{
                borderColor: showInfo
                  ? 'var(--ds-border-hover)'
                  : 'var(--ds-border-default)',
                backgroundColor: showInfo
                  ? 'var(--ds-surface-pill)'
                  : 'var(--ds-surface-card)',
                color: showInfo
                  ? 'var(--ds-text-primary)'
                  : 'var(--ds-text-subtle)',
              }}
            >
              <Info className="size-[var(--ds-space-3)]" aria-hidden="true" />
              <span>说明</span>
            </button>
          ) : null}
          {code ? (
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              aria-expanded={showCode}
              aria-controls={codeId}
              aria-label={`${title}：代码`}
              className={TOGGLE_CLASS}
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
              <Code2 className="size-[var(--ds-space-3)]" aria-hidden="true" />
              <span>代码</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Live Preview Stage */}
      <div
        className="px-[var(--ds-space-3)] py-[var(--ds-space-4)] sm:px-[var(--ds-space-5)] sm:py-[var(--ds-space-6)]"
        style={{ backgroundColor: 'var(--ds-surface-soft)' }}
      >
        {children}
      </div>

      {/* 说明抽屉：常驻以保持 aria-controls 目标存在，折叠时 hidden */}
      {hasInfo ? (
        <div
          id={infoId}
          hidden={!showInfo}
          className="border-t px-[var(--ds-space-3)] py-[var(--ds-space-4)] sm:px-[var(--ds-space-5)]"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <div className="grid gap-[var(--ds-space-4)] md:grid-cols-2">
            {usage.length > 0 ? (
              <section aria-label="适用与用法">
                <h3
                  className="text-[length:var(--ds-font-xs)] font-semibold"
                  style={{ color: 'var(--ds-text-muted)' }}
                >
                  适用与用法
                </h3>
                <ul
                  className="mt-[var(--ds-space-2)] list-disc space-y-[var(--ds-space-2)] pl-[var(--ds-space-4)] break-words text-[length:var(--ds-font-sm)] leading-[1.6]"
                  style={{ color: 'var(--ds-text-subtle)' }}
                >
                  {usage.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {a11y.length > 0 ? (
              <section aria-label="无障碍与键盘">
                <h3
                  className="text-[length:var(--ds-font-xs)] font-semibold"
                  style={{ color: 'var(--ds-text-muted)' }}
                >
                  无障碍与键盘
                </h3>
                <ul
                  className="mt-[var(--ds-space-2)] list-disc space-y-[var(--ds-space-2)] pl-[var(--ds-space-4)] break-words text-[length:var(--ds-font-sm)] leading-[1.6]"
                  style={{ color: 'var(--ds-text-subtle)' }}
                >
                  {a11y.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {params.length > 0 ? (
              <section className="md:col-span-2" aria-label="参数">
                <h3
                  className="text-[length:var(--ds-font-xs)] font-semibold"
                  style={{ color: 'var(--ds-text-muted)' }}
                >
                  参数
                </h3>
                <dl className="mt-[var(--ds-space-2)] grid gap-[var(--ds-space-2)] break-words">
                  {params.map((item) => (
                    <div
                      key={item.param}
                      className="flex flex-wrap items-baseline gap-[var(--ds-space-2)] text-[length:var(--ds-font-xs)]"
                    >
                      <dt
                        className="rounded-[var(--ds-radius-checkbox)] px-[var(--ds-space-1)]"
                        style={{
                          backgroundColor: 'var(--ds-surface-pill)',
                          color: 'var(--ds-text-primary)',
                          fontFamily: 'var(--ds-font-mono)',
                        }}
                      >
                        {item.param}
                      </dt>
                      <dd style={{ color: 'var(--ds-text-primary)' }}>{item.value}</dd>
                      {item.note ? (
                        <dd style={{ color: 'var(--ds-text-muted)' }}>{item.note}</dd>
                      ) : null}
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* 代码抽屉：常驻以保持 aria-controls 目标存在，折叠时 hidden */}
      {code ? (
        <div
          id={codeId}
          hidden={!showCode}
          className="border-t px-[var(--ds-space-3)] py-[var(--ds-space-3)] sm:px-[var(--ds-space-5)]"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <div className="mb-[var(--ds-space-2)] flex items-center justify-between gap-[var(--ds-space-2)]">
            <span
              className="text-[length:var(--ds-font-xs)]"
              style={{ color: 'var(--ds-text-muted)' }}
            >
              可独立运行的示例模块
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`${copied ? '已复制' : '复制代码'}：${title}`}
              className={`${TOGGLE_CLASS} px-[var(--ds-space-2)] py-[var(--ds-space-1)]`}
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
            tabIndex={0}
            role="region"
            aria-label={`${title} 示例代码`}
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
