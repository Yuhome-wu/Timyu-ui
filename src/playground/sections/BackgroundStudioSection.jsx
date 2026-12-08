import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Grid3x3,
} from 'lucide-react';
import {
  Button,
  Grainient,
  ShapeGrid,
  Slider,
  Switch,
} from '../../design-system/primitives/index.js';
import { dsFeedbackToast } from '../../design-system/patterns/index.js';

const SHAPE_OPTIONS = [
  'square',
  'hexagon',
  'tile',
  'triangle',
  'diamond',
  'circle',
  'cross',
  'dot',
];

const DIRECTION_OPTIONS = [
  { id: 'diagonal', label: '斜向' },
  { id: 'right', label: '向右' },
  { id: 'left', label: '向左' },
  { id: 'up', label: '向上' },
  { id: 'down', label: '向下' },
  { id: 'none', label: '静止' },
];

const SHAPE_HOVER_SWATCHES = [
  '#2ca59d',
  '#f26b3a',
  '#f5a623',
  '#38bdf8',
  '#a78bfa',
  '#10b981',
];

const SHAPE_GRID_PRESETS = {
  classic: {
    label: 'Classic',
    dot: '#2ca59d',
    config: {
      shape: 'square',
      direction: 'diagonal',
      speed: 0.45,
      cellSize: 38,
      trail: 0.6,
      hoverColor: '#2ca59d',
      rainbow: false,
    },
  },
  hive: {
    label: 'Hive',
    dot: '#10b981',
    config: {
      shape: 'hexagon',
      direction: 'up',
      speed: 0.35,
      cellSize: 42,
      trail: 0.7,
      hoverColor: '#10b981',
      rainbow: false,
    },
  },
  tiles: {
    label: 'Tiles',
    dot: '#38bdf8',
    config: {
      shape: 'tile',
      direction: 'right',
      speed: 0.4,
      cellSize: 44,
      trail: 0.65,
      hoverColor: '#38bdf8',
      rainbow: false,
    },
  },
  lattice: {
    label: 'Lattice',
    dot: '#f5a623',
    config: {
      shape: 'diamond',
      direction: 'diagonal',
      speed: 0.45,
      cellSize: 40,
      trail: 0.6,
      hoverColor: '#f5a623',
      rainbow: false,
    },
  },
  rings: {
    label: 'Rings',
    dot: '#f26b3a',
    config: {
      shape: 'circle',
      direction: 'down',
      speed: 0.35,
      cellSize: 40,
      trail: 0.65,
      hoverColor: '#f26b3a',
      rainbow: false,
    },
  },
  prism: {
    label: 'Prism',
    dot: '#a78bfa',
    config: {
      shape: 'triangle',
      direction: 'diagonal',
      speed: 0.5,
      cellSize: 42,
      trail: 0.75,
      hoverColor: '#a78bfa',
      rainbow: true,
    },
  },
};

const GRAINIENT_PRESETS = {
  amber: {
    label: 'Warm Amber',
    dot: '#f97316',
    config: {
      colors: ['#120f17', '#2a0f0a', '#9a3412', '#f97316', '#fed7aa'],
      type: 'linear',
      angle: 55,
      speed: 0.9,
      grainAmount: 0.08,
      silk: 0.35,
      clickSwirl: true,
      lightMode: false,
    },
  },
  teal: {
    label: 'Teal Depth',
    dot: '#2ca59d',
    config: {
      colors: ['#090d10', '#102a30', '#155e75', '#2ca59d', '#99f6e4'],
      type: 'linear',
      angle: 42,
      speed: 0.85,
      grainAmount: 0.08,
      silk: 0.4,
      clickSwirl: true,
      lightMode: false,
    },
  },
  violet: {
    label: 'Aurora Violet',
    dot: '#a78bfa',
    config: {
      colors: ['#0c0a18', '#2e1065', '#6d28d9', '#a78bfa', '#e9d5ff'],
      type: 'radial',
      angle: 120,
      speed: 1.0,
      grainAmount: 0.09,
      silk: 0.45,
      clickSwirl: true,
      lightMode: false,
    },
  },
  rose: {
    label: 'Sunset Rose',
    dot: '#fb7185',
    config: {
      colors: ['#160a14', '#4c0519', '#be123c', '#fb7185', '#fde68a'],
      type: 'linear',
      angle: 70,
      speed: 0.95,
      grainAmount: 0.07,
      silk: 0.35,
      clickSwirl: true,
      lightMode: false,
    },
  },
  obsidian: {
    label: 'Obsidian Gold',
    dot: '#f5a623',
    config: {
      colors: ['#09090b', '#18181b', '#451a03', '#d97706', '#fef08a'],
      type: 'radial',
      angle: 35,
      speed: 0.75,
      grainAmount: 0.1,
      silk: 0.3,
      clickSwirl: true,
      lightMode: false,
    },
  },
  ivory: {
    label: 'Soft Ivory',
    dot: '#cbd5e1',
    config: {
      colors: ['#fafafa', '#e8f7f5', '#cbd5e1', '#99f6e4', '#fef3c7'],
      type: 'linear',
      angle: 50,
      speed: 0.7,
      grainAmount: 0.05,
      silk: 0.5,
      clickSwirl: true,
      lightMode: true,
    },
  },
};

