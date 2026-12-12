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
import { DOC_SECTIONS } from '../docSections.js';

const MOTION_SECTION = DOC_SECTIONS.find((section) => section.id === 'motion');

const SCROLL_BOX_CLASS =
  'max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

export default function MotionSection({ onNavigate }) {
  const [replaySeed, setReplaySeed] = useState(0);
  const [reducedPreview, setReducedPreview] = useState(false);
  const [beamOn, setBeamOn] = useState(false);
  const [activePill, setActivePill] = useState('overview');
  const [ringValue, setRingValue] = useState(72);
  const [jellyVal, setJellyVal] = useState('Medium');
  const [jellySize, setJellySize] = useState('md');
  const [dockVal, setDockVal] = useState('design');
  const [bounceFocus, setBounceFocus] = useState(2);
  const [bounceSeed, setBounceSeed] = useState(0);

  // 入场与循环动效默认静止：只有用户点「重播入场」或打开「流光边框」后才播放。
  const entranceOn = replaySeed > 0 && !reducedPreview;
  const fadeProps = (delay = 0) =>
    entranceOn
      ? { delay, duration: 0.32, offset: 4, blur: '4px' }
      : { duration: 0.01, offset: 0, blur: '0px' };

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

  const feedRows = MOTION_FEED_FIXTURES.map((ev) => (
    <div
      key={ev.id}
      className="flex items-center justify-between gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] border px-[var(--ds-space-3)] py-[var(--ds-space-2)] text-[length:var(--ds-font-sm)]"
      style={{ borderColor: 'var(--ds-border-default)' }}
    >
      <span className="flex items-center gap-[var(--ds-space-2)]">
        <span
          className="size-[var(--ds-space-2)] rounded-full"
          style={{ backgroundColor: ev.color }}
        />
        <span>{ev.title}</span>
      </span>
      <span className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
        {ev.time}
      </span>
    </div>
  ));

  return (
    <div className="space-y-5">
      <h1 className="font-bold tracking-tight" style={{ fontSize: 'var(--ds-font-metric)' }}>
        {MOTION_SECTION.index}. {MOTION_SECTION.label}
      </h1>

      {/* 1. Magic UI 8-Component Showcase */}
      <ComponentPreviewBox
        docId="MagicCard"
        title="Magic UI 动效套件"
        controls={
          <div className="flex flex-wrap items-center gap-[var(--ds-space-3)] text-[length:var(--ds-font-xs)]">
            <label className="inline-flex items-center gap-[var(--ds-space-2)] cursor-pointer">
              <Switch checked={beamOn} onCheckedChange={setBeamOn} />
              <span style={{ color: 'var(--ds-text-muted)' }}>流光边框</span>
            </label>
            <label className="inline-flex items-center gap-[var(--ds-space-2)] cursor-pointer">
              <Switch checked={reducedPreview} onCheckedChange={setReducedPreview} />
              <span style={{ color: 'var(--ds-text-muted)' }}>减少动态预览</span>
            </label>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setReplaySeed((n) => n + 1)}
            >
              <RotateCcw className="size-[var(--ds-space-3)]" aria-hidden="true" />
              重播入场
            </Button>
          </div>
        }
        usage={[
          '套件包含 NumberTicker、BlurFade、MagicCard、BorderBeam、AnimatedCircularProgressBar、RippleButton、AnimatedList、AnimatedThemeToggler。',
          'MagicCard 聚光与 BorderBeam 流光属于可选强调，数据可读性优先，默认关闭。',
          'NumberTicker 只在数值首次进入视口时滚动；减少动态时直接呈现终值。',
          'AnimatedThemeToggler 通过 View Transition 扩散切换主题，并记忆用户偏好。',
        ]}
        a11y={[
          '数值更新必须同时有可读文本，动画不得成为唯一的信息通道。',
          '「重播入场」是可聚焦按钮，Enter / Space 触发；减少动态由系统偏好与开关共同决定。',
        ]}
        params={[
          { param: 'MagicCard', value: 'gradientSize / gradientFrom / gradientTo', note: '径向聚光范围与配色' },
          { param: 'BorderBeam', value: 'size / duration / borderWidth', note: '流光长度、周期与描边宽度' },
          { param: 'NumberTicker', value: 'value / decimalPlaces', note: '终值与小数位' },
        ]}
        code={`import { useState } from 'react';
import { BorderBeam, Button, MagicCard, NumberTicker } from '@/design-system/primitives';

export default function MagicCardExample() {
  const [value, setValue] = useState(98.4);

  return (
    <div className="relative max-w-[var(--ds-layout-sidebar-width)]">
      <MagicCard
        className="rounded-[var(--ds-radius-card)] p-[var(--ds-space-5)]"
        gradientColor="var(--ds-surface-soft)"
        gradientFrom="var(--ds-accent-teal)"
        gradientTo="var(--ds-accent-gold)"
      >
        <p className="text-[length:var(--ds-font-xs)]">服务可用率</p>
        <p className="text-[length:var(--ds-font-metric)] font-bold">
          <NumberTicker value={value} decimalPlaces={1} />%
        </p>
        <Button
          size="sm"
          variant="outline"
          className="mt-[var(--ds-space-3)]"
          onClick={() => setValue((previous) => (previous > 99 ? 98.4 : 99.9))}
        >
          刷新数值
        </Button>
      </MagicCard>
      <BorderBeam size={80} duration={9} borderWidth={1.4} />
    </div>
  );
}`}
      >
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {/* BlurFade + NumberTicker + BorderBeam */}
            <BlurFade key={`bf1-${replaySeed}-${reducedPreview}`} {...fadeProps()}>
              <div
                className="relative flex h-full flex-col justify-between overflow-hidden rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-4"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <div>
                  <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                    NumberTicker + BorderBeam
                  </p>
                  <p className="mt-1.5 text-2xl font-bold">
                    {replaySeed > 0 && !reducedPreview ? (
                      <NumberTicker
                        key={`nt-${replaySeed}`}
                        value={98.4}
                        decimalPlaces={1}
                        className="tracking-normal text-inherit"
                      />
                    ) : (
                      '98.4'
                    )}
                    %
                  </p>
                </div>
                <p className="mt-3 text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                  流光边框 {beamOn && !reducedPreview ? '（1.4px / 9.5s）' : '（默认关闭）'}
                </p>
                {beamOn && !reducedPreview ? (
                  <BorderBeam size={100} duration={9.5} borderWidth={1.4} colorFrom="var(--ds-accent-teal)" colorTo="var(--ds-accent-gold)" />
                ) : null}
              </div>
            </BlurFade>

            {/* MagicCard */}
            <BlurFade key={`bf2-${replaySeed}-${reducedPreview}`} {...fadeProps(0.06)}>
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
            <BlurFade key={`bf3-${replaySeed}-${reducedPreview}`} {...fadeProps(0.12)}>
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
            <BlurFade key={`bf4-${replaySeed}-${reducedPreview}`} {...fadeProps(0.18)}>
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
          docId="AnimatedList"
          title="AnimatedList · 弹性序列入场"
          usage={[
            '用于消息流、日志与实时事件的新增入场；已存在的条目不要重复入场。',
            '入场节奏由 delay 控制，同屏列表条目不宜超过一屏半。',
          ]}
          a11y={[
            '新增条目只需更新可读文本，不必额外使用 live region；减少动态时入场时长降到接近 0。',
            '「追加事件」是唯一焦点入口，Enter / Space 触发。',
          ]}
          params={[
            { param: 'delay', value: 'number（ms）', note: '新增条目的入场间隔' },
            { param: 'className', value: 'string', note: '列表容器间距' },
          ]}
          code={`import { useState } from 'react';
import { AnimatedList, Button } from '@/design-system/primitives';
import { MOTION_FEED_FIXTURES } from '@/design-system/fixtures/components.fixtures.js';

export default function AnimatedListExample() {
  const [items, setItems] = useState(MOTION_FEED_FIXTURES);

  const append = () =>
    setItems((previous) => [
      ...previous,
      { id: \`e\${previous.length + 1}\`, title: '新增校验事件', time: '刚刚' },
    ]);

  return (
    <div className="flex flex-col gap-[var(--ds-space-3)]">
      <Button size="sm" variant="outline" onClick={append}>
        追加事件
      </Button>
      <AnimatedList delay={600} className="gap-[var(--ds-space-2)]">
        {items.map((item) => (
          <div key={item.id} className="text-[length:var(--ds-font-sm)]">{item.title}</div>
        ))}
      </AnimatedList>
    </div>
  );
}`}
        >
          {replaySeed > 0 ? (
            <AnimatedList
              key={`al-${replaySeed}`}
              delay={reducedPreview ? 10 : 750}
              className="gap-[var(--ds-space-2)]"
            >
              {feedRows}
            </AnimatedList>
          ) : (
            <div className="flex flex-col gap-[var(--ds-space-2)]">{feedRows}</div>
          )}
        </ComponentPreviewBox>

        {/* Motion Micro-Interactions */}
        <ComponentPreviewBox
          docId="LayoutMotion"
          title="Motion 共享布局与微交互"
          usage={[
            'layoutId 只用于同屏互斥的指示元素，切换时复用同一 id 才能平滑滑行。',
            '悬停与按压位移控制在 2–3px，避免列表内出现跳动手感。',
          ]}
          a11y={[
            '标签按钮用 aria-pressed 暴露当前状态，Tab 聚焦后 Enter / Space 切换。',
            '减少动态时直接切换位置，不做弹簧动画。',
          ]}
          params={[
            { param: 'layoutId', value: 'string', note: '同屏唯一，指示条共享标识' },
            { param: 'transition', value: 'spring', note: 'stiffness / damping 控制手感' },
          ]}
          code={`import { useState } from 'react';
import { motion } from 'motion/react';

const TABS = [
  { id: 'overview', label: '概览视图' },
  { id: 'metrics', label: '指标趋势' },
  { id: 'audit', label: '规范校验' },
];

export default function LayoutMotionExample() {
  const [activeId, setActiveId] = useState('overview');

  return (
    <div className="inline-flex rounded-[var(--ds-radius-control)] p-[var(--ds-space-1)]">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={activeId === tab.id}
          onClick={() => setActiveId(tab.id)}
          className="relative rounded-[var(--ds-radius-item)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] text-[length:var(--ds-font-sm)]"
        >
          {activeId === tab.id ? (
            <motion.span
              layoutId="example-pill"
              className="absolute inset-0 rounded-[var(--ds-radius-item)]"
              style={{ backgroundColor: 'var(--ds-surface-card)' }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            />
          ) : null}
          <span className="relative">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}`}
        >
          <div className="flex flex-col justify-between gap-[var(--ds-space-5)]">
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
          docId="TiltedCard"
          title="TiltedCard · 3D 视差倾斜卡片"
          usage={[
            '只用于封面、作品卡片与参考案例预览，不要包裹表单或需要精确指针定位的控件。',
            'rotateAmplitude 建议 6–10，scaleOnHover 建议 1.02–1.04，保持克制。',
          ]}
          a11y={[
            '翻转卡片必须能用键盘触发，并在正反面都提供可读文本。',
            '减少动态时关闭倾斜视差与悬停缩放，只保留翻面。',
          ]}
          params={[
            { param: 'rotateAmplitude', value: 'number', note: '最大倾斜角度' },
            { param: 'scaleOnHover', value: 'number', note: '悬停缩放倍率' },
            { param: 'backContent', value: 'ReactNode', note: '传入后支持点击翻面' },
          ]}
          code={`import { TiltedCard, TiltedCardLayer } from '@/design-system/primitives';

export default function TiltedCardExample() {
  return (
    <TiltedCard
      containerWidth="100%"
      containerHeight="200px"
      imageWidth="100%"
      imageHeight="200px"
      rotateAmplitude={8}
      scaleOnHover={1.03}
      captionText="点击翻转查看背面"
      backContent={<div className="p-[var(--ds-space-4)]">背面：图层与参数说明</div>}
    >
      <div className="h-full w-full" style={{ background: 'var(--ds-gradient-apricot-ice)' }} />
      <TiltedCardLayer depth={18} className="p-[var(--ds-space-4)]">
        <span className="text-[length:var(--ds-font-sm)] font-semibold">TiltedCard</span>
      </TiltedCardLayer>
    </TiltedCard>
  );
}`}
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
          docId="JellyRadio"
          title="JellyRadio · 果冻弹性单选组"
          controls={
            <div
              className="inline-flex rounded-[var(--ds-radius-control)] p-[var(--ds-space-1)] text-[length:var(--ds-font-xs)]"
              style={{ backgroundColor: 'var(--ds-surface-pill)' }}
            >
              {[
                { id: 'sm', label: '紧凑' },
                { id: 'md', label: '标准' },
                { id: 'lg', label: '宽松' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setJellySize(option.id)}
                  aria-pressed={jellySize === option.id}
                  className={`rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] font-medium cursor-pointer ${
                    jellySize === option.id ? 'bg-[var(--ds-surface-card)]' : ''
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          }
          usage={[
            '适合 3–5 项的紧凑档位选择；选项更多时改用 Select 或单选列表。',
            '默认消费语义令牌，浅色与深色主题下都能保持对比度。',
          ]}
          a11y={[
            '容器为 role="radiogroup"，ariaLabel 说明该组含义；←→ 切换选项，选中项 aria-checked=true。',
            '减少动态时关闭果冻挤压与相邻轻推，仅保留选中态变化。',
          ]}
          params={[
            { param: 'items / value / onChange', value: 'string[] / string / (value) => void', note: '数据与受控取值' },
            { param: 'size', value: 'sm | md | lg', note: '三档高度' },
            { param: 'jelly / bounce', value: 'number', note: '挤压强度与回弹系数' },
          ]}
          code={`import { useState } from 'react';
import { JellyRadio } from '@/design-system/primitives';

export default function JellyRadioExample() {
  const [value, setValue] = useState('Medium');

  return (
    <div className="flex flex-col items-center gap-[var(--ds-space-3)]">
      <JellyRadio
        items={['Off', 'Low', 'Medium', 'High', 'Max']}
        value={value}
        onChange={setValue}
        size="md"
        ariaLabel="动效强度选择"
      />
      <p role="status" className="text-[length:var(--ds-font-xs)]">当前选中：{value}</p>
    </div>
  );
}`}
        >
          <div className="flex flex-col items-center justify-center gap-[var(--ds-space-5)]">
            <div
              className={`${SCROLL_BOX_CLASS} py-[var(--ds-space-2)]`}
              tabIndex={0}
              role="group"
              aria-label="动效强度选项（可横向滚动）"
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
            </div>
            <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              当前选中：<span className="font-semibold" style={{ color: 'var(--ds-text-primary)' }}>{jellyVal}</span>
            </p>
          </div>
        </ComponentPreviewBox>
      </div>

      {/* 4. Fusion Pattern: JellyDock (Dock Magnetic Magnification + JellyRadio Squash & Wave) */}
      <ComponentPreviewBox
        docId="JellyDock"
        title="JellyDock · 果冻程序坞"
        usage={[
          '用于底部主导航，一次最多 5–7 个入口，超出时改成分组菜单。',
          '指针放大与果冻形变只做反馈，不改变点击热区位置。',
        ]}
        a11y={[
          '←→ 移动、Home / End 跳到首尾、Enter 激活；当前项通过选中态与名称同时表达。',
          '每个入口都有可读名称与图标 aria-hidden，减少动态时关闭放大与形变。',
        ]}
        params={[
          { param: 'items / value / onChange', value: 'Array<{ value, label, icon, badge? }> / string / (value) => void', note: '数据与受控取值' },
          { param: 'magnification', value: 'number', note: '指针邻近放大倍率' },
          { param: 'jelly', value: 'number', note: '点击形变强度' },
        ]}
        code={`import { useState } from 'react';
import { Compass, Layers, Palette, Sparkles } from 'lucide-react';
import { JellyDock } from '@/design-system/patterns';

const ITEMS = [
  { value: 'explore', label: '探索', icon: Compass },
  { value: 'design', label: '色彩', icon: Palette },
  { value: 'layers', label: '组件', icon: Layers, badge: '13' },
  { value: 'motion', label: '动效', icon: Sparkles },
];

export default function JellyDockExample() {
  const [value, setValue] = useState('design');

  return (
    <div className="flex flex-col items-center gap-[var(--ds-space-4)]">
      <JellyDock items={ITEMS} value={value} onChange={setValue} />
      <p role="status" className="text-[length:var(--ds-font-xs)]">
        当前激活：{ITEMS.find((item) => item.value === value)?.label}
      </p>
    </div>
  );
}`}
      >
        <div className="flex flex-col items-center justify-center gap-[var(--ds-space-4)]">
          <div
            className={`${SCROLL_BOX_CLASS} pt-[var(--ds-space-10)] pb-[var(--ds-space-2)]`}
            tabIndex={0}
            role="group"
            aria-label="JellyDock 入口（可横向滚动）"
          >
            <JellyDock
              items={jellyDockItems}
              value={dockVal}
              onChange={setDockVal}
              magnification={reducedPreview ? 1 : 1.24}
              jelly={reducedPreview ? 0 : 1}
            />
          </div>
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
        docId="BounceCards"
        title="BounceCards · 弹性扇形翻转卡组"
        controls={
          <Button
            size="sm"
            variant="outline"
            onClick={() => setBounceSeed((n) => n + 1)}
          >
            <RotateCcw className="size-[var(--ds-space-3)]" aria-hidden="true" />
            重播弹入
          </Button>
        }
        usage={[
          '用于展示少量可翻阅卡片；翻转要求正反面都有实际内容。',
          '悬停扶正与推开邻卡只做平面反馈，不做 3D 倾斜。',
        ]}
        a11y={[
          '卡片是可聚焦按钮，Enter / Space 翻转；聚焦时有 focus-visible 描边。',
          '正反面文字都需可读，减少动态时关闭扇形弹入与悬停推开。',
        ]}
        params={[
          { param: 'images', value: 'Array<{ alt, content, backContent }>', note: '卡片内容与正反面' },
          { param: 'cardSize / spread', value: 'number', note: '单卡尺寸与扇形间距' },
          { param: 'flippable', value: 'boolean', note: '启用点击翻面' },
        ]}
        code={`import { useState } from 'react';
import { BounceCards } from '@/design-system/primitives';

const CARDS = [
  {
    alt: '薄荷晴空',
    content: <div className="flex h-full items-center justify-center">正面一</div>,
    backContent: <div className="flex h-full items-center justify-center">背面一</div>,
  },
  {
    alt: '雾紫蜜桃',
    content: <div className="flex h-full items-center justify-center">正面二</div>,
    backContent: <div className="flex h-full items-center justify-center">背面二</div>,
  },
  {
    alt: '暖杏冰蓝',
    content: <div className="flex h-full items-center justify-center">正面三</div>,
    backContent: <div className="flex h-full items-center justify-center">背面三</div>,
  },
];

export default function BounceCardsExample() {
  const [index, setIndex] = useState(0);

  return (
    <div className="flex flex-col items-center gap-[var(--ds-space-2)]">
      <BounceCards
        images={CARDS}
        containerWidth={420}
        containerHeight={200}
        cardSize={140}
        spread={64}
        flippable
        onCardClick={setIndex}
      />
      <p role="status" className="text-[length:var(--ds-font-xs)]">
        当前焦点：{CARDS[index]?.alt}
      </p>
    </div>
  );
}`}
      >
        <div className="flex flex-col items-center justify-center gap-[var(--ds-space-3)]">
          <div
            className={`${SCROLL_BOX_CLASS} pb-[var(--ds-space-2)]`}
            tabIndex={0}
            role="group"
            aria-label="BounceCards 卡组（可横向滚动）"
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
          </div>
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
