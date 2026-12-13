import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Copy, Maximize2, Minimize2 } from 'lucide-react';
import { Button, Slider } from '../design-system/primitives/index.js';
import { dsFeedbackToast } from '../design-system/patterns/index.js';

/** 工坊内统一焦点环：键盘进入时的可见边界。 */
export const STUDIO_FOCUS_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

/**
 * 复制纯文本，只有剪贴板接口真正写入成功才返回 true。
 * 不绕过用户权限：接口缺失或被拒绝时直接返回 false，由调用方展示手动复制区。
 *
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyText(text) {
  const value = String(text ?? '');
  if (!value || !navigator.clipboard?.writeText) return false;
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * 工作台全屏：覆盖视口的页内沉浸模式，不依赖原生 Fullscreen API。
 *
 * 同一个 DOM 节点在窗口与全屏之间切换，不重复挂载、不重置状态；
 * 打开时焦点进入工作台，Tab 只在工作台内循环，Esc 与可见按钮都能退出，
 * 退出后焦点回到触发按钮。不改动 body 样式，因此不会留下滚动锁。
 *
 * @returns {{
 *   frameRef: import('react').RefObject<HTMLDivElement | null>,
 *   isFullscreen: boolean,
 *   toggleFullscreen: () => void,
 * }}
 */