const STUDIO_ITEMS = [
  {
    id: 'shape-grid',
    name: 'Shape Grid',
    subtitle: '交互式几何网格 · 鼠标轨迹高亮',
    tech: 'Canvas 2D',
    icon: Grid3x3,
  },
  {
    id: 'grainient',
    name: 'Grainient',
    subtitle: 'WebGL2 颗粒流体渐变 · 鼠标搅动漩涡',
    tech: 'WebGL2',
    icon: Sparkles,
  },
];

export default function BackgroundStudioSection() {
  const [activeBg, setActiveBg] = useState('shape-grid');
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  const [shapePreset, setShapePreset] = useState('classic');
  const [shapeCfg, setShapeCfg] = useState(SHAPE_GRID_PRESETS.classic.config);

  const [grainPreset, setGrainPreset] = useState('teal');
  const [grainCfg, setGrainCfg] = useState(GRAINIENT_PRESETS.teal.config);

  const currentItem =
    STUDIO_ITEMS.find((it) => it.id === activeBg) || STUDIO_ITEMS[0];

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

  const handleReset = () => {
    setPaused(false);
    if (activeBg === 'shape-grid') {
      applyShapePreset(shapePreset);
    } else {
      applyGrainPreset(grainPreset);
    }
    dsFeedbackToast.info('已恢复当前预设默认参数');
  };

  const generatedCode = useMemo(() => {
    if (activeBg === 'shape-grid') {
      return `import { ShapeGrid } from '@/design-system/primitives';

<div className="relative h-80 overflow-hidden rounded-xl border">
  <ShapeGrid
    shape="${shapeCfg.shape}"
    direction="${shapeCfg.direction}"
    speed={${shapeCfg.speed}}
    cellSize={${shapeCfg.cellSize}}
    trail={${shapeCfg.trail}}
    hoverColor="${shapeCfg.hoverColor}"${shapeCfg.rainbow ? '\n    rainbow' : ''}
  />
</div>`;
    }

    const colorsLiteral = grainCfg.colors.map((c) => `'${c}'`).join(', ');
    return `import { Grainient } from '@/design-system/primitives';

<div className="relative h-80 overflow-hidden rounded-xl border">
  <Grainient
    colors={[${colorsLiteral}]}
    type="${grainCfg.type}"
    angle={${grainCfg.angle}}
    speed={${grainCfg.speed}}
    grainAmount={${grainCfg.grainAmount}}
    silk={${grainCfg.silk}}${grainCfg.clickSwirl ? '\n    clickSwirl' : ''}${
      grainCfg.lightMode ? '\n    lightMode' : ''
    }
  />
</div>`;
  }, [activeBg, shapeCfg, grainCfg]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      dsFeedbackToast.success('已复制当前背景 JSX 代码');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      dsFeedbackToast.warning('复制失败，请手动复制下方代码');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold">10. Background Studio · 动态背景工坊</h1>
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--ds-accent-teal-soft)',
                  color: 'var(--ds-accent-teal)',
                }}
              >
                React Bits × {STUDIO_ITEMS.length}
              </span>
            </div>
            <p
              className="mt-1.5 text-xs leading-[1.6]"
              style={{ color: 'var(--ds-text-muted)' }}
            >
              独立背景调参工作台：实时预览预设与自定义参数，点击右上角「复制 JSX」即可直接粘贴到业务 Hero、登录页或展示卡片中。
            </p>
          </div>

          {/* Background Picker Pills */}
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-[var(--ds-radius-control)] border p-1"
            style={{
              backgroundColor: 'var(--ds-surface-soft)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            {STUDIO_ITEMS.map((item) => {
              const Icon = item.icon;
              const selected = item.id === activeBg;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveBg(item.id)}
                  className="inline-flex items-center gap-2 rounded-[var(--ds-radius-item)] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                  style={{
                    backgroundColor: selected
                      ? 'var(--ds-surface-card)'
                      : 'transparent',
                    color: selected
                      ? 'var(--ds-text-primary)'
                      : 'var(--ds-text-muted)',
                    boxShadow: selected
                      ? '0 1px 2px rgba(0, 0, 0, 0.08)'
                      : 'none',
                  }}
                >
                  <Icon
                    className="size-3.5"
                    style={{
                      color: selected
                        ? 'var(--ds-accent-teal)'
                        : 'var(--ds-text-muted)',
                    }}
                  />
                  <span>{item.name}</span>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px]"
                    style={{
                      backgroundColor: 'var(--ds-surface-pill)',
                      color: 'var(--ds-text-muted)',
                      fontFamily: 'var(--ds-font-mono)',
                    }}
                  >
                    {item.tech}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Studio Workspace: Live Stage + Inspector Panel */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_316px]">
        {/* Left: Interactive Canvas Stage */}
        <div
          className="flex flex-col overflow-hidden rounded-[var(--ds-radius-card)] border"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          {/* Stage Top Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold">{currentItem.name}</p>
              <p
                className="text-[11px]"
                style={{ color: 'var(--ds-text-muted)' }}
              >
                {currentItem.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                className="h-8 bg-[var(--ds-surface-card)] px-2.5 text-xs"
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? (
                  <>
                    <Play className="mr-1 size-3.5" />
                    继续
                  </>
                ) : (
                  <>
                    <Pause className="mr-1 size-3.5" />
                    暂停
                  </>
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-8 bg-[var(--ds-surface-card)] px-2.5 text-xs"
                onClick={handleReset}
                title="重置参数"
              >
                <RotateCcw className="size-3.5" />
              </Button>
              <Button
                size="sm"
                className="h-8 px-3 text-xs"
                onClick={handleCopyCode}
              >
                {copied ? (
                  <>
                    <Check className="mr-1 size-3.5" />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy className="mr-1 size-3.5" />
                    复制 JSX
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Live Canvas */}
          <div
            className="relative min-h-[420px] flex-1 overflow-hidden"
            style={{ backgroundColor: 'var(--ds-surface-page)' }}
          >
            {activeBg === 'shape-grid' ? (
              <ShapeGrid
                shape={shapeCfg.shape}
                direction={shapeCfg.direction}
                speed={paused ? 0 : shapeCfg.speed}
                cellSize={shapeCfg.cellSize}
                trail={shapeCfg.trail}
                hoverColor={shapeCfg.hoverColor}
                rainbow={shapeCfg.rainbow}
                paused={paused}
              />
            ) : (
              <Grainient
                colors={grainCfg.colors}
                type={grainCfg.type}
                angle={grainCfg.angle}
                speed={paused ? 0 : grainCfg.speed}
                grainAmount={grainCfg.grainAmount}
                silk={grainCfg.silk}
                grainAnimated={!paused}
                clickSwirl={grainCfg.clickSwirl}
                lightMode={grainCfg.lightMode}
                interactive
              />
            )}

            {/* Floating Hint Pill */}
            <div className="pointer-events-none absolute right-4 bottom-4 left-4 z-10 flex items-center justify-between gap-2">
              <span
                className="rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md"
                style={{
                  backgroundColor:
                    'color-mix(in srgb, var(--ds-surface-card) 82%, transparent)',
                  borderColor: 'var(--ds-border-default)',
                  color: 'var(--ds-text-primary)',
                }}
              >
                {activeBg === 'shape-grid'
                  ? `移动指针或点击网格 · ${shapeCfg.shape} / ${shapeCfg.direction}`
                  : `移动搅动或点击触发漩涡 · ${grainCfg.type} / ${grainCfg.angle}°`}
              </span>
              {paused ? (
                <span
                  className="rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md"
                  style={{
                    backgroundColor:
                      'color-mix(in srgb, var(--ds-surface-card) 86%, transparent)',
                    borderColor: 'var(--ds-border-default)',
                    color: 'var(--ds-text-muted)',
                  }}
                >
                  已暂停
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {/* Right: Presets + Customize Panel */}
        <aside className="space-y-4">
          {/* Presets Card */}
          <div
            className="rounded-[var(--ds-radius-card)] border p-4"
            style={{
              backgroundColor: 'var(--ds-surface-card)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            <p className="text-xs font-semibold">Presets · 快捷预设</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {activeBg === 'shape-grid'
                ? Object.entries(SHAPE_GRID_PRESETS).map(([key, item]) => {
                    const active = key === shapePreset;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => applyShapePreset(key)}
                        className="flex items-center gap-2 rounded-[var(--ds-radius-control)] border px-2.5 py-2 text-left text-xs font-medium transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
                        style={{
                          borderColor: active
                            ? 'var(--ds-accent-teal)'
                            : 'var(--ds-border-default)',
                          backgroundColor: active
                            ? 'var(--ds-accent-teal-soft)'
                            : 'var(--ds-surface-soft)',
                          color: 'var(--ds-text-primary)',
                        }}
                      >
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.dot }}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })
                : Object.entries(GRAINIENT_PRESETS).map(([key, item]) => {
                    const active = key === grainPreset;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => applyGrainPreset(key)}
                        className="flex items-center gap-2 rounded-[var(--ds-radius-control)] border px-2.5 py-2 text-left text-xs font-medium transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
                        style={{
                          borderColor: active
                            ? 'var(--ds-accent-teal)'
                            : 'var(--ds-border-default)',
                          backgroundColor: active
                            ? 'var(--ds-accent-teal-soft)'
                            : 'var(--ds-surface-soft)',
                          color: 'var(--ds-text-primary)',
                        }}
                      >
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.dot }}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
            </div>
          </div>

          {/* Customize Card */}
          <div
            className="space-y-4 rounded-[var(--ds-radius-card)] border p-4"
            style={{
              backgroundColor: 'var(--ds-surface-card)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            <p className="text-xs font-semibold">Customize · 实时调参</p>

            {activeBg === 'shape-grid' ? (
              <div className="space-y-4">
                {/* Shape */}
                <div>
                  <p
                    className="mb-1.5 text-[11px]"
                    style={{ color: 'var(--ds-text-muted)' }}
                  >
                    Shape · 图形
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {SHAPE_OPTIONS.map((sh) => (
                      <button
                        key={sh}
                        type="button"
                        onClick={() =>
                          setShapeCfg((prev) => ({ ...prev, shape: sh }))
                        }
                        className="rounded-[var(--ds-radius-item)] border px-1.5 py-1 text-[11px] transition-colors cursor-pointer"
                        style={{
                          borderColor:
                            shapeCfg.shape === sh
                              ? 'var(--ds-accent-teal)'
                              : 'var(--ds-border-default)',
                          backgroundColor:
                            shapeCfg.shape === sh
                              ? 'var(--ds-accent-teal-soft)'
                              : 'var(--ds-surface-soft)',
                          color: 'var(--ds-text-primary)',
                        }}
                      >
                        {sh}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Direction */}
                <div>
                  <p
                    className="mb-1.5 text-[11px]"
                    style={{ color: 'var(--ds-text-muted)' }}
                  >
                    Direction · 漂移方向
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {DIRECTION_OPTIONS.map((dir) => (
                      <button
                        key={dir.id}
                        type="button"
                        onClick={() =>
                          setShapeCfg((prev) => ({ ...prev, direction: dir.id }))
                        }
                        className="rounded-[var(--ds-radius-item)] border px-2 py-1 text-[11px] transition-colors cursor-pointer"
                        style={{
                          borderColor:
                            shapeCfg.direction === dir.id
                              ? 'var(--ds-accent-teal)'
                              : 'var(--ds-border-default)',
                          backgroundColor:
                            shapeCfg.direction === dir.id
                              ? 'var(--ds-accent-teal-soft)'
                              : 'var(--ds-surface-soft)',
                          color: 'var(--ds-text-primary)',
                        }}
                      >
                        {dir.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Speed */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span style={{ color: 'var(--ds-text-muted)' }}>Speed · 速度</span>
                    <span style={{ fontFamily: 'var(--ds-font-mono)' }}>
                      {shapeCfg.speed.toFixed(2)}
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={2}
                    step={0.05}
                    value={[shapeCfg.speed]}
                    onValueChange={([v]) =>
                      setShapeCfg((prev) => ({ ...prev, speed: Number(v.toFixed(2)) }))
                    }
                  />
                </div>

                {/* Cell Size */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span style={{ color: 'var(--ds-text-muted)' }}>Cell Size · 网格尺寸</span>
                    <span style={{ fontFamily: 'var(--ds-font-mono)' }}>
                      {shapeCfg.cellSize}px
                    </span>
                  </div>
                  <Slider
                    min={20}
                    max={72}
                    step={2}
                    value={[shapeCfg.cellSize]}
                    onValueChange={([v]) =>
                      setShapeCfg((prev) => ({ ...prev, cellSize: v }))
                    }
                  />
                </div>

                {/* Trail */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span style={{ color: 'var(--ds-text-muted)' }}>Trail · 轨迹衰减</span>
                    <span style={{ fontFamily: 'var(--ds-font-mono)' }}>
                      {shapeCfg.trail.toFixed(2)}
                    </span>
                  </div>
                  <Slider
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={[shapeCfg.trail]}
                    onValueChange={([v]) =>
                      setShapeCfg((prev) => ({ ...prev, trail: Number(v.toFixed(2)) }))
                    }
                  />
                </div>

                {/* Hover Color */}
                <div>
                  <p
                    className="mb-1.5 text-[11px]"
                    style={{ color: 'var(--ds-text-muted)' }}
                  >
                    Hover Color · 悬停高亮色
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {SHAPE_HOVER_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`选择高亮色 ${hex}`}
                        onClick={() =>
                          setShapeCfg((prev) => ({
                            ...prev,
                            hoverColor: hex,
                            rainbow: false,
                          }))
                        }
                        className="size-6 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer"
                        style={{
                          backgroundColor: hex,
                          borderColor:
                            !shapeCfg.rainbow && shapeCfg.hoverColor === hex
                              ? 'var(--ds-text-primary)'
                              : 'transparent',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Rainbow */}
                <label className="flex items-center justify-between text-xs cursor-pointer">
                  <span style={{ color: 'var(--ds-text-muted)' }}>
                    Rainbow Trail · 彩虹轨迹
                  </span>
                  <Switch
                    checked={shapeCfg.rainbow}
                    onCheckedChange={(checked) =>
                      setShapeCfg((prev) => ({ ...prev, rainbow: checked }))
                    }
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Gradient Type */}
                <div>
                  <p
                    className="mb-1.5 text-[11px]"
                    style={{ color: 'var(--ds-text-muted)' }}
                  >
                    Type · 渐变类型
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'linear', label: 'Linear 线性' },
                      { id: 'radial', label: 'Radial 径向' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          setGrainCfg((prev) => ({ ...prev, type: t.id }))
                        }
                        className="rounded-[var(--ds-radius-item)] border px-2 py-1.5 text-[11px] transition-colors cursor-pointer"
                        style={{
                          borderColor:
                            grainCfg.type === t.id
                              ? 'var(--ds-accent-teal)'
                              : 'var(--ds-border-default)',
                          backgroundColor:
                            grainCfg.type === t.id
                              ? 'var(--ds-accent-teal-soft)'
                              : 'var(--ds-surface-soft)',
                          color: 'var(--ds-text-primary)',
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Speed */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span style={{ color: 'var(--ds-text-muted)' }}>Speed · 流动速度</span>
                    <span style={{ fontFamily: 'var(--ds-font-mono)' }}>
                      {grainCfg.speed.toFixed(2)}
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={2.5}
                    step={0.05}
                    value={[grainCfg.speed]}
                    onValueChange={([v]) =>
                      setGrainCfg((prev) => ({ ...prev, speed: Number(v.toFixed(2)) }))
                    }
                  />
                </div>

                {/* Angle */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span style={{ color: 'var(--ds-text-muted)' }}>Angle · 角度</span>
                    <span style={{ fontFamily: 'var(--ds-font-mono)' }}>
                      {grainCfg.angle}°
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={360}
                    step={5}
                    value={[grainCfg.angle]}
                    onValueChange={([v]) =>
                      setGrainCfg((prev) => ({ ...prev, angle: v }))
                    }
                  />
                </div>

                {/* Grain Amount */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span style={{ color: 'var(--ds-text-muted)' }}>Grain · 颗粒感</span>
                    <span style={{ fontFamily: 'var(--ds-font-mono)' }}>
                      {grainCfg.grainAmount.toFixed(2)}
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={0.3}
                    step={0.01}
                    value={[grainCfg.grainAmount]}
                    onValueChange={([v]) =>
                      setGrainCfg((prev) => ({
                        ...prev,
                        grainAmount: Number(v.toFixed(2)),
                      }))
                    }
                  />
                </div>

                {/* Silk */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span style={{ color: 'var(--ds-text-muted)' }}>Silk · 丝绸柔顺度</span>
                    <span style={{ fontFamily: 'var(--ds-font-mono)' }}>
                      {grainCfg.silk.toFixed(2)}
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={1}
                    step={0.05}
                    value={[grainCfg.silk]}
                    onValueChange={([v]) =>
                      setGrainCfg((prev) => ({ ...prev, silk: Number(v.toFixed(2)) }))
                    }
                  />
                </div>

                {/* Toggles */}
                <label className="flex items-center justify-between text-xs cursor-pointer">
                  <span style={{ color: 'var(--ds-text-muted)' }}>
                    Click Swirl · 点击漩涡
                  </span>
                  <Switch
                    checked={grainCfg.clickSwirl}
                    onCheckedChange={(checked) =>
                      setGrainCfg((prev) => ({ ...prev, clickSwirl: checked }))
                    }
                  />
                </label>

                <label className="flex items-center justify-between text-xs cursor-pointer">
                  <span style={{ color: 'var(--ds-text-muted)' }}>
                    Light Mode · 浅色调色模式
                  </span>
                  <Switch
                    checked={grainCfg.lightMode}
                    onCheckedChange={(checked) =>
                      setGrainCfg((prev) => ({ ...prev, lightMode: checked }))
                    }
                  />
                </label>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Live Generated JSX Code */}
      <div
        className="overflow-hidden rounded-[var(--ds-radius-card)] border"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-4 py-2.5"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <span className="text-xs font-semibold">
            实时生成的 JSX 代码（可直接复制）
          </span>
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1 rounded-[var(--ds-radius-item)] border px-2 py-1 text-[11px] transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
            style={{
              borderColor: 'var(--ds-border-default)',
              color: 'var(--ds-text-subtle)',
            }}
          >
            {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
            <span>{copied ? '已复制' : '复制代码'}</span>
          </button>
        </div>
        <pre
          className="overflow-x-auto p-4 text-xs leading-[1.6]"
          style={{
            backgroundColor: '#18181b',
            color: '#f4f4f5',
            fontFamily: 'var(--ds-font-mono)',
          }}
        >
          <code>{generatedCode}</code>
        </pre>
      </div>
    </div>
  );
}
