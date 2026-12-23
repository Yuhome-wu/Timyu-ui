import './KubaiIconStudioSection.css';
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PanelRightClose, PanelRightOpen, Pause, Play, RotateCcw, Star } from 'lucide-react';
import KubaiIcon from '../../components/KubaiIcon.jsx';
import { getKubaiAccent } from '../../lib/kubai/palette.js';
import useKubaiFavorites from '../../lib/kubai/useKubaiFavorites.js';
import usePrefersReducedMotion from '../../lib/usePrefersReducedMotion.js';
import { dsFeedbackToast } from '../../design-system/patterns/index.js';
import {
  StudioButton,
  StudioCard,
  StudioFieldLabel,
  StudioFrame,
  StudioFullscreenButton,
  StudioSegmented,
  StudioSliderField,
  StudioToolbar,
  useDocumentHidden,
  useStudioFullscreen,
} from '../StudioFrame.jsx';
import { KubaiErrorBoundary } from './IconStudioSection.jsx';
import KubaiBrowser from './KubaiBrowser.jsx';
import KubaiExport from './KubaiExport.jsx';
import {
  KUBAI_BACKDROP_OPTIONS,
  KUBAI_BADGE_MODE_OPTIONS,
  KUBAI_BADGE_SWATCHES,
  KUBAI_COLOR_SWATCHES,
  KUBAI_DEFAULT_CUSTOM_BADGE,
  KUBAI_DEFAULT_PICKER_HEX,
  KUBAI_LINE_VARIANT_OPTIONS,
  KUBAI_SIZE_PRESETS,
  KUBAI_SIZE_RANGE,
  KUBAI_STROKE_RANGE,
  KUBAI_STUDIO_DEFAULTS,
  KUBAI_STYLE_LABELS,
  KUBAI_STYLE_TYPES,
  KUBAI_TRIGGER_LABELS,
  KUBAI_TRIGGER_OPTIONS,
  buildKubaiExportConfig,
  cssColorToPickerHex,
  detectKubaiBadgeSupport,
  normalizeHexColor,
  resolveKubaiBadgeColor,
  resolveKubaiCssColor,
  resolveKubaiEffectiveColor,
  resolveKubaiTriggerProps,
} from './kubaiStudioConfig.js';

/**
 * 在浏览器中用临时隐藏节点将非 hex / 非 var() 合法 CSS 颜色转为 6 位 hex（供原生 color input 同步）。
 * 优先复用缓存的根样式对象，避免重复触发 getComputedStyle。
 *
 * @param {string} rawValue
 * @param {{ getPropertyValue?: (name: string) => string } | null} styleProxy
 * @returns {string}
 */
function resolveColorInputHex(rawValue, styleProxy) {
  const direct = normalizeHexColor(rawValue);
  if (direct) return direct;
  const resolved = resolveKubaiCssColor(rawValue, styleProxy);
  const resolvedHex = cssColorToPickerHex(resolved);
  if (resolvedHex) return resolvedHex;
  if (
    !resolved ||
    typeof document === 'undefined' ||
    !document.body ||
    typeof getComputedStyle !== 'function'
  ) {
    return '';
  }
  const probe = document.createElement('span');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  probe.style.pointerEvents = 'none';
  probe.style.color = resolved;
  if (!probe.style.color) return '';
  try {
    document.body.appendChild(probe);
    return cssColorToPickerHex(getComputedStyle(probe).color);
  } catch {
    return '';
  } finally {
    probe.remove();
  }
}

/**
 * 实验室 Kubai 动态图标工坊（按需懒加载）。
 *
 * 组合并行契约组件：
 * - `KubaiIcon`（图标渲染，click / manual 映射为 trigger="none" 与受控 hover）
 * - `KubaiBrowser`（图标浏览、风格切换、收藏交互）
 * - `useKubaiFavorites`（收藏状态持久化与错误反馈）
 * - `KubaiExport`（基于仅包裹主图的 previewRef 导出）
 */
