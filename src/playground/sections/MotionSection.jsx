import { useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import {
  AnimatedCircularProgressBar,
  AnimatedList,
  AnimatedThemeToggler,
  BlurFade,
  BorderBeam,
  Button,
  Grainient,
  MagicCard,
  NumberTicker,
  RippleButton,
  ShapeGrid,
  Switch,
} from '../../design-system/primitives/index.js';
import { dsFeedbackToast } from '../../design-system/patterns/index.js';
import { MOTION_FEED_FIXTURES } from '../../design-system/fixtures/components.fixtures.js';
import { MOTION_TOKENS } from '../../design-system/tokens/index.js';
import ComponentPreviewBox from '../ComponentPreviewBox.jsx';

export default function MotionSection() {
  const [replaySeed, setReplaySeed] = useState(0);
  const [reducedPreview, setReducedPreview] = useState(false);
  const [activePill, setActivePill] = useState('overview');
  const [ringValue, setRingValue] = useState(72);
  const [gridShape, setGridShape] = useState('square');
  const [grainPreset, setGrainPreset] = useState('amber');

  const GRAINIENT_PRESETS = {
    amber: {
      label: '暖琥珀',
      colors: ['#120f17', '#2a0f0a', '#9a3412', '#f97316', '#fed7aa'],
      lightMode: false,
    },
    teal: {
      label: '青绿深海',
      colors: ['#090d10', '#102a30', '#155e75', '#2ca59d', '#99f6e4'],
      lightMode: false,
    },
    violet: {
      label: '极光紫',
      colors: ['#0c0a18', '#2e1065', '#6d28d9', '#a78bfa', '#e9d5ff'],
      lightMode: false,
    },
    ivory: {
      label: '浅色云雾',
      colors: ['#fafafa', '#e8f7f5', '#cbd5e1', '#99f6e4', '#fef3c7'],
      lightMode: true,
    },
  };
  const currentGrain = GRAINIENT_PRESETS[grainPreset] || GRAINIENT_PRESETS.amber;

  return (
    <div className="space-y-6">
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h1 className="text-xl font-bold">09. 交互与动画规范（Magic UI × 8 + Motion）</h1>
        <p className="mt-1.5 text-xs leading-[1.6]" style={{ color: 'var(--ds-text-muted)' }}>
          动效目标为「克制的材质反馈与数据变化可视化」，严禁过度弹跳或干扰阅读。所有组件统一遵循{' '}
          <code style={{ fontFamily: 'var(--ds-font-mono)' }}>MotionConfig reducedMotion=&quot;user&quot;</code>{' '}
          与 CSS <code style={{ fontFamily: 'var(--ds-font-mono)' }}>prefers-reduced-motion</code> 降级红线。
        </p>
      </div>

      {/* 1. Magic UI 8-Component Showcase */}
      <ComponentPreviewBox
        title="Magic UI 动效套件（全部 8 项）"
        description="NumberTicker · BlurFade · MagicCard · BorderBeam · AnimatedCircularProgressBar · RippleButton · AnimatedList · AnimatedThemeToggler"
        controls={
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <Switch checked={reducedPreview} onCheckedChange={setReducedPreview} />
              <span style={{ color: 'var(--ds-text-muted)' }}>减少动态预览</span>
            </label>
            <Button
              size="sm"
              variant="outline"
              className="h-7 bg-[var(--ds-surface-card)] text-xs"
              onClick={() => setReplaySeed((n) => n + 1)}
            >
              <RotateCcw className="mr-1 size-3" />
              重播入场
            </Button>
          </div>
        }
        usage={[
          'BlurFade 用于首屏区块错峰入场（0.30–0.32s、位移 3–4px、模糊 3–4px），单页错峰总耗时控制在 0.5s 内。',
          'BorderBeam 同屏最多出现 2 处（borderWidth 1.4px，duration 9.5–11s），在减少动态模式下直接隐藏。',
          'AnimatedCircularProgressBar 使用 CSS 变量传色并仅过渡 stroke-dasharray/transform，杜绝视图切换闪烁。',
          'AnimatedThemeToggler 为参考案例的 V1.0 实验暗色扩展（View Transition 圆形扩散），正式多主题规范排期 V2。',
        ]}
        params={[
          { param: 'BlurFade', value: '0.32s / offset 4px / blur 4px', note: '区块入场节奏' },
          { param: 'NumberTicker', value: 'stiffness 180 / damping 28', note: '搭配 tabular-nums 防抖动' },
          { param: 'BorderBeam', value: 'width 1.4px / 9.5–11s / ≤2', note: '克制环境流光' },
          { param: 'CircularProgress', value: 'strokeWidth 7 / gapPercent 0', note: '42px 环内字号 10px' },
          { param: 'CursorFeedback', value: '0.14s 进 / 1.0–1.2s 停 / 0.45s 出', note: '指针上方 14px 轻提示' },
        ]}
        code={`import { BlurFade, MagicCard, NumberTicker, BorderBeam, RippleButton } from '@/design-system/primitives';

<BlurFade duration={0.32} offset={4} blur="4px">
  <MagicCard className="rounded-xl p-5">
    <NumberTicker value={98.4} decimalPlaces={1} />%
  </MagicCard>
</BlurFade>`}
      >
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {/* BlurFade + NumberTicker + BorderBeam */}
            <BlurFade
              key={`bf1-${replaySeed}-${reducedPreview}`}
              duration={reducedPreview ? 0.01 : 0.32}
              offset={reducedPreview ? 0 : 4}
              blur={reducedPreview ? '0px' : '4px'}
            >
              <div
                className="relative flex h-full flex-col justify-between overflow-hidden rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-4"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <div>
                  <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                    NumberTicker + BorderBeam
                  </p>
                  <p className="mt-1.5 text-2xl font-bold">
                    <NumberTicker
                      key={`nt-${replaySeed}`}
                      value={98.4}
                      decimalPlaces={1}
                      className="tracking-normal text-inherit"
                    />
                    %
                  </p>
                </div>
                <p className="mt-3 text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                  流光边框 {reducedPreview ? '（减少动态已关闭）' : '（1.4px / 9.5s）'}
                </p>
                {!reducedPreview ? (
                  <BorderBeam size={100} duration={9.5} borderWidth={1.4} colorFrom="#2ca59d" colorTo="#f5a623" />
                ) : null}
              </div>
            </BlurFade>

            {/* MagicCard */}
            <BlurFade
              key={`bf2-${replaySeed}-${reducedPreview}`}
              delay={reducedPreview ? 0 : 0.06}
              duration={reducedPreview ? 0.01 : 0.32}
              offset={reducedPreview ? 0 : 4}
              blur={reducedPreview ? '0px' : '4px'}
            >
              <MagicCard
                className="h-full rounded-[var(--ds-radius-card)] p-4"
                gradientColor="rgba(59, 174, 160, 0.16)"
                gradientFrom="#2ca59d"
                gradientTo="#f5a623"
              >
                <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                  MagicCard 径向聚光
                </p>
                <p className="mt-1.5 text-2xl font-bold">14.8k</p>
                <p className="mt-3 text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                  移动指针经过卡片体验柔和光晕与渐变描边
                </p>
              </MagicCard>
            </BlurFade>

            {/* AnimatedCircularProgressBar */}
            <BlurFade
              key={`bf3-${replaySeed}-${reducedPreview}`}
              delay={reducedPreview ? 0 : 0.12}
              duration={reducedPreview ? 0.01 : 0.32}
              offset={reducedPreview ? 0 : 4}
              blur={reducedPreview ? '0px' : '4px'}
            >
              <div
                className="flex h-full flex-col items-center justify-between rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-4"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <AnimatedCircularProgressBar
                  max={100}
                  min={0}
                  value={ringValue}
                  strokeWidth={7}
                  gapPercent={0}
                  gaugePrimaryColor="#2ca59d"
                  gaugeSecondaryColor="var(--ds-surface-pill)"
                  className="size-20 text-sm"
                />
                <div className="mt-2 flex items-center gap-1.5">
                  {[25, 55, 72, 92].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setRingValue(v)}
                      className="rounded border px-1.5 py-0.5 text-[10px] hover:bg-[var(--ds-surface-hover)] cursor-pointer"
                      style={{ borderColor: 'var(--ds-border-default)' }}
                    >
                      {v}%
                    </button>
                  ))}
                </div>
              </div>
            </BlurFade>

            {/* RippleButton + AnimatedThemeToggler (Experimental V1.0) */}
            <BlurFade
              key={`bf4-${replaySeed}-${reducedPreview}`}
              delay={reducedPreview ? 0 : 0.18}
              duration={reducedPreview ? 0.01 : 0.32}
              offset={reducedPreview ? 0 : 4}
              blur={reducedPreview ? '0px' : '4px'}
            >
              <div
                className="flex h-full flex-col justify-between rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-4"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <div>
                  <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                    RippleButton · ThemeToggler
                  </p>
                  <p className="mt-1 text-xs font-medium">水波纹主按钮与明暗主题切换</p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <RippleButton
                    rippleColor="#3baea0"
                    className="rounded-[var(--ds-radius-control)] border-0 bg-[var(--ds-text-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--ds-text-inverse)]"
                    onClick={() => dsFeedbackToast.success('水波纹按钮点击反馈')}
                  >
                    触发水波纹
                  </RippleButton>
                  <AnimatedThemeToggler
                    aria-label="切换明暗主题"
                    className="inline-flex h-7 items-center gap-1.5 rounded-[var(--ds-radius-control)] border px-2.5 text-[11px] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer [&_svg]:size-3.5"
                    style={{
                      borderColor: 'var(--ds-border-default)',
                      backgroundColor: 'var(--ds-surface-soft)',
                      color: 'var(--ds-text-primary)',
                    }}
                  />
                </div>
              </div>
            </BlurFade>
          </div>

          {/* AnimatedList */}
          <div
            className="rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-4"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <p className="mb-2.5 text-xs font-semibold">AnimatedList · 弹性序列入场</p>
            <div className="max-h-44 overflow-hidden">
              <AnimatedList key={`al-${replaySeed}`} delay={reducedPreview ? 10 : 750} className="gap-2">
                {MOTION_FEED_FIXTURES.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between rounded-[var(--ds-radius-control)] border px-3 py-2 text-xs"
                    style={{ borderColor: 'var(--ds-border-default)' }}
                  >
                    <span className="flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ backgroundColor: ev.color }} />
                      <span>{ev.title}</span>
                    </span>
                    <span className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                      {ev.time}
                    </span>
                  </div>
                ))}
              </AnimatedList>
            </div>
          </div>
        </div>
      </ComponentPreviewBox>

      {/* 2. Motion Micro-Interactions */}
      <ComponentPreviewBox
        title="Motion (motion/react) 共享布局切换与微交互"
        description="使用弹簧 layoutId 指示条实现 Tab 平滑滑动，悬停/按压位移控制在 2–3px 以内。"
        usage={[
          '共享 layoutId 指示条使用 stiffness 420 / damping 30 干脆弹簧，无过度回弹。',
          '悬停卡片微抬升与边框加亮（180ms ease）提供克制的物理反馈。',
        ]}
        params={[
          { param: 'spring.pillSwitch', value: 'stiffness 420 / damping 30', note: 'Tab 指示条切换弹簧' },
          { param: 'duration.fast / normal', value: '150ms / 180ms ease', note: '悬停与状态切换时长' },
          { param: 'reducedMotionPolicy', value: 'MotionConfig reducedMotion="user"', note: MOTION_TOKENS.reducedMotionPolicy },
        ]}
        code={`import { motion } from 'motion/react';
import { MOTION_TOKENS } from '@/design-system/tokens';

{isActive && (
  <motion.span
    layoutId="pill-indicator"
    transition={MOTION_TOKENS.spring.pillSwitch}
  />
)}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            className="inline-flex rounded-[var(--ds-radius-control)] p-1"
            style={{ backgroundColor: 'var(--ds-surface-pill)' }}
          >
            {[
              { id: 'overview', label: '概览视图' },
              { id: 'metrics', label: '指标趋势' },
              { id: 'audit', label: '规范校验' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePill(tab.id)}
                className="relative rounded-[var(--ds-radius-item)] px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                {activePill === tab.id ? (
                  <motion.span
                    layoutId="ds-docs-motion-pill"
                    className="absolute inset-0 rounded-[var(--ds-radius-item)] bg-[var(--ds-surface-card)] shadow-2xs"
                    transition={
                      reducedPreview
                        ? { duration: 0.01 }
                        : MOTION_TOKENS.spring.pillSwitch
                    }
                  />
                ) : null}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {['轻盈入场', '弹性按压', '平滑过渡'].map((txt) => (
              <motion.button
                key={txt}
                type="button"
                whileHover={reducedPreview ? undefined : { y: -2 }}
                whileTap={reducedPreview ? undefined : { scale: 0.97 }}
                onClick={() => dsFeedbackToast.info(`微交互：${txt}`)}
                className="rounded-[var(--ds-radius-control)] border bg-[var(--ds-surface-card)] px-3.5 py-2 text-xs font-medium cursor-pointer"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                {txt}
              </motion.button>
            ))}
          </div>
        </div>
      </ComponentPreviewBox>

      {/* 3. React Bits ShapeGrid Interactive Background */}
      <ComponentPreviewBox
        title="React Bits · ShapeGrid 动态几何网格背景"
        description="交互式 Canvas 几何网格背景，支持多种图形、方向滚动与鼠标悬停高亮（自动跟随浅/深色主题）"
        controls={
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {['square', 'hexagon', 'circle', 'triangle'].map((shape) => (
              <Button
                key={shape}
                size="sm"
                variant={gridShape === shape ? 'default' : 'outline'}
                className="h-7 px-2.5 text-xs"
                onClick={() => setGridShape(shape)}
              >
                {shape}
              </Button>
            ))}
          </div>
        }
        usage={[
          '适合用于 Hero 首屏、登录页或展示卡片的轻量级动态背景层，文字内容层需保持 z-10 以上并确保对比度。',
          '默认自动跟随浅/深色切换网格线（#e5e7eb / #27272a）与青绿悬停高亮（#2ca59d）；减少动态模式下将 speed 设为 0。',
        ]}
        code={`import { ShapeGrid } from '@/design-system/primitives';

<div className="relative h-56 overflow-hidden rounded-xl border">
  <ShapeGrid
    shape="square"
    direction="diagonal"
    speed={0.4}
    cellSize={36}
  />
</div>`}
      >
        <div
          className="relative h-56 overflow-hidden rounded-[var(--ds-radius-card)] border"
          style={{
            backgroundColor: 'var(--ds-surface-page)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <ShapeGrid
            shape={gridShape}
            direction="diagonal"
            speed={reducedPreview ? 0 : 0.4}
            cellSize={36}
            trail={0.6}
          />
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center p-4 text-center">
            <span
              className="rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-xs"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--ds-surface-card) 88%, transparent)',
                borderColor: 'var(--ds-border-default)',
                color: 'var(--ds-text-primary)',
              }}
            >
              移动鼠标体验网格高亮 · 当前图形：{gridShape}
            </span>
          </div>
        </div>
      </ComponentPreviewBox>

      {/* 4. React Bits Grainient WebGL2 Fluid Grain Background */}
      <ComponentPreviewBox
        title="React Bits · Grainient 颗粒流体渐变背景"
        description="基于 WebGL2 的交互式丝绸颗粒渐变背景，支持鼠标搅动、点击漩涡与多色板预设"
        controls={
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {Object.entries(GRAINIENT_PRESETS).map(([key, item]) => (
              <Button
                key={key}
                size="sm"
                variant={grainPreset === key ? 'default' : 'outline'}
                className="h-7 px-2.5 text-xs"
                onClick={() => setGrainPreset(key)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        }
        usage={[
          '适合用于落地页 Hero、登录卡片封面或视觉焦点区；文字层应保持 z-10 以上并确保足够对比度。',
          '内置 lightMode 开关与最多 8 档 colors 色板；减少动态模式下将 speed 设为 0 且关闭 grainAnimated。',
        ]}
        code={`import { Grainient } from '@/design-system/primitives';

<div className="relative h-56 overflow-hidden rounded-xl border">
  <Grainient
    colors={['#090d10', '#102a30', '#155e75', '#2ca59d', '#99f6e4']}
    speed={0.9}
    grainAmount={0.08}
    interactive
    clickSwirl
  />
</div>`}
      >
        <div
          className="relative h-56 overflow-hidden rounded-[var(--ds-radius-card)] border"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <Grainient
            colors={currentGrain.colors}
            lightMode={currentGrain.lightMode}
            speed={reducedPreview ? 0 : 0.9}
            grainAmount={0.08}
            grainAnimated={!reducedPreview}
            interactive
            clickSwirl
          />
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center p-4 text-center">
            <span
              className="rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-xs"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--ds-surface-card) 82%, transparent)',
                borderColor: 'var(--ds-border-default)',
                color: 'var(--ds-text-primary)',
              }}
            >
              移动或点击画布触发流体漩涡 · 当前色板：{currentGrain.label}
            </span>
          </div>
        </div>
      </ComponentPreviewBox>
    </div>
  );
}
