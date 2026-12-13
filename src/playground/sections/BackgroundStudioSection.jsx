import { useEffect, useMemo, useState } from 'react';
import usePrefersReducedMotion from '@/lib/usePrefersReducedMotion';
import {
  Grid3x3,
  Pause,
  PanelRightClose,
  PanelRightOpen,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  Button,
  Grainient,
  JellyRadio,
  ShapeGrid,
  Switch,
} from '../../design-system/primitives/index.js';
import { dsFeedbackToast } from '../../design-system/patterns/index.js';
import {
  BACKGROUND_STUDIO_DEFAULTS,
  DIRECTION_OPTIONS,
  GRAINIENT_PRESETS,
  GRAINIENT_TYPES,
  SHAPE_GRID_PRESETS,
  SHAPE_HOVER_SWATCHES,
  SHAPE_OPTIONS,
  toConfigJson,
} from '../../design-system/fixtures/studio.fixtures.js';
import {
  STUDIO_FOCUS_CLASS,
  StudioButton,
  StudioCard,
  StudioExport,
  StudioFieldLabel,
  StudioFrame,
  StudioFullscreenButton,
  StudioHeading,
  StudioSegmented,
  StudioSliderField,
  StudioToolbar,
  useDocumentHidden,
  useStudioFullscreen,
  useTokenColor,
} from '../StudioFrame.jsx';

// Shape Grid（Canvas 2D 交互几何网格）与 Grainient（WebGL2 颗粒流体渐变）
const STUDIO_ITEMS = [
  {
    id: 'shape-grid',
    name: 'Shape Grid',
    icon: Grid3x3,
  },
  {
    id: 'grainient',
    name: 'Grainient',
    icon: Sparkles,
  },
];

const STUDIO_RADIO_ITEMS = STUDIO_ITEMS.map(({ id, name, icon: Icon }) => ({
  value: id,
  label: name,
  icon: <Icon className="size-[var(--ds-space-3)]" aria-hidden="true" />,
}));

const SHAPE_SEGMENTS = SHAPE_OPTIONS.map((shape) => ({ id: shape, label: shape }));

/**
 * 动态背景工坊：Shape Grid 与 Grainient 两个实验共用一套工具栏、参数区与导出。
 *
 * 全屏用覆盖视口的页内沉浸模式（不依赖原生 Fullscreen API）；参数面板收起后画布获得完整宽度。
 * 初始与重置后都保持暂停，页面隐藏或系统减少动态时停用循环，仍可手动调参。
 */