export default function KubaiIconStudioSection() {
  const { frameRef, isFullscreen, toggleFullscreen } = useStudioFullscreen();
  const hidden = useDocumentHidden();
  const reducedMotion = usePrefersReducedMotion();
  const previewRef = useRef(null);
  const stageRef = useRef(null);
  const bodyRef = useRef(null);
  const panelId = useId();
  const colorInputId = useId();
  const badgeInputId = useId();

  const {
    favorites: rawFavorites,
    toggleFavorite,
    error: favoritesError,
  } = useKubaiFavorites();
  const favorites = useMemo(
    () => (Array.isArray(rawFavorites) ? rawFavorites : []),
    [rawFavorites]
  );

  const [name, setName] = useState(KUBAI_STUDIO_DEFAULTS.name);
  const [styleType, setStyleType] = useState(KUBAI_STUDIO_DEFAULTS.styleType);
  const [size, setSize] = useState(KUBAI_STUDIO_DEFAULTS.size);
  const [colorMode, setColorMode] = useState(KUBAI_STUDIO_DEFAULTS.colorMode);
  const [color, setColor] = useState(KUBAI_STUDIO_DEFAULTS.color);
  const [trigger, setTrigger] = useState(KUBAI_STUDIO_DEFAULTS.trigger);
  const [backdrop, setBackdrop] = useState(KUBAI_STUDIO_DEFAULTS.backdrop);
  const [strokeWidth, setStrokeWidth] = useState(KUBAI_STUDIO_DEFAULTS.strokeWidth);
  const [variant, setVariant] = useState(KUBAI_STUDIO_DEFAULTS.variant);
  const [badgeMode, setBadgeMode] = useState(KUBAI_STUDIO_DEFAULTS.badgeMode);
  const [customBadgeColor, setCustomBadgeColor] = useState(
    KUBAI_STUDIO_DEFAULTS.customBadgeColor
  );
  const [panelOpen, setPanelOpen] = useState(
    () => typeof window === 'undefined' || window.matchMedia('(min-width: 768px)').matches
  );

  // 运行时播放态默认静止，切换图标/风格或开启减少动态时自动归零。
  const [clickActive, setClickActive] = useState(false);
  const [manualActive, setManualActive] = useState(false);
  const [previewActive, setPreviewActive] = useState(false);
  const [iconRetryKey, setIconRetryKey] = useState(0);
  const [browserRetryKey, setBrowserRetryKey] = useState(0);
  const [exportRetryKey, setExportRetryKey] = useState(0);
  const [resolvedPickerHex, setResolvedPickerHex] = useState(KUBAI_DEFAULT_PICKER_HEX);
  const [themeRevision, setThemeRevision] = useState(0);
  const [badgeSupport, setBadgeSupport] = useState({
    loaded: false,
    hasBadge: false,
    semanticSupported: false,
  });

  // 仅在主题变更时读取并缓存根元素令牌计算样式，避免无关交互重复计算。
  const tokenSnapshot = useMemo(() => {
    const rootStyle =
      typeof window !== 'undefined' && typeof getComputedStyle === 'function'
        ? getComputedStyle(document.documentElement)
        : null;
    const cache = new Map();
    const styleProxy = rootStyle
      ? {
          getPropertyValue: (tokenName) => {
            if (cache.has(tokenName)) return cache.get(tokenName);
            const value = rootStyle.getPropertyValue(tokenName).trim();
            cache.set(tokenName, value);
            return value;
          },
        }
      : null;
    const swatchHexMap = Object.fromEntries(
      [...KUBAI_COLOR_SWATCHES, ...KUBAI_BADGE_SWATCHES].map((swatch) => [
        swatch.token,
        cssColorToPickerHex(resolveKubaiCssColor(swatch.value, styleProxy)),
      ])
    );
    return { styleProxy, swatchHexMap };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeRevision]);

  const { styleProxy, swatchHexMap } = tokenSnapshot;
  const autoAccentToken = useMemo(() => getKubaiAccent(name) || '', [name]);
  const rawCustomColor = color.trim() || 'currentColor';
  const rawIconColor = resolveKubaiEffectiveColor({
    colorMode,
    customColor: rawCustomColor,
    autoAccent: autoAccentToken,
  });

  // 按缓存的根令牌计算样式解析真实色值，确保主预览、取色器与导出一致，且不把 var() 传给官方包。
  const iconColorProp = useMemo(
    () => resolveKubaiCssColor(rawIconColor, styleProxy) || 'currentColor',
    [rawIconColor, styleProxy]
  );
  const autoAccentHex = useMemo(
    () => cssColorToPickerHex(resolveKubaiCssColor(autoAccentToken, styleProxy)),
    [autoAccentToken, styleProxy]
  );
  const resolvedCustomBadgeColor = useMemo(
    () => resolveKubaiCssColor(customBadgeColor, styleProxy),
    [customBadgeColor, styleProxy]
  );

  const stopPlayback = useCallback(() => {
    setClickActive(false);
    setManualActive(false);
    setPreviewActive(false);
  }, []);

  // 系统开启减少动态或页面隐藏时立即停止，恢复后也不自动续播。
  useEffect(() => {
    if (reducedMotion || hidden) stopPlayback();
  }, [reducedMotion, hidden, stopPlayback]);

  // 订阅根元素主题类变化，用于重新解析令牌色值与 currentColor 取色器。
  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver !== 'function') {
      return undefined;
    }
    const observer = new MutationObserver(() => {
      setThemeRevision((value) => value + 1);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // 仅在主色非 6 位 hex（如 currentColor 或命名色）时读取容器真实解析色，并在过渡结束后二次同步。
  const directIconHex = useMemo(() => normalizeHexColor(iconColorProp), [iconColorProp]);
  useLayoutEffect(() => {
    if (directIconHex) return undefined;
    const node = previewRef.current;
    const stageNode = stageRef.current;
    if (!node || typeof window === 'undefined' || typeof getComputedStyle !== 'function') {
      return undefined;
    }
    const readColor = () => {
      const hex = cssColorToPickerHex(getComputedStyle(node).color);
      if (hex) setResolvedPickerHex((prev) => (prev === hex ? prev : hex));
    };
    readColor();
    const rafId = window.requestAnimationFrame(readColor);
    const onTransitionDone = (event) => {
      if (!event.propertyName || event.propertyName === 'color') readColor();
    };
    stageNode?.addEventListener('transitionend', onTransitionDone);
    stageNode?.addEventListener('transitioncancel', onTransitionDone);
    return () => {
      window.cancelAnimationFrame(rafId);
      stageNode?.removeEventListener('transitionend', onTransitionDone);
      stageNode?.removeEventListener('transitioncancel', onTransitionDone);
    };
  }, [directIconHex, iconColorProp, backdrop, themeRevision]);

  // 基于当前实际渲染的 Kubai SVG DOM 检测是否包含徽章层及语义 tone。
  useEffect(() => {
    const node = previewRef.current;
    if (!node) return undefined;
    const syncBadgeSupport = () => {
      const next = detectKubaiBadgeSupport(node, badgeMode);
      setBadgeSupport((prev) =>
        prev.loaded === next.loaded &&
        prev.hasBadge === next.hasBadge &&
        prev.semanticSupported === next.semanticSupported
          ? prev
          : next
      );
    };
    syncBadgeSupport();
    const observer = new MutationObserver(syncBadgeSupport);
    observer.observe(node, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style'],
    });
    return () => observer.disconnect();
  }, [styleType, name, variant, strokeWidth, badgeMode, iconRetryKey]);

  const handleSelectName = useCallback(
    (nextName) => {
      if (typeof nextName !== 'string') return;
      const trimmed = nextName.trim();
      if (!trimmed) return;
      setName(trimmed);
      stopPlayback();
    },
    [stopPlayback]
  );

  const handleStyleChange = useCallback(
    (nextStyle, nextName) => {
      if (!KUBAI_STYLE_TYPES.includes(nextStyle)) return;
      setStyleType(nextStyle);
      if (typeof nextName === 'string' && nextName.trim()) {
        setName(nextName.trim());
      }
      stopPlayback();
    },
    [stopPlayback]
  );

  const handleTriggerChange = useCallback(
    (nextTrigger) => {
      setTrigger(nextTrigger);
      stopPlayback();
    },
    [stopPlayback]
  );

  const handleTogglePanel = useCallback(() => {
    setPanelOpen((current) => {
      const next = !current;
      if (
        next &&
        typeof window !== 'undefined' &&
        !window.matchMedia('(min-width: 1280px)').matches
      ) {
        bodyRef.current?.scrollTo?.({ top: 0 });
      }
      return next;
    });
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (reducedMotion || hidden) return;
    if (trigger === 'click') {
      setClickActive((value) => !value);
      return;
    }
    if (trigger === 'manual') {
      setManualActive((value) => !value);
      return;
    }
    setPreviewActive((value) => !value);
  }, [reducedMotion, hidden, trigger]);

  const handleStageActivate = useCallback(() => {
    if (reducedMotion || hidden) return;
    if (trigger === 'click') {
      setClickActive((value) => !value);
    } else if (trigger === 'manual') {
      setManualActive((value) => !value);
    }
  }, [reducedMotion, hidden, trigger]);

  const handleReset = useCallback(() => {
    setName(KUBAI_STUDIO_DEFAULTS.name);
    setStyleType(KUBAI_STUDIO_DEFAULTS.styleType);
    setSize(KUBAI_STUDIO_DEFAULTS.size);
    setColorMode(KUBAI_STUDIO_DEFAULTS.colorMode);
    setColor(KUBAI_STUDIO_DEFAULTS.color);
    setTrigger(KUBAI_STUDIO_DEFAULTS.trigger);
    setBackdrop(KUBAI_STUDIO_DEFAULTS.backdrop);
    setStrokeWidth(KUBAI_STUDIO_DEFAULTS.strokeWidth);
    setVariant(KUBAI_STUDIO_DEFAULTS.variant);
    setBadgeMode(KUBAI_STUDIO_DEFAULTS.badgeMode);
    setCustomBadgeColor(KUBAI_STUDIO_DEFAULTS.customBadgeColor);
    stopPlayback();
    setIconRetryKey((value) => value + 1);
    dsFeedbackToast.info('已恢复默认图标与参数，动画保持静止');
  }, [stopPlayback]);

  const resolvedTrigger = useMemo(
    () =>
      resolveKubaiTriggerProps({
        trigger,
        reducedMotion,
        hidden,
        clickActive,
        manualActive,
        previewActive,
      }),
    [trigger, reducedMotion, hidden, clickActive, manualActive, previewActive]
  );

  // 语义色检测需要给 KubaiIcon 传入 semantic；无徽章时不再下发无效的 badgeColor。
  const requestedBadgeColor = useMemo(
    () =>
      badgeSupport.hasBadge
        ? resolveKubaiBadgeColor(badgeMode, resolvedCustomBadgeColor)
        : undefined,
    [badgeSupport.hasBadge, badgeMode, resolvedCustomBadgeColor]
  );

  const exportConfig = useMemo(
    () =>
      buildKubaiExportConfig({
        name,
        styleType,
        size,
        color: iconColorProp,
        trigger,
        strokeWidth,
        variant,
        badgeMode,
        customBadgeColor: resolvedCustomBadgeColor,
        hasBadge: badgeSupport.hasBadge,
        semanticSupported: badgeSupport.semanticSupported,
      }),
    [
      name,
      styleType,
      size,
      iconColorProp,
      trigger,
      strokeWidth,
      variant,
      badgeMode,
      resolvedCustomBadgeColor,
      badgeSupport.hasBadge,
      badgeSupport.semanticSupported,
    ]
  );

  const favoriteKey = `${styleType}:${name}`;
  const isFavorite = favorites.includes(favoriteKey);
  const styleLabel = KUBAI_STYLE_LABELS[styleType] ?? styleType;
  const triggerLabel = KUBAI_TRIGGER_LABELS[trigger] ?? trigger;
  const pickerColor = directIconHex || resolvedPickerHex || KUBAI_DEFAULT_PICKER_HEX;
  const pickerBadgeColor =
    useMemo(
      () => resolveColorInputHex(resolvedCustomBadgeColor || KUBAI_DEFAULT_CUSTOM_BADGE, styleProxy),
      [resolvedCustomBadgeColor, styleProxy]
    ) || KUBAI_DEFAULT_PICKER_HEX;

  const handleSelectAutoColor = useCallback(() => {
    setColorMode('auto');
  }, []);

  const handleSelectCurrentColor = useCallback(() => {
    setColorMode('custom');
    setColor('currentColor');
  }, []);

  const handleSelectColorSwatch = useCallback(
    (swatch) => {
      const resolved = resolveKubaiCssColor(swatch.value, styleProxy);
      setColorMode('custom');
      setColor(resolved || swatch.value);
    },
    [styleProxy]
  );

  const handleColorInputChange = useCallback((nextValue) => {
    setColorMode('custom');
    setColor(nextValue);
  }, []);

  const handleSelectBadgeSwatch = useCallback(
    (swatch) => {
      const resolved = resolveKubaiCssColor(swatch.value, styleProxy);
      setCustomBadgeColor(resolved || swatch.value);
    },
    [styleProxy]
  );

  const handleBadgeModeChange = useCallback(
    (nextMode) => {
      setBadgeMode(nextMode);
      if (nextMode === 'custom') {
        setCustomBadgeColor((current) => {
          const trimmed = String(current ?? '').trim();
          if (!trimmed || trimmed === KUBAI_DEFAULT_CUSTOM_BADGE) {
            return resolveKubaiCssColor(KUBAI_DEFAULT_CUSTOM_BADGE, styleProxy);
          }
          return current;
        });
      }
    },
    [styleProxy]
  );

  const statusLabel = reducedMotion
    ? '已减少动态 · 静止'
    : hidden
      ? '页面隐藏 · 已暂停'
      : resolvedTrigger.isPlaying
        ? '演示中'
        : trigger === 'hover'
          ? '静止 · 悬停预览'
          : trigger === 'click'
            ? '静止 · 点击切换'
            : '静止 · 点击播放';

  const interactiveStage = trigger === 'click' || trigger === 'manual';
  const stageActionLabel =
    trigger === 'click'
      ? resolvedTrigger.isPlaying
        ? `停止 ${name} 动画`
        : `点击演示 ${name} 动画`
      : resolvedTrigger.isPlaying
        ? `停止 ${name} 手动演示`
        : `播放 ${name} 手动演示`;

  const iconNode = (
    <KubaiErrorBoundary
      compact
      resetKey={`${styleType}:${name}:${iconRetryKey}`}
      message={`图标 ${name} 加载失败`}
      retryLabel="重试图标"
      onRetry={() => setIconRetryKey((value) => value + 1)}
    >
      <KubaiIcon
        key={`${styleType}:${name}:${iconRetryKey}`}
        name={name}
        styleType={styleType}
        size={size}
        color={iconColorProp}
        trigger={resolvedTrigger.trigger}
        hover={resolvedTrigger.hover}
        strokeWidth={styleType === 'line' ? strokeWidth : undefined}
        variant={styleType === 'line' ? variant : undefined}
        badgeColor={requestedBadgeColor}
        title={`${name}（${styleLabel}）`}
      />
    </KubaiErrorBoundary>
  );

  return (
    <StudioFrame frameRef={frameRef} isFullscreen={isFullscreen} label="Kubai 动态图标全屏预览">
      {favoritesError ? (
        <div
          role="status"
          aria-live="polite"
          className="shrink-0 rounded-[var(--ds-radius-control)] border px-[var(--ds-space-3)] py-[var(--ds-space-2)]"
          style={{
            backgroundColor: 'var(--ds-status-warning-bg)',
            borderColor: 'var(--ds-status-warning-border)',
            color: 'var(--ds-status-warning-text)',
            fontSize: 'var(--ds-font-xs)',
          }}
        >
          {favoritesError}
        </div>
      ) : null}

      <StudioCard className="kubai-studio-card" overflow="hidden">
        <div className="shrink-0">
          <StudioToolbar
            title="Kubai 动态图标"
            actions={
              <>
                <StudioButton
                  icon={resolvedTrigger.isPlaying ? Pause : Play}
                  pressed={resolvedTrigger.isPlaying}
                  disabled={hidden || reducedMotion}
                  title={
                    reducedMotion
                      ? '系统已开启减少动态，动画演示已停用'
                      : hidden
                        ? '页面隐藏时动画演示已停用'
                        : undefined
                  }
                  aria-label={resolvedTrigger.isPlaying ? '停止图标演示' : '播放图标演示'}
                  onClick={handleTogglePlay}
                >
                  {resolvedTrigger.isPlaying ? '停止' : '播放'}
                </StudioButton>
                <StudioButton icon={RotateCcw} onClick={handleReset}>
                  重置
                </StudioButton>
                <StudioButton
                  icon={panelOpen ? PanelRightClose : PanelRightOpen}
                  pressed={!panelOpen}
                  aria-expanded={panelOpen}
                  aria-controls={panelId}
                  onClick={handleTogglePanel}
                >
                  {panelOpen ? '收起参数' : '展开参数'}
                </StudioButton>
                <StudioFullscreenButton isFullscreen={isFullscreen} onToggle={toggleFullscreen} />
              </>
            }
          />
        </div>

        <div
          ref={bodyRef}
          className={`kubai-studio-body${panelOpen ? ' is-panel-open' : ''}`}
        >
          <div ref={stageRef} className="kubai-stage" data-bg={backdrop}>
            <div className="kubai-stage-top">
              <span className="kubai-stage-pill">{styleLabel}</span>
              <StudioButton
                icon={Star}
                pressed={isFavorite}
                aria-label={
                  isFavorite
                    ? `取消收藏 ${name}（${styleLabel}）`
                    : `收藏 ${name}（${styleLabel}）`
                }
                onClick={() => toggleFavorite?.(styleType, name)}
              >
                {isFavorite ? '已收藏' : '收藏'}
              </StudioButton>
            </div>

            <div className="kubai-stage-center">
              {interactiveStage ? (
                <button
                  type="button"
                  className="kubai-hotspot"
                  aria-label={stageActionLabel}
                  aria-pressed={resolvedTrigger.isPlaying}
                  disabled={reducedMotion || hidden}
                  onClick={handleStageActivate}
                >
                  <span
                    ref={previewRef}
                    className="kubai-preview-only"
                    style={{ color: iconColorProp }}
                  >
                    {iconNode}
                  </span>
                </button>
              ) : (
                <div className="kubai-hotspot" data-trigger="hover">
                  <span
                    ref={previewRef}
                    className="kubai-preview-only"
                    style={{ color: iconColorProp }}
                  >
                    {iconNode}
                  </span>
                </div>
              )}
            </div>

            <div className="kubai-stage-meta">
              <span className="kubai-stage-pill">
                {name} · {size}px · {triggerLabel}
              </span>
              <span role="status" aria-live="polite" className="kubai-stage-pill">
                {statusLabel}
              </span>
            </div>
          </div>

          {panelOpen ? (
            <aside id={panelId} aria-label="参数与导出" className="kubai-panel">
              <div className="kubai-panel-section">
                <p
                  className="font-semibold"
                  style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-primary)' }}
                >
                  参数调整
                </p>

                <div className="space-y-[var(--ds-space-2)]">
                  <StudioSliderField
                    label="Size"
                    hint="尺寸"
                    display={`${size}px`}
                    min={KUBAI_SIZE_RANGE.min}
                    max={KUBAI_SIZE_RANGE.max}
                    step={KUBAI_SIZE_RANGE.step}
                    value={size}
                    onChange={setSize}
                  />
                  <div
                    role="group"
                    aria-label="常用尺寸"
                    className="flex flex-wrap items-center gap-[var(--ds-space-1)]"
                  >
                    {KUBAI_SIZE_PRESETS.map((preset) => (
                      <StudioButton
                        key={preset}
                        pressed={size === preset}
                        onClick={() => setSize(preset)}
                      >
                        {preset}
                      </StudioButton>
                    ))}
                  </div>
                </div>

                <div className="space-y-[var(--ds-space-2)]">
                  <StudioFieldLabel
                    label="Color"
                    hint="主色"
                    value={colorMode === 'auto' ? `自动 · ${iconColorProp}` : rawCustomColor}
                  />
                  <div role="group" aria-label="主色预设" className="kubai-swatch-row">
                    <button
                      type="button"
                      className="kubai-auto-btn"
                      aria-label="自动配色（跟随同名图标色）"
                      title={
                        autoAccentHex
                          ? `自动配色 · 跟随同名图标色 ${autoAccentHex}`
                          : '自动配色 · 跟随同名图标色'
                      }
                      aria-pressed={colorMode === 'auto'}
                      onClick={handleSelectAutoColor}
                    >
                      <span
                        aria-hidden="true"
                        className="kubai-auto-dot"
                        style={{ backgroundColor: autoAccentToken || 'var(--ds-text-primary)' }}
                      />
                      <span>自动</span>
                    </button>
                    <button
                      type="button"
                      className="kubai-swatch-btn"
                      aria-label="跟随文字色 currentColor"
                      title="跟随文字色 currentColor"
                      aria-pressed={colorMode === 'custom' && rawCustomColor === 'currentColor'}
                      onClick={handleSelectCurrentColor}
                    >
                      <span
                        aria-hidden="true"
                        className="kubai-swatch-dot"
                        style={{ backgroundColor: 'var(--ds-text-primary)' }}
                      />
                    </button>
                    {KUBAI_COLOR_SWATCHES.map((swatch) => {
                      const swatchHex = swatchHexMap[swatch.token] || '';
                      const selected = Boolean(
                        colorMode === 'custom' &&
                          swatchHex &&
                          (cssColorToPickerHex(iconColorProp) || '').toLowerCase() ===
                            swatchHex.toLowerCase()
                      );
                      return (
                        <button
                          key={swatch.token}
                          type="button"
                          className="kubai-swatch-btn"
                          aria-label={`主色 ${swatch.label}${swatchHex ? ` ${swatchHex}` : ''}`}
                          title={`${swatch.label}${swatchHex ? ` ${swatchHex}` : ` (${swatch.token})`}`}
                          aria-pressed={selected}
                          onClick={() => handleSelectColorSwatch(swatch)}
                        >
                          <span
                            aria-hidden="true"
                            className="kubai-swatch-dot"
                            style={{ backgroundColor: swatch.value }}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-[var(--ds-space-2)]">
                    <input
                      id={colorInputId}
                      type="color"
                      aria-label="选择主色"
                      value={pickerColor}
                      onChange={(event) => handleColorInputChange(event.target.value)}
                      className="kubai-color-input"
                    />
                    <input
                      type="text"
                      aria-label="主色 CSS 值"
                      value={colorMode === 'auto' ? iconColorProp : color}
                      placeholder="currentColor"
                      onChange={(event) => handleColorInputChange(event.target.value)}
                      className="kubai-color-text"
                    />
                  </div>
                </div>

                <StudioSegmented
                  label="Trigger"
                  hint="触发方式"
                  ariaLabel="触发方式"
                  options={KUBAI_TRIGGER_OPTIONS}
                  value={trigger}
                  columns={3}
                  onChange={handleTriggerChange}
                />

                <StudioSegmented
                  label="Background"
                  hint="画布背景"
                  ariaLabel="画布背景"
                  options={KUBAI_BACKDROP_OPTIONS}
                  value={backdrop}
                  columns={2}
                  onChange={setBackdrop}
                />

                {styleType === 'line' ? (
                  <>
                    <StudioSliderField
                      label="Stroke Width"
                      hint="线宽"
                      display={strokeWidth.toFixed(2)}
                      min={KUBAI_STROKE_RANGE.min}
                      max={KUBAI_STROKE_RANGE.max}
                      step={KUBAI_STROKE_RANGE.step}
                      value={strokeWidth}
                      onChange={(next) => setStrokeWidth(Number(next.toFixed(2)))}
                    />
                    <StudioSegmented
                      label="Variant"
                      hint="线性变体"
                      ariaLabel="线性变体"
                      options={KUBAI_LINE_VARIANT_OPTIONS}
                      value={variant}
                      columns={2}
                      onChange={setVariant}
                    />
                  </>
                ) : null}

                {badgeSupport.hasBadge ? (
                  <div className="space-y-[var(--ds-space-2)]">
                    <StudioSegmented
                      label="Badge Color"
                      hint="徽章颜色"
                      ariaLabel="徽章颜色"
                      options={KUBAI_BADGE_MODE_OPTIONS}
                      value={badgeMode}
                      columns={3}
                      onChange={handleBadgeModeChange}
                    />
                    {badgeMode === 'semantic' && !badgeSupport.semanticSupported ? (
                      <p
                        role="status"
                        aria-live="polite"
                        style={{
                          fontSize: 'var(--ds-font-xs)',
                          color: 'var(--ds-text-muted)',
                          lineHeight: 1.5,
                        }}
                      >
                        当前图标无预设语义色，保留原色；可切换「自定义」指定颜色。
                      </p>
                    ) : null}
                    {badgeMode === 'custom' ? (
                      <div className="space-y-[var(--ds-space-2)]">
                        <div role="group" aria-label="徽章色预设" className="kubai-swatch-row">
                          {KUBAI_BADGE_SWATCHES.map((swatch) => {
                            const swatchHex = swatchHexMap[swatch.token] || '';
                            const selected = Boolean(
                              swatchHex &&
                                (cssColorToPickerHex(resolvedCustomBadgeColor) || '').toLowerCase() ===
                                  swatchHex.toLowerCase()
                            );
                            return (
                              <button
                                key={swatch.token}
                                type="button"
                                className="kubai-swatch-btn"
                                aria-label={`徽章色 ${swatch.label}${swatchHex ? ` ${swatchHex}` : ''}`}
                                title={`${swatch.label}${swatchHex ? ` ${swatchHex}` : ` (${swatch.token})`}`}
                                aria-pressed={selected}
                                onClick={() => handleSelectBadgeSwatch(swatch)}
                              >
                                <span
                                  aria-hidden="true"
                                  className="kubai-swatch-dot"
                                  style={{ backgroundColor: swatch.value }}
                                />
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex items-center gap-[var(--ds-space-2)]">
                          <input
                            id={badgeInputId}
                            type="color"
                            aria-label="选择徽章颜色"
                            value={pickerBadgeColor}
                            onChange={(event) => setCustomBadgeColor(event.target.value)}
                            className="kubai-color-input"
                          />
                          <input
                            type="text"
                            aria-label="徽章颜色 CSS 值"
                            value={customBadgeColor}
                            placeholder={pickerBadgeColor}
                            onChange={(event) => setCustomBadgeColor(event.target.value)}
                            className="kubai-color-text"
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="kubai-panel-export">
                <p
                  className="font-semibold"
                  style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-primary)' }}
                >
                  导出
                </p>
                <KubaiErrorBoundary
                  resetKey={exportRetryKey}
                  message="导出面板加载失败，请重试。"
                  retryLabel="重试导出"
                  onRetry={() => setExportRetryKey((value) => value + 1)}
                >
                  <KubaiExport config={exportConfig} previewRef={previewRef} />
                </KubaiErrorBoundary>
              </div>
            </aside>
          ) : null}

          <div className="kubai-browser-wrap">
            <KubaiErrorBoundary
              resetKey={browserRetryKey}
              message="图标浏览列表加载失败，请重试。"
              retryLabel="重试列表"
              onRetry={() => setBrowserRetryKey((value) => value + 1)}
            >
              <KubaiBrowser
                name={name}
                styleType={styleType}
                onSelect={handleSelectName}
                onStyleChange={handleStyleChange}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
              />
            </KubaiErrorBoundary>
          </div>
        </div>
      </StudioCard>
    </StudioFrame>
  );
}
