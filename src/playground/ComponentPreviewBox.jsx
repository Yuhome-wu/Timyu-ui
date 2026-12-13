import { useId, useRef, useState } from 'react';
import { ArrowUpRight, Code2, Info } from 'lucide-react';
import { Check as CheckData, Copy as CopyData } from 'lucide';
import MorphIcon from '@/components/MorphIcon';
import { dsFeedbackToast } from '../design-system/patterns/CursorFeedbackToast.jsx';
import {
  getComponentGuide,
  getComponentTargets,
} from '../design-system/fixtures/componentGuides.fixtures.js';
import { getDocTarget } from '../design-system/fixtures/docsSearch.fixtures.js';
import { getRouteLabel } from './docSections.js';
import { createDocLinkHandler } from './docLink.js';

const TOGGLE_CLASS =
  'inline-flex h-[var(--ds-space-7)] items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] border border-[color:var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-2)] text-[length:var(--ds-font-xs)] font-medium text-[color:var(--ds-text-subtle)] transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] cursor-pointer';

/** 两个开关共用的选中态：中性实色填充 + 主文字色 + 加粗，不叠加任何渐变。 */
const toggleStyle = (active) => ({
  color: active ? 'var(--ds-text-primary)' : undefined,
  fontWeight: active ? 600 : undefined,
  ...(active ? { backgroundColor: 'var(--ds-surface-option-active)' } : null),
});

/** 说明区折叠时的内边距，连续浏览模式专用。 */
const INFO_PANEL_PADDING = 'px-[var(--ds-space-3)] py-[var(--ds-space-4)] sm:px-[var(--ds-space-5)]';

/** 标题：主色 + semibold + body 字号，详情与折叠抽屉共用。 */
const INFO_HEADING_CLASS = 'text-[length:var(--ds-font-body)] font-semibold';

/** 参数三列：名称 / 类型 / 描述；窄屏堆叠时自动换行，不截断。 */
const PARAM_GRID_CLASS =
  'min-w-0 gap-x-[var(--ds-space-3)] gap-y-[var(--ds-space-1)] sm:grid-cols-[minmax(0,calc(var(--ds-space-12)*3))_minmax(0,calc(var(--ds-space-12)*4))_minmax(0,1fr)]';

/**
 * 说明区：连续浏览时折叠在「说明」抽屉里，详情页常驻可读。
 *
 * @param {Object} props
 * @param {string} props.id aria-controls 目标 id
 * @param {boolean} props.hidden 折叠状态
 * @param {string[]} props.usage 适用场景与用法
 * @param {string[]} props.a11y 键盘与无障碍约束
 * @param {Array<{ param: string, value: string, note?: string }>} props.params 参数
 * @param {import('../design-system/fixtures/componentGuides.fixtures.js').ComponentGuide | null} [props.guide] 使用边界与交互状态
 * @param {'h2' | 'h3'} [props.headingTag] 标题级别：详情页用 h2，卡片内用 h3
 * @param {string} [props.className] 额外的布局类
 */