export default function BackgroundStudioSection() {
  const { frameRef, isFullscreen, toggleFullscreen } = useStudioFullscreen();
  const hidden = useDocumentHidden();
  const reducedMotion = usePrefersReducedMotion();
  // 网格线用主题令牌色渲染：canvas 无法解析 CSS 变量，先取实际色值
  const gridLineColor = useTokenColor('--ds-text-muted');

  const [activeBg, setActiveBg] = useState(BACKGROUND_STUDIO_DEFAULTS.kind);
  const [paused, setPaused] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);

  const [shapePreset, setShapePreset] = useState(BACKGROUND_STUDIO_DEFAULTS.shapePreset);
  const [shapeCfg, setShapeCfg] = useState(SHAPE_GRID_PRESETS[BACKGROUND_STUDIO_DEFAULTS.shapePreset].config);
  const [grainPreset, setGrainPreset] = useState(BACKGROUND_STUDIO_DEFAULTS.grainPreset);
  const [grainCfg, setGrainCfg] = useState(GRAINIENT_PRESETS[BACKGROUND_STUDIO_DEFAULTS.grainPreset].config);

  const currentItem = STUDIO_ITEMS.find((item) => item.id === activeBg) ?? STUDIO_ITEMS[0];
  // 页面隐藏或系统减少动态时同样停用循环；reduce 在首帧就计入，避免误报“循环中”
  const stopped = paused || hidden || reducedMotion;
  // Grainient 在系统减少动态时会关闭指针搅动与点击漩涡，此时不显示失效的交互提示
  const interactionHint =
    activeBg === 'shape-grid'
      ? '移动或点击网格'
      : reducedMotion
        ? ''
        : grainCfg.clickSwirl
          ? '移动或点击画面'
          : '移动指针搅动渐变';
  const isStaticCanvas =
    activeBg === 'shape-grid'
      ? shapeCfg.direction === 'none' || shapeCfg.speed === 0
      : grainCfg.speed === 0 && grainCfg.grainAmount === 0;
  const statusLabel = reducedMotion
    ? '已减少动态'
    : hidden
      ? '页面隐藏 · 已停用循环'
      : stopped
        ? '已暂停'
        : isStaticCanvas
          ? '已静止'
          : '循环中';

  // 系统切到减少动态时立即停掉自动播放；切回 no-preference 也不自动恢复，等用户主动播放
  useEffect(() => {
    if (reducedMotion) setPaused(true);
  }, [reducedMotion]);

  const applyShapePreset = (key) => {
    const preset = SHAPE_GRID_PRESETS[key];
    if (!preset) return;
    setShapePreset(key);
    setShapeCfg({ ...preset.config });
  };

  const applyGrainPreset = (key) => {
    const preset = GRAINIENT_PRESETS[key];
    if (!preset) return;
    setGrainPreset(key);
    setGrainCfg({ ...preset.config, colors: [...preset.config.colors] });
  };

  // 重置只还原当前预设的默认参数，并回到暂停，不自动播放
  const handleReset = () => {
    setPaused(true);
    if (activeBg === 'shape-grid') applyShapePreset(shapePreset);
    else applyGrainPreset(grainPreset);
    dsFeedbackToast.info('已恢复当前预设的默认参数，预览保持暂停');
  };

  const generatedCode = useMemo(() => {
    if (activeBg === 'shape-grid') {
      return `import { ShapeGrid } from '@/design-system/primitives';

<div className="relative h-[calc(var(--ds-space-10)*8)] overflow-hidden rounded-[var(--ds-radius-card)] border">
  <ShapeGrid
    shape="${shapeCfg.shape}"
    direction="${shapeCfg.direction}"
    speed={${shapeCfg.speed}}
    cellSize={${shapeCfg.cellSize}}
    trail={${shapeCfg.trail}}
    hoverColor="${shapeCfg.hoverColor}"
    rainbow={${shapeCfg.rainbow}}
  />
</div>`;
    }

    const colorsLiteral = grainCfg.colors.map((color) => `'${color}'`).join(', ');
    return `import { Grainient } from '@/design-system/primitives';

<div className="relative h-[calc(var(--ds-space-10)*8)] overflow-hidden rounded-[var(--ds-radius-card)] border">
  <Grainient
    colors={[${colorsLiteral}]}
    type="${grainCfg.type}"
    angle={${grainCfg.angle}}
    speed={${grainCfg.speed}}
    grainAmount={${grainCfg.grainAmount}}
    silk={${grainCfg.silk}}
    clickSwirl={${grainCfg.clickSwirl}}
    lightMode={${grainCfg.lightMode}}
  />
</div>`;
  }, [activeBg, shapeCfg, grainCfg]);

  const configJson = useMemo(
    () =>
      toConfigJson(
        activeBg === 'shape-grid'
          ? {
              type: 'background',
              kind: 'shape-grid',
              component: 'ShapeGrid',
              preset: shapePreset,
              params: shapeCfg,
            }
          : {
              type: 'background',
              kind: 'grainient',
              component: 'Grainient',
              preset: grainPreset,
              params: grainCfg,
            }
      ),
    [activeBg, shapePreset, shapeCfg, grainPreset, grainCfg]
  );

  return (
    <div className="space-y-[var(--ds-space-6)]">
      <StudioHeading
        title="动态背景"
        english="Background Studio"
      />

      <StudioFrame frameRef={frameRef} isFullscreen={isFullscreen} label="动态背景工作台全屏预览">
        <div
          className={`grid flex-1 grid-cols-1 gap-[var(--ds-space-5)] ${
            panelOpen
              ? 'xl:grid-cols-[minmax(0,1fr)_calc(var(--ds-layout-sidebar-width)+var(--ds-space-12))]'
              : ''
          }`}
        >
          <StudioCard overflow={isFullscreen ? 'visible' : 'hidden'}>
            <StudioToolbar
              sticky={isFullscreen}
              title={currentItem.name}
              meta={
                <div className="mr-[var(--ds-space-1)] max-w-full overflow-x-auto pt-[var(--ds-space-1)]">
                  <JellyRadio
                    items={STUDIO_RADIO_ITEMS}
                    value={activeBg}
                    onChange={setActiveBg}
                    compact
                    ariaLabel="选择背景实验"
                    className="shrink-0"
                  />
                </div>
              }
              actions={
                <>
                  <StudioButton
                    icon={stopped ? Play : Pause}
                    pressed={!stopped}
                    onClick={() => setPaused((value) => !value)}
                    disabled={hidden || reducedMotion}
                    title={
                      reducedMotion
                        ? '系统已开启减少动态，自动播放已停用'
                        : hidden
                          ? '页面隐藏时自动播放已停用'
                          : undefined
                    }
                  >
                    {stopped ? '播放' : '暂停'}
                  </StudioButton>
                  <StudioButton icon={RotateCcw} onClick={handleReset}>
                    重置
                  </StudioButton>
                  <StudioButton
                    icon={panelOpen ? PanelRightClose : PanelRightOpen}
                    pressed={!panelOpen}
                    onClick={() => setPanelOpen((value) => !value)}
                  >
                    {panelOpen ? '收起参数' : '展开参数'}
                  </StudioButton>
                  <StudioFullscreenButton isFullscreen={isFullscreen} onToggle={toggleFullscreen} />
                </>
              }
            />

            <div
              className={`relative flex-1 overflow-hidden ${
                panelOpen ? 'min-h-[68vh]' : 'min-h-[76vh]'
              } ${isFullscreen ? 'rounded-b-[var(--ds-radius-card)]' : ''}`}
              style={{ backgroundColor: 'var(--ds-surface-page)' }}
            >
              {activeBg === 'shape-grid' ? (
                <ShapeGrid
                  key={`shape-grid-${reducedMotion ? 'reduce' : 'motion'}`}
                  shape={shapeCfg.shape}
                  direction={shapeCfg.direction}
                  speed={stopped ? 0 : shapeCfg.speed}
                  cellSize={shapeCfg.cellSize}
                  trail={shapeCfg.trail}
                  hoverColor={shapeCfg.hoverColor}
                  rainbow={shapeCfg.rainbow}
                  lineColor={gridLineColor || undefined}
                  intro={false}
                />
              ) : (
                <Grainient
                  key={`grainient-${reducedMotion ? 'reduce' : 'motion'}`}
                  colors={grainCfg.colors}
                  type={grainCfg.type}
                  angle={grainCfg.angle}
                  speed={stopped ? 0 : grainCfg.speed}
                  grainAmount={grainCfg.grainAmount}
                  silk={grainCfg.silk}
                  grainAnimated={!stopped}
                  clickSwirl={grainCfg.clickSwirl}
                  lightMode={grainCfg.lightMode}
                  intro={false}
                  interactive
                />
              )}

              <div className="pointer-events-none absolute right-[var(--ds-space-4)] bottom-[var(--ds-space-4)] left-[var(--ds-space-4)] z-10 flex flex-wrap items-center justify-between gap-[var(--ds-space-2)]">
                {interactionHint ? (
                  <span
                    className="rounded-[var(--ds-radius-pill)] border px-[var(--ds-space-3)] py-[var(--ds-space-1)] font-medium backdrop-blur-md"
                    style={{
                      fontSize: 'var(--ds-font-xs)',
                      backgroundColor: 'color-mix(in srgb, var(--ds-surface-card) 82%, transparent)',
                      borderColor: 'var(--ds-border-default)',
                      color: 'var(--ds-text-primary)',
                    }}
                  >
                    {interactionHint}
                  </span>
                ) : null}
                <span
                  className="ml-auto rounded-[var(--ds-radius-pill)] border px-[var(--ds-space-2)] py-[var(--ds-space-1)] font-medium backdrop-blur-md"
                  style={{
                    fontSize: 'var(--ds-font-xs)',
                    backgroundColor: 'color-mix(in srgb, var(--ds-surface-card) 86%, transparent)',
                    borderColor: 'var(--ds-border-default)',
                    color: 'var(--ds-text-muted)',
                  }}
                >
                  {statusLabel}
                </span>
              </div>
            </div>
          </StudioCard>

          {panelOpen ? (
            <aside
              aria-label="预设与参数"
              className="min-w-0 space-y-[var(--ds-space-4)]"
            >
              <StudioCard className="gap-[var(--ds-space-3)] p-[var(--ds-space-4)]">
                <p
                  className="font-semibold"
                  style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-primary)' }}
                >
                  Presets · 快捷预设
                </p>
                <div
                  role="group"
                  aria-label="快捷预设"
                  className="grid grid-cols-2 gap-[var(--ds-space-1)]"
                >
                  {Object.entries(
                    activeBg === 'shape-grid' ? SHAPE_GRID_PRESETS : GRAINIENT_PRESETS
                  ).map(([key, item]) => {
                    const selected =
                      activeBg === 'shape-grid' ? key === shapePreset : key === grainPreset;
                    return (
                      <Button
                        key={key}
                        type="button"
                        variant="outline"
                        size="xs"
                        aria-pressed={selected}
                        onClick={() =>
                          activeBg === 'shape-grid' ? applyShapePreset(key) : applyGrainPreset(key)
                        }
                        className={`h-auto min-h-[var(--ds-space-7)] w-full min-w-0 justify-start gap-[var(--ds-space-1)] rounded-[var(--ds-radius-control)] border px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-left text-[length:var(--ds-font-xs)] font-medium text-[color:var(--ds-text-primary)] shadow-none cursor-pointer transition-[background-color,border-color,box-shadow,transform] duration-[var(--ds-duration-fast)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:ring-0 ${STUDIO_FOCUS_CLASS} ${
                          selected
                            ? 'border-[var(--ds-accent-teal)] bg-[var(--ds-accent-teal-soft)] hover:border-[var(--ds-accent-teal)] hover:bg-[color-mix(in_srgb,var(--ds-accent-teal)_22%,var(--ds-surface-card))] hover:text-[color:var(--ds-text-primary)] hover:shadow-[var(--ds-shadow-float)] dark:border-[var(--ds-accent-teal)] dark:bg-[var(--ds-accent-teal-soft)] dark:hover:border-[var(--ds-accent-teal)] dark:hover:bg-[color-mix(in_srgb,var(--ds-accent-teal)_28%,var(--ds-surface-card))] dark:hover:text-[color:var(--ds-text-primary)]'
                            : 'border-[var(--ds-border-default)] bg-[var(--ds-surface-soft)] hover:border-[var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)] hover:text-[color:var(--ds-text-primary)] dark:border-[var(--ds-border-default)] dark:bg-[var(--ds-surface-soft)] dark:hover:border-[var(--ds-border-hover)] dark:hover:bg-[var(--ds-surface-hover)] dark:hover:text-[color:var(--ds-text-primary)]'
                        }`}
                      >
                        <span
                          className="size-[var(--ds-space-2)] shrink-0 rounded-[var(--ds-radius-pill)]"
                          style={{ backgroundColor: item.dot }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </StudioCard>

              <StudioCard className="gap-[var(--ds-space-4)] p-[var(--ds-space-4)]">
                <p
                  className="font-semibold"
                  style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-primary)' }}
                >
                  Customize · 实时调参
                </p>

                {activeBg === 'shape-grid' ? (
                  <>
                    <StudioSegmented
                      label="Shape"
                      hint="图形"
                      ariaLabel="图形"
                      options={SHAPE_SEGMENTS}
                      value={shapeCfg.shape}
                      columns={3}
                      onChange={(shape) => setShapeCfg((prev) => ({ ...prev, shape }))}
                    />
                    <StudioSegmented
                      label="Direction"
                      hint="漂移方向"
                      ariaLabel="漂移方向"
                      options={DIRECTION_OPTIONS}
                      value={shapeCfg.direction}
                      columns={3}
                      onChange={(direction) => setShapeCfg((prev) => ({ ...prev, direction }))}
                    />
                    <StudioSliderField
                      label="Speed"
                      hint="速度"
                      display={shapeCfg.speed.toFixed(2)}
                      min={0}
                      max={2}
                      step={0.05}
                      value={shapeCfg.speed}
                      onChange={(speed) =>
                        setShapeCfg((prev) => ({ ...prev, speed: Number(speed.toFixed(2)) }))
                      }
                    />
                    <StudioSliderField
                      label="Cell Size"
                      hint="网格尺寸"
                      display={`${shapeCfg.cellSize}px`}
                      min={20}
                      max={72}
                      step={2}
                      value={shapeCfg.cellSize}
                      onChange={(cellSize) => setShapeCfg((prev) => ({ ...prev, cellSize }))}
                    />
                    <StudioSliderField
                      label="Trail"
                      hint="轨迹衰减"
                      display={shapeCfg.trail.toFixed(2)}
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={shapeCfg.trail}
                      onChange={(trail) =>
                        setShapeCfg((prev) => ({ ...prev, trail: Number(trail.toFixed(2)) }))
                      }
                    />
                    <div>
                      <StudioFieldLabel label="Hover Color" hint="悬停高亮色" />
                      <div
                        role="group"
                        aria-label="悬停高亮色"
                        className="flex flex-wrap items-center gap-[var(--ds-space-1)]"
                      >
                        {SHAPE_HOVER_SWATCHES.map((hex) => {
                          const selected = !shapeCfg.rainbow && shapeCfg.hoverColor === hex;
                          return (
                            <Button
                              key={hex}
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              aria-label={`选择高亮色 ${hex}`}
                              aria-pressed={selected}
                              onClick={() =>
                                setShapeCfg((prev) => ({ ...prev, hoverColor: hex, rainbow: false }))
                              }
                              className={`group size-[var(--ds-space-7)] rounded-[var(--ds-radius-pill)] p-[var(--ds-space-1)] cursor-pointer hover:bg-[var(--ds-surface-hover)] dark:hover:bg-[var(--ds-surface-hover)] focus-visible:ring-0 ${STUDIO_FOCUS_CLASS}`}
                            >
                              <span
                                aria-hidden="true"
                                className="block size-full rounded-[var(--ds-radius-pill)] border-2 transition-transform duration-[var(--ds-duration-fast)] group-hover:scale-110 group-active:scale-[0.9] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-active:scale-100"
                                style={{
                                  backgroundColor: hex,
                                  borderColor: selected
                                    ? 'var(--ds-text-primary)'
                                    : 'transparent',
                                }}
                              />
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                    <label className="flex items-center justify-between gap-[var(--ds-space-2)]">
                      <span style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}>
                        Rainbow Trail · 彩虹轨迹
                      </span>
                      <Switch
                        checked={shapeCfg.rainbow}
                        onCheckedChange={(rainbow) =>
                          setShapeCfg((prev) => ({ ...prev, rainbow }))
                        }
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <StudioSegmented
                      label="Type"
                      hint="渐变类型"
                      ariaLabel="渐变类型"
                      options={GRAINIENT_TYPES}
                      value={grainCfg.type}
                      columns={2}
                      onChange={(type) => setGrainCfg((prev) => ({ ...prev, type }))}
                    />
                    <StudioSliderField
                      label="Speed"
                      hint="流动速度"
                      display={grainCfg.speed.toFixed(2)}
                      min={0}
                      max={2.5}
                      step={0.05}
                      value={grainCfg.speed}
                      onChange={(speed) =>
                        setGrainCfg((prev) => ({ ...prev, speed: Number(speed.toFixed(2)) }))
                      }
                    />
                    <StudioSliderField
                      label="Angle"
                      hint="角度"
                      display={`${grainCfg.angle}°`}
                      min={0}
                      max={360}
                      step={5}
                      value={grainCfg.angle}
                      onChange={(angle) => setGrainCfg((prev) => ({ ...prev, angle }))}
                    />
                    <StudioSliderField
                      label="Grain"
                      hint="颗粒感"
                      display={grainCfg.grainAmount.toFixed(2)}
                      min={0}
                      max={0.3}
                      step={0.01}
                      value={grainCfg.grainAmount}
                      onChange={(grainAmount) =>
                        setGrainCfg((prev) => ({
                          ...prev,
                          grainAmount: Number(grainAmount.toFixed(2)),
                        }))
                      }
                    />
                    <StudioSliderField
                      label="Silk"
                      hint="丝绸柔顺度"
                      display={grainCfg.silk.toFixed(2)}
                      min={0}
                      max={1}
                      step={0.05}
                      value={grainCfg.silk}
                      onChange={(silk) =>
                        setGrainCfg((prev) => ({ ...prev, silk: Number(silk.toFixed(2)) }))
                      }
                    />
                    <label className="flex items-center justify-between gap-[var(--ds-space-2)]">
                      <span style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}>
                        Click Swirl · 点击漩涡
                      </span>
                      <Switch
                        checked={grainCfg.clickSwirl}
                        onCheckedChange={(clickSwirl) =>
                          setGrainCfg((prev) => ({ ...prev, clickSwirl }))
                        }
                      />
                    </label>
                    <label className="flex items-center justify-between gap-[var(--ds-space-2)]">
                      <span style={{ fontSize: 'var(--ds-font-xs)', color: 'var(--ds-text-muted)' }}>
                        Light Mode · 浅色调色模式
                      </span>
                      <Switch
                        checked={grainCfg.lightMode}
                        onCheckedChange={(lightMode) =>
                          setGrainCfg((prev) => ({ ...prev, lightMode }))
                        }
                      />
                    </label>
                  </>
                )}
              </StudioCard>
            </aside>
          ) : null}
        </div>
      </StudioFrame>

      <StudioExport
        code={generatedCode}
        config={configJson}
        meta={`${currentItem.name} · ${activeBg === 'shape-grid' ? shapePreset : grainPreset}`}
        title="代码与配置导出"
      />
    </div>
  );
}
