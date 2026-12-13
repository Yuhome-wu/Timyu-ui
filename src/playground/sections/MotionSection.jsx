import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Compass, Layers, Palette, RotateCcw, Settings, Sparkles, Wand2 } from 'lucide-react';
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
import {
  BOUNCE_CARD_FIXTURES,
  MOTION_FEED_FIXTURES,
} from '../../design-system/fixtures/components.fixtures.js';
import { MOTION_TOKENS } from '../../design-system/tokens/index.js';
import ComponentPreviewBox from '../ComponentPreviewBox.jsx';
import { getSectionTitle } from '../docSections.js';

const SCROLL_BOX_CLASS =
  'max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

export default function MotionSection({ detailId = '', onNavigate }) {
  // detailId 已由 UiPlayground 用 getDocTarget 确认过；这里只把它当作视图 key，切换详情时整组重挂载。
  return <MotionSectionView key={detailId || 'browse'} detailId={detailId} onNavigate={onNavigate} />;
}

function MotionSectionView({ detailId, onNavigate }) {
  const detailLinks = { section: 'motion', detailId, onNavigate };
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
  // 卡组首次扇形入场不自动播放，由用户点击「开始演示」触发
  const [deckStarted, setDeckStarted] = useState(false);

  // 浅色渐变卡在两种主题下都要深色文字：交给 dark: 变体切换，不再监听根节点 class。
  const cardSurfaceStyle = (card) =>
    card.pastel ? { backgroundImage: card.surface } : { backgroundColor: card.surface };
  const cardInkClass = (card) =>
    card.pastel
      ? 'text-[color:var(--ds-text-primary)] dark:text-[color:var(--ds-text-inverse)]'
      : 'text-[color:var(--ds-text-primary)]';

  // 入场与循环动效默认静止：只有用户点「重播入场」或打开「流光边框」后才播放。
  const entranceOn = replaySeed > 0 && !reducedPreview;
  const fadeProps = (delay = 0) =>
    entranceOn
      ? { delay, duration: 0.32, offset: 4, blur: '4px' }
      : { duration: 0.01, offset: 0, blur: '0px' };

  // 卡组颜色全部来自 fixtures 中的既有令牌，避免自造色值
  const bounceCardDeck = BOUNCE_CARD_FIXTURES.map((card, index) => ({
    alt: `${card.label} ${card.name}`,
    content: (
      <div
        className={`${cardInkClass(card)} flex h-full w-full flex-col justify-between p-[var(--ds-space-4)]`}
        style={cardSurfaceStyle(card)}
      >
        <div className="flex items-center justify-between">
          <span
            className="rounded-[var(--ds-radius-pill)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-[length:var(--ds-font-xs)] font-semibold"
            style={{
              backgroundColor: 'var(--ds-surface-card)',
              color: 'var(--ds-text-subtle)',
              fontFamily: 'var(--ds-font-mono)',
            }}
          >
            0{index + 1}
          </span>
          <Sparkles className="size-[var(--ds-space-4)]" aria-hidden="true" />
        </div>
        <div>
          <p className="text-[length:var(--ds-font-sm)] font-bold tracking-tight">{card.label}</p>
          <p
            className="mt-[var(--ds-space-1)] text-[length:var(--ds-font-xs)]"
            style={{ opacity: card.pastel ? 0.72 : 1 }}
          >
            点击翻转
          </p>
        </div>
      </div>
    ),
    backContent: (
      <div
        className="flex h-full w-full flex-col justify-between rounded-[var(--ds-radius-shell)] border p-[var(--ds-space-4)]"
        style={{
          backgroundColor: 'var(--ds-surface-soft)',
          borderColor: 'var(--ds-border-default)',
          color: 'var(--ds-text-primary)',
        }}
      >
        <div className="flex items-center justify-between gap-[var(--ds-space-2)]">
          <span className="text-[length:var(--ds-font-xs)] font-semibold">{card.label}</span>
          <span
            className="size-[var(--ds-space-4)] shrink-0 rounded-[var(--ds-radius-item)] border"
            style={{ ...cardSurfaceStyle(card), borderColor: 'var(--ds-border-default)' }}
          />
        </div>
        <div className="space-y-[var(--ds-space-1)]">
          <div
            className="h-[var(--ds-space-2)] w-full rounded-[var(--ds-radius-pill)]"
            style={cardSurfaceStyle(card)}
          />
          <p
            className="break-all text-[length:var(--ds-font-xs)] leading-snug"
            style={{ color: 'var(--ds-text-subtle)', fontFamily: 'var(--ds-font-mono)' }}
          >
            {card.token}
          </p>
        </div>
        <p className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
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

  const reducedControl = (
    <label className="inline-flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-xs)] cursor-pointer">
      <Switch checked={reducedPreview} onCheckedChange={setReducedPreview} />
      <span style={{ color: 'var(--ds-text-muted)' }}>减少动态预览</span>
    </label>
  );

  const replayControl = (
    <Button size="sm" variant="outline" onClick={() => setReplaySeed((n) => n + 1)}>
      <RotateCcw className="size-[var(--ds-space-3)]" aria-hidden="true" />
      重播入场
    </Button>
  );

  const feedRows = MOTION_FEED_FIXTURES.map((ev) => (
    <div
      key={ev.id}
      className="flex items-center justify-between gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] border px-[var(--ds-space-3)] py-[var(--ds-space-2)] text-[length:var(--ds-font-sm)]"
      style={{ borderColor: 'var(--ds-border-default)' }}
    >
      <span className="flex items-center gap-[var(--ds-space-2)]">
        <span
          className="size-[var(--ds-space-2)] rounded-[var(--ds-radius-pill)]"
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
    <div className="space-y-[var(--ds-space-5)]">
      {detailId ? null : (
        <h1 className="font-bold tracking-tight" style={{ fontSize: 'var(--ds-font-metric)' }}>
          {getSectionTitle('motion')}
        </h1>
      )}

      <ComponentPreviewBox
        {...detailLinks}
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
          'MagicCard 的聚光只画在卡片内部、外框恒为中性色；BorderBeam 流光默认关闭，仅在演示强调时开启。',
          'NumberTicker 只在数值首次进入视口时滚动；减少动态时直接呈现终值。',
          'AnimatedThemeToggler 通过 View Transition 扩散切换主题，并记忆用户偏好。',
        ]}
        a11y={[
          '数值更新必须同时有可读文本，动画不得成为唯一的信息通道。',
          '「重播入场」是可聚焦按钮，Enter / Space 触发；减少动态由系统偏好与开关共同决定。',
        ]}
        params={[
          { param: 'MagicCard', value: 'gradientSize / gradientFrom / gradientTo', note: '内部聚光范围与配色，边框恒为中性色' },
          { param: 'BorderBeam', value: 'size / duration / borderWidth', note: '流光长度、周期与描边宽度' },
          { param: 'NumberTicker', value: 'value / decimalPlaces', note: '终值与小数位' },
        ]}
        code={`import { useState } from 'react';
import { BorderBeam, Button, MagicCard, NumberTicker } from '@/design-system/primitives';

export default function MagicCardExample() {
  const [value, setValue] = useState(98.4);
  const [beamOn, setBeamOn] = useState(false);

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
        <Button
          size="sm"
          variant="outline"
          className="mt-[var(--ds-space-2)]"
          aria-pressed={beamOn}
          onClick={() => setBeamOn((previous) => !previous)}
        >
          切换流光边框
        </Button>
      </MagicCard>
      {beamOn ? (
        <BorderBeam
          size={80}
          duration={9}
          borderWidth={1.4}
          colorFrom="var(--ds-accent-teal)"
          colorTo="var(--ds-accent-gold)"
        />
      ) : null}
    </div>
  );
}`}
      >
        <div className="space-y-[var(--ds-space-4)]">
          <div className="grid gap-[var(--ds-space-4)] md:grid-cols-2 xl:grid-cols-4">
            {/* BlurFade + NumberTicker + BorderBeam */}
            <BlurFade key={`bf1-${replaySeed}-${reducedPreview}`} {...fadeProps()}>
              <div
                className="relative flex h-full flex-col justify-between overflow-hidden rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-[var(--ds-space-4)]"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <div>
                  <p className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
                    NumberTicker + BorderBeam
                  </p>
                  <p className="mt-[var(--ds-space-2)] text-[length:var(--ds-font-metric)] leading-[1.25] font-bold">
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
                <p className="mt-[var(--ds-space-3)] text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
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
                className="h-full rounded-[var(--ds-radius-card)] p-[var(--ds-space-4)]"
                gradientColor="var(--ds-accent-teal-soft)"
                gradientFrom="var(--ds-accent-teal)"
                gradientTo="var(--ds-accent-gold)"
              >
                <p className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
                  MagicCard 内部聚光
                </p>
                <p className="mt-[var(--ds-space-2)] text-[length:var(--ds-font-metric)] leading-[1.25] font-bold">14.8k</p>
                <p className="mt-[var(--ds-space-3)] text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
                  移动指针经过卡片体验内部柔和光晕，边框保持中性
                </p>
              </MagicCard>
            </BlurFade>

            {/* AnimatedCircularProgressBar */}
            <BlurFade key={`bf3-${replaySeed}-${reducedPreview}`} {...fadeProps(0.12)}>
              <div
                className="flex h-full flex-col items-center justify-between rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-[var(--ds-space-4)]"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <AnimatedCircularProgressBar
                  max={100}
                  min={0}
                  value={ringValue}
                  strokeWidth={7}
                  gapPercent={0}
                  gaugePrimaryColor="var(--ds-accent-teal)"
                  gaugeSecondaryColor="var(--ds-surface-pill)"
                  className="size-[calc(var(--ds-space-12)+var(--ds-space-8))] text-[length:var(--ds-font-body)] leading-[1.43]"
                />
                <div className="mt-[var(--ds-space-2)] flex items-center gap-[var(--ds-space-2)]">
                  {[25, 55, 72, 92].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setRingValue(v)}
                      className="rounded-[var(--ds-radius-checkbox)] border px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-[length:var(--ds-font-xs)] hover:bg-[var(--ds-surface-hover)] cursor-pointer"
                      style={{ borderColor: 'var(--ds-border-default)' }}
                    >
                      {v}%
                    </button>
                  ))}
                </div>
              </div>
            </BlurFade>

            {/* RippleButton + AnimatedThemeToggler */}
            <BlurFade key={`bf4-${replaySeed}-${reducedPreview}`} {...fadeProps(0.18)}>
              <div
                className="flex h-full flex-col justify-between rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-[var(--ds-space-4)]"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <div>
                  <p className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
                    RippleButton · ThemeToggler
                  </p>
                  <p className="mt-[var(--ds-space-1)] text-[length:var(--ds-font-sm)] leading-[1.33] font-medium">水波纹主按钮与明暗主题切换</p>
                </div>
                <div className="mt-[var(--ds-space-3)] flex flex-wrap items-center gap-[var(--ds-space-2)]">
                  <RippleButton
                    rippleColor="var(--ds-accent-teal)"
                    className="rounded-[var(--ds-radius-control)] border-0 bg-[var(--ds-text-primary)] px-[var(--ds-space-3)] py-[var(--ds-space-2)] text-[length:var(--ds-font-sm)] leading-[1.33] font-semibold text-[var(--ds-text-inverse)]"
                  >
                    触发水波纹
                  </RippleButton>
                  <AnimatedThemeToggler
                    aria-label="切换明暗主题"
                    className="inline-flex h-[var(--ds-space-7)] items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] border px-[var(--ds-space-3)] text-[length:var(--ds-font-xs)] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer [&_svg]:size-[var(--ds-space-4)]"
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

      <div className={`grid gap-[var(--ds-space-5)] empty:hidden${detailId ? '' : ' lg:grid-cols-2'}`}>
        {/* AnimatedList */}
        <ComponentPreviewBox
          {...detailLinks}
          docId="AnimatedList"
          title="AnimatedList · 弹性序列入场"
          controls={detailId ? <div className="flex flex-wrap items-center gap-[var(--ds-space-3)]">{replayControl}{reducedControl}</div> : null}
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
          {...detailLinks}
          docId="LayoutMotion"
          title="Motion 共享布局与微交互"
          controls={detailId ? reducedControl : null}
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
              <p className="mb-[var(--ds-space-3)] text-[length:var(--ds-font-xs)] font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                layoutId 弹簧切换
              </p>
              <div
                className="inline-flex rounded-[var(--ds-radius-control)] p-[var(--ds-space-1)]"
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
                    className="relative rounded-[var(--ds-radius-item)] px-[var(--ds-space-3)] py-[var(--ds-space-2)] text-[length:var(--ds-font-sm)] leading-[1.33] font-medium cursor-pointer"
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
              <p className="mb-[var(--ds-space-2)] text-[length:var(--ds-font-xs)] font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                悬停上浮与按压反馈
              </p>
              <div className="flex flex-wrap gap-[var(--ds-space-2)]">
                {['轻盈入场', '弹性按压', '平滑过渡'].map((txt) => (
                  <motion.button
                    key={txt}
                    type="button"
                    whileHover={reducedPreview ? undefined : { y: -2 }}
                    whileTap={reducedPreview ? undefined : { scale: 0.97 }}
                    className="rounded-[var(--ds-radius-control)] border bg-[var(--ds-surface-soft)] px-[var(--ds-space-3)] py-[var(--ds-space-2)] text-[length:var(--ds-font-sm)] leading-[1.33] font-medium cursor-pointer"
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

      <div className={`grid gap-[var(--ds-space-5)] empty:hidden${detailId ? '' : ' xl:grid-cols-2'}`}>
        <ComponentPreviewBox
          {...detailLinks}
          docId="TiltedCard"
          title="TiltedCard · 3D 视差倾斜卡片"
          controls={detailId ? reducedControl : null}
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
      containerHeight="calc(var(--ds-space-12) * 5)"
      imageWidth="100%"
      imageHeight="calc(var(--ds-space-12) * 4)"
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
          <div className="flex min-h-[calc(var(--ds-space-12)*5)] items-center justify-center py-[var(--ds-space-2)]">
            <TiltedCard
              containerWidth="100%"
              containerHeight="calc(var(--ds-space-12) * 5)"
              imageWidth="calc(var(--ds-space-12) * 7)"
              imageHeight="calc(var(--ds-space-12) * 4)"
              rotateAmplitude={reducedPreview ? 0 : 8}
              scaleOnHover={reducedPreview ? 1 : 1.03}
              radius="var(--ds-radius-inner)"
              glare={0.4}
              shadow={0.35}
              captionText="点击翻转查看背面"
              backContent={
                <div
                  className="flex h-full w-full flex-col justify-between p-[var(--ds-space-5)]"
                  style={{
                    backgroundColor: 'var(--ds-surface-card)',
                    color: 'var(--ds-text-primary)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-[var(--ds-radius-pill)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-[length:var(--ds-font-xs)] font-semibold"
                      style={{
                        backgroundColor: 'var(--ds-accent-teal-soft)',
                        color: 'var(--ds-text-primary)',
                        fontFamily: 'var(--ds-font-mono)',
                      }}
                    >
                      BACK FACE
                    </span>
                    <span className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
                      再次点击翻回
                    </span>
                  </div>
                  <div>
                    <p className="text-[length:var(--ds-font-body)] leading-[1.43] font-bold">3D 视差 + 镜面高光</p>
                    <p className="mt-[var(--ds-space-1)] text-[length:var(--ds-font-sm)] leading-[1.33]" style={{ color: 'var(--ds-text-muted)' }}>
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
              <TiltedCardLayer depth={20} className="flex flex-col justify-between p-[var(--ds-space-5)]">
                <span
                  className="w-fit rounded-[var(--ds-radius-pill)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] text-[length:var(--ds-font-xs)] font-semibold"
                  style={{
                    backgroundColor: 'var(--ds-text-primary)',
                    color: 'var(--ds-text-inverse)',
                    fontFamily: 'var(--ds-font-mono)',
                  }}
                >
                  TimYu&apos;ui · 3D
                </span>
                <div style={{ color: 'var(--ds-text-primary)' }}>
                  <p className="text-[length:var(--ds-font-heading)] leading-[1.5] font-bold tracking-tight">TiltedCard</p>
                  <p className="mt-[var(--ds-space-1)] text-[length:var(--ds-font-sm)] leading-[1.33] opacity-75">移动指针体验视差，点击可翻转</p>
                </div>
              </TiltedCardLayer>
            </TiltedCard>
          </div>
        </ComponentPreviewBox>

        <ComponentPreviewBox
          {...detailLinks}
          docId="JellyRadio"
          title="JellyRadio · 果冻弹性单选组"
          controls={
            <div className="flex flex-wrap items-center gap-[var(--ds-space-3)] text-[length:var(--ds-font-xs)]">
              {detailId ? reducedControl : null}
              <div
                className="inline-flex rounded-[var(--ds-radius-control)] p-[var(--ds-space-1)]"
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
            <p className="text-[length:var(--ds-font-sm)] leading-[1.33]" style={{ color: 'var(--ds-text-muted)' }}>
              当前选中：<span className="font-semibold" style={{ color: 'var(--ds-text-primary)' }}>{jellyVal}</span>
            </p>
          </div>
        </ComponentPreviewBox>
      </div>

      <ComponentPreviewBox
        {...detailLinks}
        docId="JellyDock"
        title="JellyDock · 果冻程序坞"
        controls={detailId ? reducedControl : null}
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
          <p className="text-[length:var(--ds-font-sm)] leading-[1.33]" style={{ color: 'var(--ds-text-muted)' }}>
            当前激活：
            <span className="font-semibold" style={{ color: 'var(--ds-text-primary)' }}>
              {jellyDockItems.find((it) => it.value === dockVal)?.label}
            </span>
          </p>
        </div>
      </ComponentPreviewBox>

      <ComponentPreviewBox
        {...detailLinks}
        docId="BounceCards"
        title="BounceCards · 弹性扇形翻转卡组"
        controls={
          <div className="flex flex-wrap items-center gap-[var(--ds-space-3)]">
            {detailId ? reducedControl : null}
            {deckStarted ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setBounceSeed((n) => n + 1)}
              >
                <RotateCcw className="size-[var(--ds-space-3)]" aria-hidden="true" />
                重播弹入
              </Button>
            ) : null}
          </div>
        }
        usage={[
          '用于展示少量可翻阅卡片；翻转要求正反面都有实际内容。',
          '扇形入场默认不自动播放，需要演示时点「开始演示」；悬停扶正与推开邻卡只做平面反馈，不做 3D 倾斜。',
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
    alt: '杏桃冰蓝',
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
          {deckStarted ? (
            <>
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
                  style={{ '--bounce-cards-radius': 'var(--ds-radius-shell)' }}
                  onCardClick={(index) => setBounceFocus(index)}
                />
              </div>
              <p className="text-[length:var(--ds-font-sm)] leading-[1.33]" style={{ color: 'var(--ds-text-muted)' }}>
                当前焦点：
                <span className="font-semibold" style={{ color: 'var(--ds-text-primary)' }}>
                  {bounceCardDeck[bounceFocus]?.alt}
                </span>
              </p>
            </>
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={() => setDeckStarted(true)}>
                开始演示
              </Button>
              <p className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
                卡组扇形入场默认不自动播放，点击后开始。
              </p>
            </>
          )}
        </div>
      </ComponentPreviewBox>

      {detailId ? null : (
      <nav
        aria-label="前往专项工坊"
        className="flex flex-wrap items-center gap-[var(--ds-space-5)] rounded-[var(--ds-radius-card)] border p-[var(--ds-space-4)]"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <a
          href="#backgrounds"
          onClick={(event) => {
            event.preventDefault();
            onNavigate?.('backgrounds');
          }}
          className="inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-[length:var(--ds-font-sm)] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
          style={{ color: 'var(--ds-text-primary)' }}
        >
          Background Studio
          <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
        </a>
        <a
          href="#morphicons"
          onClick={(event) => {
            event.preventDefault();
            onNavigate?.('morphicons');
          }}
          className="inline-flex items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-[length:var(--ds-font-sm)] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]"
          style={{ color: 'var(--ds-text-primary)' }}
        >
          MorphIcon Studio
          <ArrowUpRight className="size-[var(--ds-space-3)]" aria-hidden="true" />
        </a>
      </nav>
      )}
    </div>
  );
}
