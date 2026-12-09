import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, RotateCcw, Wand2 } from 'lucide-react';
import {
  AnimatedCircularProgressBar,
  AnimatedList,
  AnimatedThemeToggler,
  BlurFade,
  BorderBeam,
  Button,
  MagicCard,
  NumberTicker,
  RippleButton,
  Switch,
} from '../../design-system/primitives/index.js';
import { dsFeedbackToast } from '../../design-system/patterns/index.js';
import { MOTION_FEED_FIXTURES } from '../../design-system/fixtures/components.fixtures.js';
import { MOTION_TOKENS } from '../../design-system/tokens/index.js';
import ComponentPreviewBox from '../ComponentPreviewBox.jsx';

export default function MotionSection({ onNavigate }) {
  const [replaySeed, setReplaySeed] = useState(0);
  const [reducedPreview, setReducedPreview] = useState(false);
  const [activePill, setActivePill] = useState('overview');
  const [ringValue, setRingValue] = useState(72);

  return (
    <div className="space-y-6">
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h1 className="text-xl font-bold">09. 交互与动画</h1>
        {/* AI-NOTE: Magic UI × 8 + Motion；所有组件统一遵循 MotionConfig reducedMotion="user" 与 prefers-reduced-motion 降级红线 */}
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
          'AnimatedThemeToggler 支持基于 View Transition API 的圆形扩散明暗切换，并自动记忆主题偏好。',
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

        </div>
      </ComponentPreviewBox>

      {/* Row 2: 2-Column Bento (AnimatedList + Motion Micro-Interactions) */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* AnimatedList */}
        <ComponentPreviewBox
          title="AnimatedList · 弹性序列入场"
          description="适合消息流、系统日志与实时事件动态追加。"
          code={`import { AnimatedList } from '@/design-system/primitives';

<AnimatedList delay={750} className="gap-2">
  {items.map((ev) => <EventRow key={ev.id} {...ev} />)}
</AnimatedList>`}
        >
          <div
            className="h-[196px] overflow-hidden rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-3.5"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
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
        </ComponentPreviewBox>

        {/* Motion Micro-Interactions */}
        <ComponentPreviewBox
          title="Motion 共享布局与微交互"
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
          <div
            className="flex h-[196px] flex-col justify-between rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-4"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <div>
              <p className="mb-2.5 text-[11px] font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                layoutId 弹簧切换
              </p>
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
            </div>

            <div>
              <p className="mb-2 text-[11px] font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                悬停上浮与按压反馈
              </p>
              <div className="flex flex-wrap gap-2">
                {['轻盈入场', '弹性按压', '平滑过渡'].map((txt) => (
                  <motion.button
                    key={txt}
                    type="button"
                    whileHover={reducedPreview ? undefined : { y: -2 }}
                    whileTap={reducedPreview ? undefined : { scale: 0.97 }}
                    onClick={() => dsFeedbackToast.info(`微交互：${txt}`)}
                    className="rounded-[var(--ds-radius-control)] border bg-[var(--ds-surface-soft)] px-3 py-1.5 text-xs font-medium cursor-pointer"
                    style={{ borderColor: 'var(--ds-border-default)' }}
                  >
                    {txt}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </ComponentPreviewBox>
      </div>

      {/* Shortcut to Background Studio */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="flex items-center gap-3">
          <span
            className="grid size-9 shrink-0 place-items-center rounded-[var(--ds-radius-control)]"
            style={{
              backgroundColor: 'var(--ds-accent-teal-soft)',
              color: 'var(--ds-accent-teal)',
            }}
          >
            <Wand2 className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold">Background Studio</p>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="h-8 bg-[var(--ds-surface-card)] text-xs"
          onClick={() => onNavigate?.('backgrounds')}
        >
          <span>进入 Background Studio</span>
          <ArrowUpRight className="ml-1 size-3.5" />
        </Button>
      </div>
    </div>
  );
}
