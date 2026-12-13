import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../design-system/primitives/index.js';
import usePrefersReducedMotion from '../lib/usePrefersReducedMotion.js';
import { STUDIO_FOCUS_CLASS } from './StudioFrame.jsx';

/**
 * @typedef {'static' | 'loading' | 'live' | 'unsupported' | 'failed'} CrystalStagePhase
 * static：只显示实拍图；loading：原件加载中；live：WebGL 画面已挂载；
 * unsupported：原件报告无法出图；failed：原件加载失败。
 */

/**
 * 晶球作品舞台：先给实拍图，用户按下按钮后才加载并播放真实作品。
 *
 * 画面框局部挂 dark 类并用 --ds-surface-page 作底，沿用原作的黑色舞台；控件与外层保持当前主题。
 * 静态图按画面高度等比铺满并水平居中，只在窄屏裁掉左右暗边，球径与实时画面（短边的 0.7）接近。
 * 画面框尺寸固定，启动时不跳动。控件都在画面之外，主按钮始终是同一个 DOM，
 * 开始、暂停与继续之间焦点不丢失；结束体验后焦点回到主按钮。
 *
 * @param {Object} props
 * @param {string} [props.cover] 实拍截图地址；缺失或加载失败时仍可启动体验
 */
export default function CrystalStage({ cover }) {
  /** @type {[CrystalStagePhase, (phase: CrystalStagePhase) => void]} */
  const [phase, setPhase] = useState('static');
  const [paused, setPaused] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  /** @type {[import('react').ComponentType<any> | null, Function]} */
  const [CrystalBall, setCrystalBall] = useState(null);
  const primaryRef = useRef(null);
  // 每次发起或结束体验都换号：过期的加载结果不再挂载
  const requestRef = useRef(0);
  const reducedMotion = usePrefersReducedMotion();
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  // 组件卸载后仍在途的 import 结果直接作废
  useEffect(
    () => () => {
      requestRef.current += 1;
    },
    []
  );

  // 偏好开启即暂停；偏好关闭不自动恢复，由用户按「继续」
  useEffect(() => {
    if (reducedMotion) setPaused(true);
  }, [reducedMotion]);

  const handleUnavailable = useCallback(() => {
    setCrystalBall(null);
    setPaused(false);
    setPhase('unsupported');
  }, []);

  const start = useCallback(async () => {
    const request = requestRef.current + 1;
    requestRef.current = request;
    setPhase('loading');
    try {
      const module = await import('./cases/CrystalizedBall.jsx');
      if (requestRef.current !== request) return;
      setCrystalBall(() => module.default);
      // 读取完成时的最新偏好：加载中途开启偏好不会被覆盖成播放
      setPaused(reducedRef.current);
      setPhase('live');
    } catch {
      if (requestRef.current !== request) return;
      setCrystalBall(null);
      setPhase('failed');
    }
  }, []);

  const end = useCallback(() => {
    requestRef.current += 1;
    setCrystalBall(null);
    setPaused(false);
    setPhase('static');
    primaryRef.current?.focus();
  }, []);

  const onPrimary = () => {
    if (phase === 'loading') return;
    if (phase === 'live') {
      setPaused((value) => !value);
      return;
    }
    start();
  };

  const loading = phase === 'loading';
  const live = phase === 'live';
  const hasStill = Boolean(cover) && !coverFailed;
  const showCover = phase !== 'live' && hasStill;
  const primaryLabel = loading ? '正在加载…' : live ? (paused ? '继续' : '暂停') : '启动体验';
  // 没有可显示的静帧时不能说「已切回静帧」
  const status =
    phase === 'live'
      ? paused
        ? '已暂停'
        : '播放中'
      : phase === 'unsupported'
        ? hasStill
          ? '当前环境无法运行 WebGL，已切回静帧。'
          : '当前环境无法运行 WebGL，暂无可显示的静帧。'
        : phase === 'failed'
          ? hasStill
            ? '加载失败，已切回静帧。'
            : '加载失败，暂无可显示的静帧。'
          : '';

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-space-3)]">
      {/* 画面框局部挂 dark：晶球按黑色舞台设计，控件与外层保持当前主题 */}
      <div
        aria-busy={loading || undefined}
        className="dark relative aspect-[4/3] max-h-[60vh] w-full overflow-hidden rounded-[var(--ds-radius-card)] border sm:aspect-[16/9]"
        style={{
          backgroundColor: 'var(--ds-surface-page)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        {showCover ? (
          <img
            src={cover}
            alt="等离子晶球实拍画面"
            onError={() => setCoverFailed(true)}
            className="absolute top-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
          />
        ) : null}
        {!live && !hasStill ? (
          <p
            className="absolute inset-0 flex items-center justify-center px-[var(--ds-space-4)] text-center"
            style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-muted)' }}
          >
            暂无实拍图
          </p>
        ) : null}
        {live && CrystalBall ? (
          <div className="absolute inset-0">
            <CrystalBall
              preset="plasma"
              intro={false}
              paused={paused}
              onUnavailable={handleUnavailable}
            />
          </div>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-[var(--ds-space-2)]">
        <Button
          ref={primaryRef}
          size="sm"
          onClick={onPrimary}
          aria-disabled={loading || undefined}
          aria-busy={loading || undefined}
          className={`rounded-[var(--ds-radius-control)] ${STUDIO_FOCUS_CLASS}`}
          style={{ fontSize: 'var(--ds-font-sm)' }}
        >
          {primaryLabel}
        </Button>
        {live ? (
          <Button
            size="sm"
            variant="outline"
            onClick={end}
            className={`rounded-[var(--ds-radius-control)] ${STUDIO_FOCUS_CLASS}`}
            style={{ fontSize: 'var(--ds-font-sm)' }}
          >
            结束体验
          </Button>
        ) : null}

        <p
          role="status"
          className="min-w-0"
          style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-muted)' }}
        >
          {status}
        </p>
      </div>
    </div>
  );
}