function InfoPanel({ id, hidden, usage, a11y, params, guide, headingTag = 'h3', className = '' }) {
  const Heading = headingTag;
  return (
    <div id={id} hidden={hidden} className={`grid gap-[var(--ds-space-4)] md:grid-cols-2 ${className}`}>
      {usage.length > 0 ? (
        <section aria-label="适用与用法">
          <Heading className={INFO_HEADING_CLASS} style={{ color: 'var(--ds-text-primary)' }}>
            适用与用法
          </Heading>
          <ul
            className="mt-[var(--ds-space-2)] list-disc space-y-[var(--ds-space-2)] pl-[var(--ds-space-4)] break-words text-[length:var(--ds-font-menu)] leading-[1.6]"
            style={{ color: 'var(--ds-text-subtle)' }}
          >
            {usage.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {guide?.boundary ? (
        <section aria-label="使用边界">
          <Heading className={INFO_HEADING_CLASS} style={{ color: 'var(--ds-text-primary)' }}>
            使用边界
          </Heading>
          <p className="mt-[var(--ds-space-2)] break-words text-[length:var(--ds-font-menu)] leading-[1.6]" style={{ color: 'var(--ds-text-subtle)' }}>
            {guide.boundary}
          </p>
        </section>
      ) : null}

      {guide?.states ? (
        <section aria-label="交互状态">
          <Heading className={INFO_HEADING_CLASS} style={{ color: 'var(--ds-text-primary)' }}>
            交互状态
          </Heading>
          <p className="mt-[var(--ds-space-2)] break-words text-[length:var(--ds-font-menu)] leading-[1.6]" style={{ color: 'var(--ds-text-subtle)' }}>
            {guide.states}
          </p>
        </section>
      ) : null}

      {a11y.length > 0 ? (
        <section aria-label="无障碍与键盘">
          <Heading className={INFO_HEADING_CLASS} style={{ color: 'var(--ds-text-primary)' }}>
            无障碍与键盘
          </Heading>
          <ul
            className="mt-[var(--ds-space-2)] list-disc space-y-[var(--ds-space-2)] pl-[var(--ds-space-4)] break-words text-[length:var(--ds-font-menu)] leading-[1.6]"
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
          <Heading className={INFO_HEADING_CLASS} style={{ color: 'var(--ds-text-primary)' }}>
            参数
          </Heading>
          <div aria-hidden="true" className={`mt-[var(--ds-space-2)] hidden sm:grid ${PARAM_GRID_CLASS}`} style={{ color: 'var(--ds-text-muted)', fontSize: 'var(--ds-font-xs)' }}>
            <span>名称</span>
            <span>类型</span>
            <span>描述</span>
          </div>
          <dl className="mt-[var(--ds-space-1)] grid gap-[var(--ds-space-2)] sm:gap-[var(--ds-space-1)]">
            {params.map((item) => (
              <div key={item.param} className={`grid ${PARAM_GRID_CLASS} text-[length:var(--ds-font-menu)]`}>
                <dt className="min-w-0 break-words font-medium" style={{ color: 'var(--ds-text-primary)', fontFamily: 'var(--ds-font-mono)' }}>
                  {item.param}
                </dt>
                <dd className="min-w-0 break-words" style={{ color: 'var(--ds-text-subtle)' }}>{item.value}</dd>
                <dd className="min-w-0 break-words" style={{ color: 'var(--ds-text-muted)' }}>{item.note ?? ''}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </div>
  );
}

/**
 * 代码区内容：说明、复制与可独立运行的示例代码。外层的边框与内边距由调用方决定。
 *
 * @param {Object} props
 * @param {string} props.id 折叠目标 id
 * @param {boolean} props.hidden 是否折叠
 * @param {string} props.title 示例标题，用于按钮与区域名称
 * @param {string} props.code 示例源码
 * @param {import('react').RefObject<HTMLPreElement>} props.codeRef 代码节点
 * @param {boolean} props.copied 是否刚复制成功
 * @param {() => void} props.onCopy 复制处理
 */
function CodePanel({ id, hidden, title, code, codeRef, copied, onCopy }) {
  return (
    <div id={id} hidden={hidden}>
      <div className="mb-[var(--ds-space-2)] flex items-center justify-between gap-[var(--ds-space-2)]">
        <span className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
          依赖本项目，@ 指向 src
        </span>
        <button
          type="button"
          onClick={onCopy}
          aria-label={`${copied ? '已复制' : '复制代码'}：${title}`}
          className={TOGGLE_CLASS}
          style={toggleStyle(false)}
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
        className="overflow-x-auto rounded-[var(--ds-radius-control)] p-[var(--ds-space-4)] text-[length:var(--ds-font-sm)] leading-[1.6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
        style={{
          backgroundColor: 'var(--ds-surface-soft)',
          color: 'var(--ds-text-primary)',
          fontFamily: 'var(--ds-font-mono)',
        }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

/**
 * 文档示例卡：默认只展示可交互的真实示例，代码与说明按需展开。
 *
 * 传入 `detailId` 时进入独立详情模式：只有 docId 与其一致的卡片渲染，标题升级为页内唯一 h1，
 * 预览与代码用「预览 / 代码」切换，说明常驻可读，末尾给出同板块的其他详情链接。
 *
 * @param {Object} props
 * @param {string} props.title 示例标题（同时是深链接可聚焦标题）
 * @param {string} [props.docId] 子目标标识（`#<section>/<docId>`）
 * @param {string} [props.section] 所属板块 id，用于详情链接、面包屑与相关组件
 * @param {string} [props.detailId] 当前详情 docId；空字符串表示连续浏览
 * @param {(section: string, target?: string) => void} [props.onNavigate] 站内路由回调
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
  section = '',
  detailId = '',
  onNavigate,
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
  const previewId = `${baseId}-preview`;
  const codeRef = useRef(null);

  const hasInfo = usage.length > 0 || params.length > 0 || a11y.length > 0;
  const detailMode = Boolean(detailId);
  const isDetailPage = detailMode && detailId === docId;
  const target = isDetailPage ? getDocTarget(section, docId) : null;
  const guide = target ? getComponentGuide(docId) : null;
  const sectionLabel = section ? getRouteLabel(section) : '';
  const related = isDetailPage && section ? getComponentTargets(section).filter((entry) => entry.target !== docId) : [];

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

  // 详情模式只挂载匹配的一组：其余卡片直接返回 null，不做 CSS 隐藏。
  if (detailMode && !isDetailPage) return null;

  if (isDetailPage && target) {
    return (
      <section data-doc-id={docId} className="mx-auto w-full min-w-0 max-w-[var(--ds-layout-max-width)]">
        <nav
          aria-label="面包屑"
          className="flex flex-wrap items-center gap-[var(--ds-space-1)] text-[length:var(--ds-font-xs)]"
          style={{ color: 'var(--ds-text-muted)' }}
        >
          <a
            href="#components"
            onClick={createDocLinkHandler(onNavigate, 'components')}
            className="inline-flex items-center rounded-[var(--ds-radius-item)] px-[var(--ds-space-1)] py-[var(--ds-space-1)] transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
          >
            组件总览
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={`#${section}`}
            onClick={createDocLinkHandler(onNavigate, section)}
            className="inline-flex items-center rounded-[var(--ds-radius-item)] px-[var(--ds-space-1)] py-[var(--ds-space-1)] transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
          >
            {sectionLabel}
          </a>
        </nav>

        <header className="mt-[var(--ds-space-4)]">
          <h1
            data-doc-heading=""
            tabIndex={-1}
            className="w-fit max-w-full wrap-anywhere rounded-[var(--ds-radius-item)] font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
            style={{ fontSize: 'var(--ds-font-large)', color: 'var(--ds-text-primary)' }}
          >
            {target.label}
          </h1>
          <p
            className="mt-[var(--ds-space-1)] break-words text-[length:var(--ds-font-xs)]"
            style={{ color: 'var(--ds-text-muted)', fontFamily: 'var(--ds-font-mono)' }}
          >
            {target.meta}
          </p>
          {guide?.summary ? (
            <p
              className="mt-[var(--ds-space-3)] max-w-[calc(var(--ds-space-12)*12)] break-words text-[length:var(--ds-font-body)] leading-[1.6]"
              style={{ color: 'var(--ds-text-subtle)' }}
            >
              {guide.summary}
            </p>
          ) : null}
        </header>

        <div className="mt-[var(--ds-space-5)] flex flex-wrap items-center justify-between gap-[var(--ds-space-3)]">
          {showCode ? null : (
            <div className="flex min-w-0 flex-wrap items-center gap-[var(--ds-space-3)]">{controls}</div>
          )}
          {code ? (
            <div
              role="group"
              aria-label="查看方式"
              className="ml-auto inline-flex shrink-0 rounded-[var(--ds-radius-control)] p-[var(--ds-space-1)]"
              style={{ backgroundColor: 'var(--ds-surface-pill)' }}
            >
              {[
                { id: 'preview', label: '预览', active: !showCode, panelId: previewId },
                { id: 'code', label: '代码', active: showCode, panelId: codeId },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={option.active}
                  aria-controls={option.panelId}
                  onClick={() => setShowCode(option.id === 'code')}
                  className="inline-flex min-h-[var(--ds-space-8)] items-center rounded-[var(--ds-radius-item)] px-[var(--ds-space-3)] text-[length:var(--ds-font-menu)] font-medium cursor-pointer transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
                  style={
                    option.active
                      ? { backgroundColor: 'var(--ds-text-primary)', color: 'var(--ds-text-inverse)' }
                      : { color: 'var(--ds-text-subtle)' }
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div
          className="mt-[var(--ds-space-4)] overflow-hidden rounded-[var(--ds-radius-card)] border"
          style={{ backgroundColor: 'var(--ds-surface-soft)', borderColor: 'var(--ds-border-default)' }}
        >
          <div id={previewId} hidden={showCode} className="mx-auto w-full min-w-0 p-[var(--ds-space-4)] sm:p-[var(--ds-space-6)]">
            {children}
          </div>
          {code ? (
            <div
              hidden={!showCode}
              className="border-t p-[var(--ds-space-4)] sm:p-[var(--ds-space-6)]"
              style={{ borderColor: 'var(--ds-border-default)', backgroundColor: 'var(--ds-surface-card)' }}
            >
              <CodePanel
                id={codeId}
                hidden={false}
                title={target.label}
                code={code}
                codeRef={codeRef}
                copied={copied}
                onCopy={handleCopy}
              />
            </div>
          ) : null}
        </div>

        <InfoPanel
          id={infoId}
          hidden={false}
          usage={usage}
          a11y={a11y}
          params={params}
          guide={guide}
          headingTag="h2"
          className="mt-[var(--ds-space-5)] border-t pt-[var(--ds-space-5)]"
        />

        {related.length > 0 ? (
          <nav
            aria-label={`${sectionLabel}的其他组件`}
            className="mt-[var(--ds-space-6)] border-t pt-[var(--ds-space-4)]"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <h2 className="text-[length:var(--ds-font-xs)] font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
              {sectionLabel}的其他组件
            </h2>
            <ul className="mt-[var(--ds-space-2)] flex flex-wrap gap-[var(--ds-space-2)]">
              {related.map((entry) => (
                <li key={entry.target}>
                  <a
                    href={`#${section}/${entry.target}`}
                    onClick={createDocLinkHandler(onNavigate, section, entry.target)}
                    className="inline-flex items-center rounded-[var(--ds-radius-pill)] border px-[var(--ds-space-3)] py-[var(--ds-space-1)] text-[length:var(--ds-font-sm)] leading-[1.33] transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
                    style={{ borderColor: 'var(--ds-border-default)', color: 'var(--ds-text-primary)' }}
                  >
                    {entry.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </section>
    );
  }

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
      <div className="flex flex-wrap items-center justify-between gap-[var(--ds-space-3)] px-[var(--ds-space-3)] py-[var(--ds-space-3)] sm:px-[var(--ds-space-5)]">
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
          {docId && section ? (
            <a
              href={`#${section}/${docId}`}
              onClick={createDocLinkHandler(onNavigate, section, docId)}
              aria-label={`${title}：独立详情`}
              className={TOGGLE_CLASS}
              style={toggleStyle(false)}
            >
              <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
              <span>详情</span>
            </a>
          ) : null}
          {hasInfo ? (
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              aria-expanded={showInfo}
              aria-controls={infoId}
              aria-label={`${title}：说明`}
              className={TOGGLE_CLASS}
              style={toggleStyle(showInfo)}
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
              style={toggleStyle(showCode)}
            >
              <Code2 className="size-[var(--ds-space-3)]" aria-hidden="true" />
              <span>代码</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Live Preview Stage */}
      <div
        className="px-[var(--ds-space-3)] py-[var(--ds-space-4)] sm:px-[var(--ds-space-5)] sm:py-[var(--ds-space-5)]"
        style={{ backgroundColor: 'var(--ds-surface-soft)' }}
      >
        {children}
      </div>

      {/* 说明抽屉：常驻以保持 aria-controls 目标存在，折叠时 hidden；与舞台靠底色区分，不重复描边 */}
      {hasInfo ? (
        <InfoPanel id={infoId} hidden={!showInfo} usage={usage} a11y={a11y} params={params} className={INFO_PANEL_PADDING} />
      ) : null}

      {/* 代码抽屉：常驻以保持 aria-controls 目标存在，折叠时 hidden */}
      {code ? (
        <div
          className="border-t px-[var(--ds-space-3)] py-[var(--ds-space-3)] sm:px-[var(--ds-space-5)]"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <CodePanel
            id={codeId}
            hidden={!showCode}
            title={title}
            code={code}
            codeRef={codeRef}
            copied={copied}
            onCopy={handleCopy}
          />
        </div>
      ) : null}
    </section>
  );
}