export function useStudioFullscreen() {
  const frameRef = useRef(null);
  const openerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const closeFullscreen = useCallback(() => {
    setIsFullscreen(false);
    openerRef.current?.focus?.();
    openerRef.current = null;
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      closeFullscreen();
      return;
    }
    const node = frameRef.current;
    if (!node) return;
    const opener = document.activeElement;
    openerRef.current = opener instanceof HTMLElement ? opener : null;
    setIsFullscreen(true);
    node.focus({ preventScroll: true });
  }, [isFullscreen, closeFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return undefined;
    const frame = frameRef.current;
    const focusables = () =>
      frame
        ? Array.from(
            frame.querySelectorAll(
              'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          ).filter((element) => element.getClientRects().length > 0)
        : [];

    // 搜索弹窗、分类浮层等都属于顶层内容：它们存在时不抢 Esc / Tab
    const hasTopLayer = () =>
      Array.from(
        document.querySelectorAll(
          '[role="dialog"], [role="alertdialog"], [data-radix-popper-content-wrapper]'
        )
      ).some((node) => node !== frame && !frame?.contains(node));

    const onKeyDown = (event) => {
      const current = document.activeElement;
      const inFrame = current === frame || Boolean(frame?.contains(current));
      const focusLost = !(current instanceof HTMLElement) || current === document.body;

      // 全站搜索会打开顶层弹窗：先退出全屏，让焦点与 Esc 都归搜索
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (!hasTopLayer()) closeFullscreen();
        return;
      }
      if (event.key === 'Escape') {
        // 只在焦点位于工作台且没有其他顶层浮层时接管 Esc
        if (!inFrame && !focusLost) return;
        if (hasTopLayer()) return;
        event.preventDefault();
        closeFullscreen();
        return;
      }
      if (event.key !== 'Tab' || !frame) return;
      // 焦点在顶层弹窗（搜索 / 弹层）里时把 Tab 让给它
      if (!inFrame && !focusLost) return;
      const items = focusables();
      if (items.length === 0) {
        event.preventDefault();
        frame.focus({ preventScroll: true });
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (!inFrame) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && (current === first || current === frame)) {
        event.preventDefault();
        last.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isFullscreen, closeFullscreen]);

  return { frameRef, isFullscreen, toggleFullscreen };
}

/**
 * 读取主题令牌的实际色值，供 canvas 这类无法解析 CSS 变量的绘制入口使用。
 * 主题切换时重新读取，避免画布停留在旧色。
 *
 * @param {string} name CSS 自定义属性名，例如 '--ds-text-muted'
 * @returns {string} 解析后的颜色值，首帧之前为空字符串
 */
export function useTokenColor(name) {
  const [color, setColor] = useState('');

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    const read = () => setColor(getComputedStyle(root).getPropertyValue(name).trim());
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [name]);

  return color;
}

/**
 * 页面被切到后台时停用循环，回到前台由用户决定是否继续播放。
 * @returns {boolean} 当前是否处于隐藏状态
 */
export function useDocumentHidden() {
  const [hidden, setHidden] = useState(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden'
  );

  useEffect(() => {
    const update = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  return hidden;
}

/**
 * 工坊页大标题：中文主标题 + 原名次级说明。
 *
 * @param {Object} props
 * @param {string} props.title 中文主标题
 * @param {string} props.english 原英文名，作次级信息
 * @param {string} [props.note] 一句用途说明
 */
export function StudioHeading({ title, english, note }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-[var(--ds-space-3)]">
      <div className="min-w-0">
        <h1
          className={`w-fit max-w-full rounded-[var(--ds-radius-item)] font-bold tracking-tight break-words ${STUDIO_FOCUS_CLASS}`}
          style={{ fontSize: 'var(--ds-font-large)', color: 'var(--ds-text-primary)' }}
        >
          {title}
        </h1>
        <p
          className="mt-[var(--ds-space-1)]"
          style={{
            fontSize: 'var(--ds-font-sm)',
            fontFamily: 'var(--ds-font-mono)',
            color: 'var(--ds-text-muted)',
          }}
        >
          {english}
        </p>
        {note ? (
          <p
            className="mt-[var(--ds-space-1)] hidden sm:block"
            style={{
              fontSize: 'var(--ds-font-body)',
              lineHeight: 1.6,
              color: 'var(--ds-text-subtle)',
            }}
          >
            {note}
          </p>
        ) : null}
      </div>
    </header>
  );
}

/**
 * 工作台容器：窗口内是普通布局，全屏时同一个节点覆盖视口成为沉浸层。
 *
 * @param {Object} props
 * @param {import('react').RefObject<HTMLDivElement | null>} props.frameRef
 * @param {boolean} props.isFullscreen
 * @param {string} [props.label] 全屏层的可访问名称
 * @param {import('react').ReactNode} props.children
 */
export function StudioFrame({ frameRef, isFullscreen, label, children }) {
  return (
    <div
      ref={frameRef}
      tabIndex={-1}
      role={isFullscreen ? 'dialog' : undefined}
      aria-modal={isFullscreen ? true : undefined}
      aria-label={isFullscreen ? label : undefined}
      data-studio-fullscreen={isFullscreen ? '' : undefined}
      className="flex flex-col gap-[var(--ds-space-5)] outline-none"
      style={
        isFullscreen
          ? {
              position: 'fixed',
              inset: 0,
              // 父级 space-y-* 会给 margin-top，不清零会让全屏层底部露出页面
              margin: 0,
              zIndex: 'var(--ds-z-dropdown)',
              padding: 'var(--ds-space-3)',
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              backgroundColor: 'var(--ds-surface-page)',
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}

/**
 * 工坊卡片：画布、参数与操作栏的共用容器。
 *
 * @param {Object} props
 * @param {string} [props.className]
 * @param {'hidden' | 'visible'} [props.overflow='hidden'] 全屏时需改为 visible，工具栏才能 sticky
 * @param {import('react').ReactNode} props.children
 */
export function StudioCard({ className = '', overflow = 'hidden', children }) {
  return (
    <div
      className={`flex min-w-0 flex-col rounded-[var(--ds-radius-card)] border ${
        overflow === 'hidden' ? 'overflow-hidden' : ''
      } ${className}`}
      style={{
        backgroundColor: 'var(--ds-surface-card)',
        borderColor: 'var(--ds-border-default)',
      }}
    >
      {children}
    </div>
  );
}

/**
 * 工坊工具栏：标题在左，操作按「播放/暂停 → 重置 → 收起参数 → 全屏」排序在右。
 * 全屏时固定在沉浸层顶部，向下滚动仍能播放、收起参数与退出。
 *
 * @param {Object} props
 * @param {string} props.title
 * @param {string} [props.subtitle]
 * @param {import('react').ReactNode} [props.actions]
 * @param {import('react').ReactNode} [props.meta]
 * @param {boolean} [props.sticky] 全屏时吸顶
 */
export function StudioToolbar({ title, subtitle, meta, actions, sticky = false }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-[var(--ds-space-2)] border-b px-[var(--ds-space-4)] py-[var(--ds-space-3)] ${
        sticky ? 'sticky top-0 z-10' : ''
      }`}
      style={{
        borderColor: 'var(--ds-border-default)',
        backgroundColor: sticky ? 'var(--ds-surface-card)' : undefined,
      }}
    >
      <div className="min-w-0">
        <p
          className="font-semibold"
          style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-primary)' }}
        >
          {title}
        </p>
        {subtitle ? (
          <p style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}>
            {subtitle}
          </p>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-[var(--ds-space-1)]">
        {meta}
        {actions}
      </div>
    </div>
  );
}

/**
 * 工坊操作按钮：统一高度、字号、圆角与焦点环，复用 primitives 的 Button。
 *
 * @param {Object} props
 * @param {import('react').ComponentType<any>} [props.icon]
 * @param {boolean} [props.pressed]
 * @param {string} [props.className]
 * @param {import('react').ReactNode} [props.children]
 */
export function StudioButton({ icon: Icon, pressed, className = '', children, ...rest }) {
  const active = pressed === true;
  return (
    <Button
      size="sm"
      variant={active ? 'secondary' : 'outline'}
      aria-pressed={pressed}
      {...rest}
      className={`h-[var(--ds-space-8)] gap-[var(--ds-space-1)] rounded-[var(--ds-radius-control)] px-[var(--ds-space-3)] font-medium whitespace-nowrap ${STUDIO_FOCUS_CLASS} ${className}`}
      style={{
        fontSize: 'var(--ds-font-sm)',
        backgroundColor: active ? 'var(--ds-surface-pill)' : 'var(--ds-surface-card)',
        color: active ? 'var(--ds-text-primary)' : 'var(--ds-text-subtle)',
      }}
    >
      {Icon ? <Icon className="size-[var(--ds-space-3)]" aria-hidden="true" /> : null}
      {children}
    </Button>
  );
}

/**
 * 全屏预览开关：文案直接说明当前动作，不是纯图标按钮。
 *
 * @param {Object} props
 * @param {boolean} props.isFullscreen
 * @param {() => void} props.onToggle
 */
export function StudioFullscreenButton({ isFullscreen, onToggle }) {
  const Icon = isFullscreen ? Minimize2 : Maximize2;
  return (
    <StudioButton icon={Icon} onClick={onToggle} pressed={isFullscreen}>
      {isFullscreen ? '退出全屏' : '全屏预览'}
    </StudioButton>
  );
}

/**
 * 参数分组标题，可附带当前取值。
 *
 * @param {Object} props
 * @param {string} props.label 英文参数名
 * @param {string} [props.hint] 中文说明
 * @param {string | number} [props.value] 当前取值
 */
export function StudioFieldLabel({ label, hint, value }) {
  return (
    <div className="mb-[var(--ds-space-1)] flex items-center justify-between gap-[var(--ds-space-2)]">
      <span style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}>
        {hint ? `${label} · ${hint}` : label}
      </span>
      {value === undefined ? null : (
        <span
          style={{
            fontSize: 'var(--ds-font-xs)',
            fontFamily: 'var(--ds-font-mono)',
            color: 'var(--ds-text-subtle)',
          }}
        >
          {value}
        </span>
      )}
    </div>
  );
}

const SEGMENTED_COLUMNS = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
};

/**
 * 分段选择器：图形、方向、渐变类型、弹簧、速度与描边共用同一套外观与键盘行为。
 *
 * @param {Object} props
 * @param {string} props.label 英文参数名
 * @param {string} [props.hint] 中文说明
 * @param {string} props.ariaLabel 分组可访问名称
 * @param {Array<{ id: string | number, label: string }>} props.options
 * @param {string | number} props.value
 * @param {(id: string | number) => void} props.onChange
 * @param {2 | 3 | 4} [props.columns]
 * @param {boolean} [props.mono] 取值用等宽字体
 */
export function StudioSegmented({
  label,
  hint,
  ariaLabel,
  options,
  value,
  onChange,
  columns = 3,
  mono = false,
}) {
  return (
    <div>
      <StudioFieldLabel label={label} hint={hint} />
      <div
        role="group"
        aria-label={ariaLabel}
        className={`grid gap-[var(--ds-space-1)] ${SEGMENTED_COLUMNS[columns] ?? SEGMENTED_COLUMNS[3]}`}
      >
        {options.map((option) => {
          const active = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.id)}
              className={`truncate rounded-[var(--ds-radius-item)] border px-[var(--ds-space-1)] py-[var(--ds-space-1)] transition-colors hover:bg-[var(--ds-surface-hover)] ${STUDIO_FOCUS_CLASS}`}
              style={{
                fontSize: 'var(--ds-font-xs)',
                fontFamily: mono ? 'var(--ds-font-mono)' : undefined,
                borderColor: active ? 'var(--ds-accent-teal)' : 'var(--ds-border-default)',
                backgroundColor: active ? 'var(--ds-accent-teal-soft)' : 'var(--ds-surface-soft)',
                color: 'var(--ds-text-primary)',
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 滑杆参数：标签、当前值与 Slider 一并交给屏幕阅读器命名。
 *
 * @param {Object} props
 * @param {string} props.label 英文参数名
 * @param {string} [props.hint] 中文说明
 * @param {string} [props.display] 展示值（默认用实际值）
 * @param {number} props.min
 * @param {number} props.max
 * @param {number} props.step
 * @param {number} props.value
 * @param {(value: number) => void} props.onChange
 */
export function StudioSliderField({
  label,
  hint,
  display,
  min,
  max,
  step,
  value,
  onChange,
}) {
  const name = hint ? `${label} ${hint}` : label;
  return (
    <div>
      <StudioFieldLabel label={label} hint={hint} value={display ?? value} />
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        thumbLabels={[name]}
        onValueChange={([next]) => onChange(next)}
      />
    </div>
  );
}

/**
 * 代码与配置导出：默认收起，展开后可切换 JSX 与配置 JSON。
 * 复制失败时切到对应视图并选中全部文本，供手动复制，绝不提示成功。
 *
 * @param {Object} props
 * @param {string} props.code 当前 JSX 代码
 * @param {string} props.config 当前可复用配置 JSON
 * @param {string} [props.meta] 右上角说明
 * @param {string} [props.title='代码导出']
 */
export function StudioExport({ code, config, meta, title = '代码导出' }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('code');
  const [copied, setCopied] = useState('');
  const [selectToken, setSelectToken] = useState(0);
  const codeRef = useRef(null);
  // 复制期间参数可能被改动：只把结果算在发起复制时的那份文本上
  const latestRef = useRef({ code, config });
  latestRef.current = { code, config };
  const requestRef = useRef(0);

  const views = [
    { id: 'code', label: 'JSX', text: code, toast: '已复制当前 JSX 代码' },
    { id: 'config', label: '配置 JSON', text: config, toast: '已复制当前配置 JSON' },
  ];
  const activeView = views.find((item) => item.id === view) ?? views[0];

  // 复制失败后才选中文本：等当前视图渲染完成再框选
  useEffect(() => {
    if (!selectToken) return;
    const node = codeRef.current;
    if (!node || typeof window.getSelection !== 'function') return;
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, [selectToken]);

  const handleCopy = async (target) => {
    const item = views.find((entry) => entry.id === target) ?? views[0];
    const value = item.text;
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setView(item.id);
    const ok = await copyText(value);
    // 期间又发起了新的复制请求，或参数已变：不把这次结果标到新内容上，也不抢焦点
    if (requestId !== requestRef.current) return;
    if (latestRef.current[item.id] !== value) {
      dsFeedbackToast.info('参数已变更，请重新复制当前内容');
      return;
    }
    if (!ok) {
      setCopied('');
      setOpen(true);
      setSelectToken((token) => token + 1);
      dsFeedbackToast.warning('复制失败，已选中文本，可用 Ctrl/Cmd + C 手动复制');
      return;
    }
    setCopied(item.id);
    dsFeedbackToast.success(item.toast);
    window.setTimeout(() => setCopied((current) => (current === item.id ? '' : current)), 1600);
  };

  return (
    <section
      className="overflow-hidden rounded-[var(--ds-radius-card)] border"
      style={{
        backgroundColor: 'var(--ds-surface-card)',
        borderColor: 'var(--ds-border-default)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-[var(--ds-space-2)] px-[var(--ds-space-4)] py-[var(--ds-space-2)]">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className={`inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] font-semibold ${STUDIO_FOCUS_CLASS}`}
          style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-primary)' }}
        >
          <ChevronRight
            className="size-[var(--ds-space-3)] transition-transform"
            style={{ transform: open ? 'rotate(90deg)' : 'none', color: 'var(--ds-text-muted)' }}
            aria-hidden="true"
          />
          {title}
          {meta ? (
            <span
              className="ml-[var(--ds-space-1)] font-normal"
              style={{
                fontSize: 'var(--ds-font-xs)',
                fontFamily: 'var(--ds-font-mono)',
                color: 'var(--ds-text-muted)',
              }}
            >
              {meta}
            </span>
          ) : null}
        </button>

        <div className="flex flex-wrap items-center gap-[var(--ds-space-1)]">
          {views.map((item) => (
            <StudioButton
              key={item.id}
              icon={copied === item.id ? Check : Copy}
              onClick={() => handleCopy(item.id)}
            >
              {item.id === 'code' ? '复制 JSX' : '复制配置'}
            </StudioButton>
          ))}
        </div>
      </div>

      {open ? (
        <div className="border-t" style={{ borderColor: 'var(--ds-border-default)' }}>
          <div className="flex flex-wrap items-center gap-[var(--ds-space-1)] px-[var(--ds-space-4)] py-[var(--ds-space-2)]">
            <div role="group" aria-label="导出内容" className="flex items-center gap-[var(--ds-space-1)]">
              {views.map((item) => {
                const active = item.id === activeView.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setView(item.id)}
                    className={`rounded-[var(--ds-radius-item)] border px-[var(--ds-space-2)] py-[var(--ds-space-1)] transition-colors hover:bg-[var(--ds-surface-hover)] ${STUDIO_FOCUS_CLASS}`}
                    style={{
                      fontSize: 'var(--ds-font-xs)',
                      borderColor: active ? 'var(--ds-accent-teal)' : 'var(--ds-border-default)',
                      backgroundColor: active
                        ? 'var(--ds-accent-teal-soft)'
                        : 'var(--ds-surface-soft)',
                      color: 'var(--ds-text-primary)',
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
          <pre
            ref={codeRef}
            tabIndex={0}
            aria-label={`${title} · ${activeView.label}`}
            className={`ds-code-scroll overflow-auto px-[var(--ds-space-4)] py-[var(--ds-space-3)] ${STUDIO_FOCUS_CLASS}`}
            style={{
              maxHeight: '42vh',
              backgroundColor: 'var(--ds-surface-soft)',
              color: 'var(--ds-text-primary)',
              fontFamily: 'var(--ds-font-mono)',
              fontSize: 'var(--ds-font-xs)',
              lineHeight: 1.7,
            }}
          >
            <code>{activeView.text}</code>
          </pre>
        </div>
      ) : null}
    </section>
  );
}
