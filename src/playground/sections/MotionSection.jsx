import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Compass, Layers, Palette, RotateCcw, Settings, Shapes, Sparkles, Wand2 } from 'lucide-react';
import {
  AnimatedCircularProgressBar,
  AnimatedList,
  AnimatedThemeToggler,
  BlurFade,
  BorderBeam,
  BounceCards,
  Button,
  JellyRadio,
  MagicCard,
  NumberTicker,
  RippleButton,
  Switch,
  TiltedCard,
  TiltedCardLayer,
} from '../../design-system/primitives/index.js';
import { JellyDock } from '../../design-system/patterns/index.js';
import { MOTION_FEED_FIXTURES } from '../../design-system/fixtures/components.fixtures.js';
import { MOTION_TOKENS } from '../../design-system/tokens/index.js';
import ComponentPreviewBox from '../ComponentPreviewBox.jsx';

export default function MotionSection({ onNavigate }) {
  const [replaySeed, setReplaySeed] = useState(0);
  const [reducedPreview, setReducedPreview] = useState(false);
  const [activePill, setActivePill] = useState('overview');
  const [ringValue, setRingValue] = useState(72);
  const [jellyVal, setJellyVal] = useState('Medium');
  const [jellySize, setJellySize] = useState('md');
  const [dockVal, setDockVal] = useState('design');
  const [bounceFocus, setBounceFocus] = useState(2);
  const [bounceSeed, setBounceSeed] = useState(0);

  const bounceCardDeck = [
    {
      alt: '雾紫蜜桃 Mist Peach',
      label: 'Mist Peach',
      zh: '雾紫蜜桃',
      token: '--ds-gradient-mist-peach',
      stops: ['#dbddff', '#ffd0d0'],
      bg: 'var(--ds-gradient-mist-peach)',
      ink: '#18181b',
    },
    {
      alt: '薄荷晴空 Mint Sky',
      label: 'Mint Sky',
      zh: '薄荷晴空',
      token: '--ds-gradient-mint-sky',
      stops: ['#cfffbd', '#b9dfff'],
      bg: 'var(--ds-gradient-mint-sky)',
      ink: '#18181b',
    },
    {
      alt: '冰清樱粉 Aqua Blush',
      label: 'Aqua Blush',
      zh: '冰清樱粉',
      token: '--ds-gradient-aqua-blush',
      stops: ['#acfff1', '#ffdcdc'],
      bg: 'var(--ds-gradient-aqua-blush)',
      ink: '#18181b',
    },
    {
      alt: '暖杏冰蓝 Apricot Ice',
      label: 'Apricot Ice',
      zh: '暖杏冰蓝',
      token: '--ds-gradient-apricot-ice',
      stops: ['#ffeae1', '#b6faff'],
      bg: 'var(--ds-gradient-apricot-ice)',
      ink: '#18181b',
    },
    {
      alt: '深墨极光 Obsidian',
      label: 'Obsidian',
      zh: '深墨极光',
      token: '--ds-surface-card',
      stops: ['#18181b', '#3f3f46'],
      bg: 'linear-gradient(135deg, #18181b 0%, #27272a 55%, #3f3f46 100%)',
      ink: '#fafafa',
    },
  ].map((card, idx) => ({
    alt: card.alt,
    content: (
      <div
        className="flex h-full w-full flex-col justify-between p-4"
        style={{ background: card.bg, color: card.ink }}
      >
        <div className="flex items-center justify-between">
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: card.ink === '#fafafa' ? 'rgba(255,255,255,0.14)' : 'rgba(24,24,27,0.08)',
              fontFamily: 'var(--ds-font-mono)',
            }}
          >
            0{idx + 1}
          </span>
          <Sparkles className="size-3.5 opacity-60" />
        </div>
        <div>
          <p className="text-sm font-bold tracking-tight">{card.zh}</p>
          <p className="mt-0.5 text-[11px] opacity-70">点击翻转</p>
        </div>
      </div>
    ),
    backContent: (
      <div
        className="flex h-full w-full flex-col justify-between rounded-[22px] border p-3.5"
        style={{
          backgroundColor: 'var(--ds-surface-soft)',
          borderColor: 'var(--ds-border-default)',
          color: 'var(--ds-text-primary)',
        }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold">{card.zh}</span>
          <span className="inline-flex items-center gap-1">
            {card.stops.map((hex) => (
              <span
                key={hex}
                className="size-3 rounded-full border border-black/15 dark:border-white/20"
                style={{ backgroundColor: hex }}
              />
            ))}
          </span>
        </div>
        <div className="space-y-1">
          <div className="h-1.5 w-full rounded-full" style={{ background: card.bg }} />
          <p
            className="break-all text-[10px] leading-snug"
            style={{ color: 'var(--ds-text-subtle)', fontFamily: 'var(--ds-font-mono)' }}
          >
            {card.token}
          </p>
          <p
            className="text-[10px]"
            style={{ color: 'var(--ds-text-muted)', fontFamily: 'var(--ds-font-mono)' }}
          >
            {card.stops[0]} → {card.stops[1]}
          </p>
        </div>
        <p className="text-[10px]" style={{ color: 'var(--ds-text-muted)' }}>
          再次点击翻回
        </p>
      </div>
    ),
  }));

  const jellyDockItems = [
    { value: 'explore', label: '探索', icon: Compass },
    { value: 'design', label: '色彩', icon: Palette },
    { value: 'layers', label: '组件', icon: Layers, badge: '13' },
    { value: 'motion', label: '动效', icon: Sparkles },
    { value: 'studio', label: '工坊', icon: Wand2 },
    { value: 'settings', label: '设置', icon: Settings },
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold tracking-tight">09. 交互与动画</h1>
      {/* AI-NOTE: Magic UI × 8 + Motion；所有组件统一遵循 MotionConfig reducedMotion="user" 与 prefers-reduced-motion 降级红线 */}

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

      {/* 3. React Bits Interactive Primitives: TiltedCard + JellyRadio */}
      <div className="grid gap-5 xl:grid-cols-2">
        <ComponentPreviewBox
          title="TiltedCard · 3D 视差倾斜卡片"
          description="基于 240Hz 阻尼弹簧的 3D 视差卡片：支持指针倾斜、动态镜面高光、多层视差景深（TiltedCardLayer）与点击 180° 翻转。"
          usage={[
            '极简产品中建议将 rotateAmplitude 控制在 6–10、scaleOnHover 控制在 1.02–1.04，避免过度炫技。',
            '适合封面图、作品卡片与参考案例预览；不建议包裹密集表单或数据表格。',
          ]}
          params={[
            { param: 'rotateAmplitude', value: '8 (推荐 6–10)', note: '3D 倾斜最大角度' },
            { param: 'scaleOnHover', value: '1.03', note: '悬停轻微抬升缩放' },
            { param: 'backContent', value: 'ReactNode', note: '传入后支持点击 180° 翻转' },
          ]}
          code={`import { TiltedCard, TiltedCardLayer } from '@/design-system/primitives';

<TiltedCard
  containerHeight="220px"
  imageWidth="100%"
  imageHeight="220px"
  rotateAmplitude={8}
  scaleOnHover={1.03}
  captionText="点击翻转查看背面"
  backContent={<div className="p-5">背面信息</div>}
>
  <TiltedCardLayer depth={18}>...</TiltedCardLayer>
</TiltedCard>`}
        >
          <div className="flex min-h-[240px] items-center justify-center py-2">
            <TiltedCard
              containerWidth="100%"
              containerHeight="216px"
              imageWidth="320px"
              imageHeight="200px"
              rotateAmplitude={reducedPreview ? 0 : 8}
              scaleOnHover={reducedPreview ? 1 : 1.03}
              radius={16}
              glare={0.4}
              shadow={0.35}
              captionText="点击翻转查看背面"
              backContent={
                <div
                  className="flex h-full w-full flex-col justify-between p-5"
                  style={{
                    backgroundColor: 'var(--ds-surface-card)',
                    color: 'var(--ds-text-primary)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: 'var(--ds-accent-teal-soft)',
                        color: 'var(--ds-accent-teal)',
                        fontFamily: 'var(--ds-font-mono)',
                      }}
                    >
                      BACK FACE
                    </span>
                    <span className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                      再次点击翻回
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-bold">3D 视差 + 镜面高光</p>
                    <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                      内置 prefers-reduced-motion 降级与多景深图层。
                    </p>
                  </div>
                </div>
              }
            >
              <div
                className="h-full w-full"
                style={{ backgroundImage: 'var(--ds-gradient-apricot-ice)' }}
              />
              <TiltedCardLayer depth={20} className="flex flex-col justify-between p-5">
                <span
                  className="w-fit rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'rgba(24, 24, 27, 0.78)',
                    color: '#ffffff',
                    fontFamily: 'var(--ds-font-mono)',
                  }}
                >
                  TimYu&apos;ui · 3D
                </span>
                <div style={{ color: '#18181b' }}>
                  <p className="text-base font-bold tracking-tight">TiltedCard</p>
                  <p className="mt-0.5 text-xs opacity-75">移动指针体验视差，点击可翻转</p>
                </div>
              </TiltedCardLayer>
            </TiltedCard>
          </div>
        </ComponentPreviewBox>

        <ComponentPreviewBox
          title="JellyRadio · 果冻弹性单选组"
          description="基于 Motion 弹簧的果冻挤压单选控件：选中项膨胀并轻推相邻选项，支持键盘方向键导航与减少动态降级。"
          controls={
            <div
              className="inline-flex rounded-[var(--ds-radius-control)] p-0.5 text-xs"
              style={{ backgroundColor: 'var(--ds-surface-pill)' }}
            >
              {['sm', 'md', 'lg'].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setJellySize(sz)}
                  className={`rounded-[var(--ds-radius-item)] px-2 py-0.5 font-medium uppercase cursor-pointer ${
                    jellySize === sz ? 'bg-[var(--ds-surface-card)] shadow-2xs' : ''
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          }
          usage={[
            '默认消费 --ds-surface-pill / --ds-text-primary / --ds-text-inverse，原生适配浅色与深色主题。',
            '适合 3–5 项紧凑档位切换（如质量、频率、密度选择），内置 role="radiogroup" 与方向键支持。',
          ]}
          params={[
            { param: 'size', value: 'sm | md | lg', note: '28px / 36px / 44px 三档高度' },
            { param: 'jelly / bounce', value: '1 / 0.25', note: '果冻形变与回弹系数' },
            { param: 'swell / barge', value: '0.2 / 6px', note: '选中膨胀比与相邻轻推距离' },
          ]}
          code={`import { JellyRadio } from '@/design-system/primitives';

<JellyRadio
  items={['Off', 'Low', 'Medium', 'High', 'Max']}
  value={level}
  onChange={setLevel}
  size="md"
/>`}
        >
          <div
            className="flex min-h-[240px] flex-col items-center justify-center gap-5 rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-5"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <JellyRadio
              items={['Off', 'Low', 'Medium', 'High', 'Max']}
              value={jellyVal}
              onChange={setJellyVal}
              size={jellySize}
              hoverLift={reducedPreview ? 0 : 6}
              hoverScale={reducedPreview ? 1 : 1.08}
              ariaLabel="动效强度选择"
            />
            <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              当前选中：<span className="font-semibold" style={{ color: 'var(--ds-text-primary)' }}>{jellyVal}</span>
            </p>
          </div>
        </ComponentPreviewBox>
      </div>

      {/* 4. Fusion Pattern: JellyDock (Dock Magnetic Magnification + JellyRadio Squash & Wave) */}
      <ComponentPreviewBox
        title="JellyDock · 果冻磁吸程序坞（Dock × JellyRadio 融合）"
        description="结合 macOS Dock 的指针余弦磁吸放大、悬浮标签、磨砂底座，以及 JellyRadio 的点击果冻挤压形变、相邻轻推波纹与键盘单选导航。"
        usage={[
          '鼠标滑过时触发 Dock 磁吸放大与顶部浮标；点击选中时触发 JellyRadio 果冻挤压 + 邻居轻推波纹 + 底部青绿激活点。',
          '原生消费 --ds-* 语义令牌适配浅/深双模式，并支持 ArrowLeft / ArrowRight / Home / End 键盘导航与 prefers-reduced-motion 降级。',
        ]}
        params={[
          { param: 'magnification / distance', value: '1.24x / 140px', note: 'Dock 磁吸放大倍率与感应半径' },
          { param: 'jelly / bounce', value: '1 / 0.25', note: '选中时的果冻挤压强度与弹性' },
          { param: 'baseSize', value: '40px (50×36 椭圆胶囊)', note: '单胶囊基础尺寸' },
        ]}
        code={`import { JellyDock } from '@/design-system/patterns';
import { Compass, Palette, Layers, Sparkles } from 'lucide-react';

<JellyDock
  items={[
    { value: 'explore', label: '探索', icon: Compass },
    { value: 'design', label: '色彩', icon: Palette },
    { value: 'layers', label: '组件', icon: Layers, badge: '13' },
    { value: 'motion', label: '动效', icon: Sparkles },
  ]}
  value={active}
  onChange={setActive}
/>`}
      >
        <div
          className="flex min-h-[180px] flex-col items-center justify-center gap-4 rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] px-4 pt-10 pb-6"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <JellyDock
            items={jellyDockItems}
            value={dockVal}
            onChange={setDockVal}
            magnification={reducedPreview ? 1 : 1.24}
            jelly={reducedPreview ? 0 : 1}
          />
          <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
            当前激活：
            <span className="font-semibold" style={{ color: 'var(--ds-text-primary)' }}>
              {jellyDockItems.find((it) => it.value === dockVal)?.label}
            </span>
          </p>
        </div>
      </ComponentPreviewBox>

      {/* 5. React Bits: BounceCards (240Hz Spring Fan-out + Click-to-Flip Card Deck, No 3D Parallax) */}
      <ComponentPreviewBox
        title="BounceCards · 弹性扇形翻转卡组（BounceCards × 翻面）"
        description="保留 240Hz 平面扇形弹入与悬停推开物理（无 3D 视差倾斜），融合点击翻面交互，正反面无缝切换。"
        controls={
          <Button
            size="sm"
            variant="outline"
            className="h-7 bg-[var(--ds-surface-card)] text-xs"
            onClick={() => setBounceSeed((n) => n + 1)}
          >
            <RotateCcw className="mr-1 size-3" />
            重播弹入
          </Button>
        }
        usage={[
          '鼠标悬停任意卡片时平面扶正并推开两侧邻卡（无 3D 视差倾斜）；点击卡片触发弹簧回弹并翻转查看背面 Token 与色值。',
          '原生支持 images 图片数组与 content / backContent 自定义正反面节点，边框自动跟随 --ds-surface-card 适配明暗主题。',
        ]}
        params={[
          { param: 'cardSize / spread', value: '156px / 74px', note: '单卡尺寸与扇形展开间距' },
          { param: 'pushDistance / hoverScale', value: '108px / 1.07x', note: '悬停推开邻卡距离与放大倍率' },
          { param: 'flippable / backContent', value: 'true / ReactNode', note: '无 3D 视差的纯点击正反面翻转' },
        ]}
        code={`import { BounceCards } from '@/design-system/primitives';

<BounceCards
  images={[
    {
      alt: '薄荷晴空',
      content: <div>正面内容</div>,
      backContent: <div>背面信息</div>,
    },
  ]}
  flippable
  cardSize={156}
  spread={74}
  arc={16}
/>`}
      >
        <div
          className="flex min-h-[268px] flex-col items-center justify-center gap-3 overflow-hidden rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] px-4 py-5"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <BounceCards
            key={bounceSeed}
            images={bounceCardDeck}
            containerWidth={520}
            containerHeight={216}
            cardSize={156}
            spread={74}
            rotation={9}
            arc={16}
            animationDelay={0.12}
            animationStagger={0.07}
            bounciness={reducedPreview ? 0 : 0.62}
            enableHover={!reducedPreview}
            pushDistance={108}
            hoverScale={1.07}
            borderWidth={0}
            radius={22}
            onCardClick={(index) => setBounceFocus(index)}
          />
          <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
            当前焦点：
            <span className="font-semibold" style={{ color: 'var(--ds-text-primary)' }}>
              {bounceCardDeck[bounceFocus]?.alt}
            </span>
          </p>
        </div>
      </ComponentPreviewBox>

      {/* Shortcuts to Dedicated Studios */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                backgroundColor: 'var(--ds-surface-pill)',
                color: 'var(--ds-text-primary)',
              }}
            >
              <Wand2 className="size-4" />
            </span>
            <p className="text-sm font-semibold">Background Studio</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-8 bg-[var(--ds-surface-card)] text-xs"
            onClick={() => onNavigate?.('backgrounds')}
          >
            <span>进入工坊</span>
            <ArrowUpRight className="ml-1 size-3.5" />
          </Button>
        </div>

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
                backgroundColor: 'var(--ds-surface-pill)',
                color: 'var(--ds-text-primary)',
              }}
            >
              <Shapes className="size-4" />
            </span>
            <p className="text-sm font-semibold">MorphIcon Studio</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-8 bg-[var(--ds-surface-card)] text-xs"
            onClick={() => onNavigate?.('morphicons')}
          >
            <span>进入工坊</span>
            <ArrowUpRight className="ml-1 size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
