import { Component, Suspense, lazy, useCallback, useEffect, useId, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { JellyRadio } from '../../design-system/primitives/index.js';
import { STUDIO_FOCUS_CLASS, StudioButton, StudioCard } from '../StudioFrame.jsx';
import MorphIconStudioSection from './MorphIconStudioSection.jsx';

/** @typedef {'morph' | 'kubai'} IconStudioMode */

const MODE_OPTIONS = [
  { value: 'morph', label: '图标变形' },
  { value: 'kubai', label: '动态图标' },
];

const loadKubaiStudio = () => import('./KubaiIconStudioSection.jsx');

/**
 * 局部错误边界：捕获懒加载失败或子组件渲染异常，提供重试入口而不影响整站。
 *
 * @typedef {Object} KubaiErrorBoundaryProps
 * @property {string | number} [resetKey] 变化时自动清除错误状态
 * @property {string} [message] 失败提示文案
 * @property {() => void} [onRetry] 点击重试时的回调
 * @property {string} [retryLabel='重试'] 重试按钮文案
 * @property {import('react').ReactNode} [secondaryAction] 可选辅助操作（如返回旧模式）
 * @property {boolean} [compact=false] 紧凑形态，用于图标热区内部
 * @property {import('react').ReactNode} children
 */
export class KubaiErrorBoundary extends Component {
  /** @param {KubaiErrorBoundaryProps} props */
  constructor(props) {
    super(props);
    this.state = { hasError: false };
    this.handleRetry = this.handleRetry.bind(this);
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  /** @param {KubaiErrorBoundaryProps} prevProps */
  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  handleRetry() {
    this.setState({ hasError: false });
    this.props.onRetry?.();
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    const {
      message = '加载失败，请稍后重试。',
      retryLabel = '重试',
      secondaryAction = null,
      compact = false,
    } = this.props;

    if (compact) {
      return (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-[var(--ds-space-2)] text-center"
          style={{ color: 'var(--ds-text-muted)', lineHeight: 1.4 }}
        >
          <span style={{ fontSize: 'var(--ds-font-xs)' }}>{message}</span>
          <StudioButton icon={RotateCcw} onClick={this.handleRetry}>
            {retryLabel}
          </StudioButton>
        </div>
      );
    }

    return (
      <StudioCard className="gap-[var(--ds-space-3)] p-[var(--ds-space-5)]">
        <p
          role="alert"
          className="font-medium"
          style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-primary)' }}
        >
          {message}
        </p>
        <div className="flex flex-wrap items-center gap-[var(--ds-space-2)]">
          <StudioButton icon={RotateCcw} onClick={this.handleRetry}>
            {retryLabel}
          </StudioButton>
          {secondaryAction}
        </div>
      </StudioCard>
    );
  }
}

/**
 * 图标工坊统一入口（`#morphicons`）。
 *
 * - 兼容旧链接：默认保持旧模式「图标变形」（`MorphIconStudioSection`），不提前加载 Kubai 代码。
 * - 工坊内部通过 `JellyRadio` 切换「图标变形 / 动态图标」，仅在切换到 Kubai 时按需懒载。
 *
 * @param {Object} props
 * @param {string} [props.target=''] 路由子目标（如 `kubai` 可直达动态图标模式，其余默认旧模式）
 */
export default function IconStudioSection({ target = '' }) {
  const resolveMode = (value) => (value === 'kubai' ? 'kubai' : 'morph');
  const [mode, setMode] = useState(/** @returns {IconStudioMode} */ () => resolveMode(target));
  const [retryCount, setRetryCount] = useState(0);
  // 仅在真正渲染 Kubai 模式时触发 import；重试时创建新 lazy 实例以重新请求模块。
  const [LazyKubaiStudio, setLazyKubaiStudio] = useState(() => lazy(loadKubaiStudio));
  const panelId = useId();

  useEffect(() => {
    setMode(resolveMode(target));
  }, [target]);

  const handleModeChange = useCallback((nextValue) => {
    setMode(nextValue === 'kubai' ? 'kubai' : 'morph');
  }, []);

  const handleRetryKubai = useCallback(() => {
    setLazyKubaiStudio(() => lazy(loadKubaiStudio));
    setRetryCount((count) => count + 1);
  }, []);

  const modeItems = MODE_OPTIONS.map((option) => ({
    ...option,
    ariaControls: panelId,
  }));

  return (
    <div className="min-w-0 space-y-[var(--ds-space-6)]">
      <header className="flex flex-wrap items-end justify-between gap-x-[var(--ds-space-6)] gap-y-[var(--ds-space-3)]">
        <div className="min-w-0">
          <h1
            className={`w-fit max-w-full rounded-[var(--ds-radius-item)] font-bold tracking-tight break-words ${STUDIO_FOCUS_CLASS}`}
            style={{ fontSize: 'var(--ds-font-large)', color: 'var(--ds-text-primary)' }}
          >
            图标工坊
          </h1>
          <p
            className="mt-[var(--ds-space-1)]"
            style={{
              fontSize: 'var(--ds-font-sm)',
              fontFamily: 'var(--ds-font-mono)',
              color: 'var(--ds-text-muted)',
            }}
          >
            {mode === 'kubai' ? 'Kubai Icons · v0.32.1' : 'MorphIcon Studio'}
          </p>
        </div>

        <div className="max-w-full">
          <JellyRadio
            items={modeItems}
            value={mode}
            onChange={handleModeChange}
            compact
            ariaLabel="图标工坊模式"
            className="max-w-full flex-wrap"
          />
        </div>
      </header>

      <div id={panelId} className="min-w-0">
        {mode === 'kubai' ? (
          <KubaiErrorBoundary
            resetKey={retryCount}
            message="动态图标工坊加载失败，请检查网络或稍后重试。"
            onRetry={handleRetryKubai}
            secondaryAction={
              <StudioButton onClick={() => handleModeChange('morph')}>
                返回图标变形
              </StudioButton>
            }
          >
            <Suspense
              fallback={
                <StudioCard className="p-[var(--ds-space-6)]">
                  <p
                    role="status"
                    aria-live="polite"
                    style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-muted)' }}
                  >
                    正在加载动态图标工坊…
                  </p>
                </StudioCard>
              }
            >
              <LazyKubaiStudio />
            </Suspense>
          </KubaiErrorBoundary>
        ) : (
          <MorphIconStudioSection embedded />
        )}
      </div>
    </div>
  );
}
