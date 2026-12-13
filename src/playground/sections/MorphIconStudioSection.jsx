import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutGroup,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import usePrefersReducedMotion from '@/lib/usePrefersReducedMotion';
import { Pause, PanelRightClose, PanelRightOpen, Play, RotateCcw } from 'lucide-react';
import MorphIconExamples from './MorphIconExamples.jsx';
import { icons as LUCIDE_ICONS } from 'lucide';
import { preloadRegion } from 'morphicons/dom';
import heroiconsData from '@iconify-json/heroicons/icons.json';
import {
  MorphIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../design-system/primitives/index.js';
import { dsFeedbackToast } from '../../design-system/patterns/CursorFeedbackToast.jsx';
import {
  MORPH_SPEED_OPTIONS,
  MORPH_SPRINGS,
  MORPH_STROKE_OPTIONS,
  MORPH_STUDIO_DEFAULTS,
  toConfigJson,
} from '../../design-system/fixtures/studio.fixtures.js';
import {
  STUDIO_FOCUS_CLASS,
  StudioButton,
  StudioCard,
  StudioExport,
  StudioFrame,
  StudioFullscreenButton,
  StudioHeading,
  StudioSegmented,
  StudioToolbar,
  useDocumentHidden,
  useStudioFullscreen,
} from '../StudioFrame.jsx';

const toKebab = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

const CATEGORY_RULES = [
  { id: 'media', label: '媒体与播放', icon: LUCIDE_ICONS.PlayCircle, match: (n) => /play|pause|stop|volume|music|mic|video|film|camera|skip|rewind|fast|disc|radio|headphone|speaker|tv|podcast|clapperboard|image|aperture/.test(n) },
  { id: 'arrows', label: '方向与箭头', icon: LUCIDE_ICONS.ArrowUpRight, match: (n) => /arrow|chevron|corner|move|refresh|rotate|undo|redo|repeat|shuffle|expand|minimize|maximize|navigation|compass|route|milestone/.test(n) },
  { id: 'dev', label: '开发与系统', icon: LUCIDE_ICONS.Terminal, match: (n) => /code|terminal|git|bug|cpu|database|server|cloud|wifi|bluetooth|monitor|laptop|smartphone|tablet|hard-drive|plug|power|braces|command|binary|webhook|circuit|network|usb|battery|signal|antenna/.test(n) },
  { id: 'files', label: '文件与办公', icon: LUCIDE_ICONS.FolderOpen, match: (n) => /file|folder|clipboard|mail|inbox|send|calendar|clock|timer|alarm|watch|paperclip|save|download|upload|archive|book|notebook|printer|pen|pencil|type|align|text|table|chart|graph|sheet|presentation/.test(n) },
  { id: 'commerce', label: '商业与生活', icon: LUCIDE_ICONS.ShoppingBag, match: (n) => /cart|bag|credit|wallet|gift|tag|truck|store|dollar|euro|pound|yen|coins|banknote|receipt|award|trophy|crown|coffee|cup|utensils|pizza|plane|car|bike|train|ship|sun|moon|leaf|tree|flower|flame|zap|snowflake|umbrella/.test(n) },
  { id: 'ui', label: '界面与交互', icon: LUCIDE_ICONS.SlidersHorizontal, match: (n) => /menu|close|check|plus|minus|search|filter|slider|setting|cog|wrench|bell|heart|star|bookmark|share|copy|trash|edit|eye|lock|unlock|shield|key|home|user|users|contact|sparkle|layout|grid|panel|sidebar|window|app|layers|info|help|alert|circle|square|dot|ellipsis|grip|toggle|switch|badge|thumbs|smile|message|chat/.test(n) },
];

// Parse @iconify-json/heroicons 24x24 solid SVG bodies into MorphIcon-ready IconNodes
function parseHeroiconSolid(body) {
  const nodes = [];
  const hasEvenOddRoot = /fill-rule="evenodd"/.test(body);
  const pathRegex = /<path\b([^>]*)\/?>/g;
  let match;
  while ((match = pathRegex.exec(body)) !== null) {
    const attrs = match[1];
    const dMatch = attrs.match(/\bd="([^"]+)"/);
    if (!dMatch) continue;
    const evenOdd = /fill-rule="evenodd"/.test(attrs) || hasEvenOddRoot;
    nodes.push([
      'path',
      {
        d: dMatch[1],
        fill: 'currentColor',
        ...(evenOdd ? { 'fill-rule': 'evenodd' } : {}),
      },
    ]);
  }
  return nodes;
}

// 81 curated 1-to-1 [Lucide Outline, Heroicons Solid] pairs so the entire viewport flips in place
const PAIRED_SLOTS = [
  ['Menu', 'bars-3'],
  ['X', 'x-mark'],
  ['Check', 'check'],
  ['Plus', 'plus'],
  ['Minus', 'minus'],
  ['ArrowRight', 'arrow-right'],
  ['ArrowLeft', 'arrow-left'],
  ['ArrowUp', 'arrow-up'],
  ['ArrowDown', 'arrow-down'],
  ['ChevronRight', 'chevron-right'],
  ['ChevronLeft', 'chevron-left'],
  ['ChevronUp', 'chevron-up'],
  ['ChevronDown', 'chevron-down'],
  ['Home', 'home'],
  ['Search', 'magnifying-glass'],
  ['Settings', 'cog-6-tooth'],
  ['User', 'user'],
  ['Users', 'users'],
  ['Bell', 'bell'],
  ['Heart', 'heart'],
  ['Star', 'star'],
  ['Bookmark', 'bookmark'],
  ['Trash2', 'trash'],
  ['Pencil', 'pencil'],
  ['Copy', 'document-duplicate'],
  ['Download', 'arrow-down-tray'],
  ['Upload', 'arrow-up-tray'],
  ['Share2', 'share'],
  ['Link', 'link'],
  ['Filter', 'funnel'],
  ['Eye', 'eye'],
  ['EyeOff', 'eye-slash'],
  ['Lock', 'lock-closed'],
  ['Unlock', 'lock-open'],
  ['Key', 'key'],
  ['ShieldCheck', 'shield-check'],
  ['Mail', 'envelope'],
  ['Send', 'paper-airplane'],
  ['MessageCircle', 'chat-bubble-oval-left'],
  ['Phone', 'phone'],
  ['Video', 'video-camera'],
  ['Camera', 'camera'],
  ['Image', 'photo'],
  ['Mic', 'microphone'],
  ['Play', 'play'],
  ['Pause', 'pause'],
  ['Square', 'stop'],
  ['Volume2', 'speaker-wave'],
  ['VolumeX', 'speaker-x-mark'],
  ['Music', 'musical-note'],
  ['Calendar', 'calendar'],
  ['Clock', 'clock'],
  ['MapPin', 'map-pin'],
  ['Globe', 'globe-alt'],
  ['Flag', 'flag'],
  ['Sun', 'sun'],
  ['Moon', 'moon'],
  ['Cloud', 'cloud'],
  ['Zap', 'bolt'],
  ['Flame', 'fire'],
  ['Wifi', 'wifi'],
  ['Power', 'power'],
  ['Monitor', 'computer-desktop'],
  ['Printer', 'printer'],
  ['Cpu', 'cpu-chip'],
  ['Terminal', 'command-line'],
  ['Code2', 'code-bracket'],
  ['Bug', 'bug-ant'],
  ['FileText', 'document-text'],
  ['Folder', 'folder'],
  ['FolderOpen', 'folder-open'],
  ['Archive', 'archive-box'],
  ['Paperclip', 'paper-clip'],
  ['Inbox', 'inbox'],
  ['Tag', 'tag'],
  ['ShoppingCart', 'shopping-cart'],
  ['ShoppingBag', 'shopping-bag'],
  ['CreditCard', 'credit-card'],
  ['Wallet', 'wallet'],
  ['Gift', 'gift'],
  ['Truck', 'truck'],
];

const OUTLINE_RANK = new Map(PAIRED_SLOTS.map(([l], idx) => [l, idx]));
const FILL_RANK = new Map(PAIRED_SLOTS.map(([, h], idx) => [h, idx]));
const FILL_TO_LUCIDE = new Map(PAIRED_SLOTS.map(([l, h]) => [h, l]));

const classifyName = (name) => {
  const matched = CATEGORY_RULES.find((rule) => rule.match(name));
  return matched ? matched.id : 'other';
};

// 1. Outline Catalog: Full Lucide (2,502 icons), 81 paired high-frequency icons first
const OUTLINE_ICONS = Object.entries(LUCIDE_ICONS)
  .map(([rawId, data]) => {
    const name = toKebab(rawId);
    return {
      id: `outline:${rawId}`,
      exportName: rawId,
      name,
      variant: 'outline',
      library: 'Lucide',
      category: classifyName(name),
      rank: OUTLINE_RANK.has(rawId) ? OUTLINE_RANK.get(rawId) : 10000,
      data,
    };
  })
  .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));

// 2. Fill Catalog: Full Heroicons 24×24 Solid (324 icons), 81 paired twins locked to exact same slots & categories
const FILL_ICONS = Object.entries(heroiconsData.icons)
  .filter(([key]) => key.endsWith('-solid') && !key.includes('-16-') && !key.includes('-20-'))
  .map(([key, def]) => {
    const name = key.replace(/-solid$/, '');
    const twinLucide = FILL_TO_LUCIDE.get(name);
    const category = twinLucide ? classifyName(toKebab(twinLucide)) : classifyName(name);
    return {
      id: `fill:${name}`,
      exportName: name,
      name,
      variant: 'fill',
      library: 'Heroicons',
      category,
      rank: FILL_RANK.has(name) ? FILL_RANK.get(name) : 10000,
      data: parseHeroiconSolid(def.body),
    };
  })
  .filter((item) => item.data.length > 0)
  .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));

const ALL_ICONS = [...OUTLINE_ICONS, ...FILL_ICONS];
const ICON_MAP = Object.fromEntries(ALL_ICONS.map((item) => [item.id, item]));

function buildCategoryList(iconPool) {
  const counts = iconPool.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] ?? 0) + 1;
    return acc;
  }, {});
  return [
    { id: 'all', label: '全部图标', icon: LUCIDE_ICONS.LayoutGrid, count: iconPool.length },
    ...CATEGORY_RULES.map((rule) => ({
      id: rule.id,
      label: rule.label,
      icon: rule.icon,
      count: counts[rule.id] ?? 0,
    })),
    {
      id: 'other',
      label: '其他图标',
      icon: LUCIDE_ICONS.Shapes,
      count: counts.other ?? 0,
    },
  ];
}

const OUTLINE_CATEGORIES = buildCategoryList(OUTLINE_ICONS);
const FILL_CATEGORIES = buildCategoryList(FILL_ICONS);

const DEFAULT_QUEUE = MORPH_STUDIO_DEFAULTS.queue.filter((id) => Boolean(ICON_MAP[id]));
const SPRING_OPTIONS = Object.keys(MORPH_SPRINGS).map((name) => ({ id: name, label: name }));
const SPEED_SEGMENTS = MORPH_SPEED_OPTIONS.map((option) => ({
  id: option.factor,
  label: option.label,
}));
const STROKE_SEGMENTS = MORPH_STROKE_OPTIONS.map((value) => ({
  id: value,
  label: String(value),
}));
const DEFAULT_VARIANT = 'outline';
const INITIAL_VISIBLE_COUNT = 140;
const LOAD_MORE_STEP = 180;
const FULLSCREEN_DESKTOP_VISIBLE_COUNT = INITIAL_VISIBLE_COUNT + LOAD_MORE_STEP;
const WAVE_SPRING = { stiffness: 300, damping: 24, mass: 0.25 };

/** Ultra-fast static SVG renderer supporting both Outline (stroke) & Fill (solid) IconNodes */
function IconPreviewSvg({ data, variant = 'outline', size = 18, strokeWidth = 1.65 }) {
  if (!Array.isArray(data)) return null;
  const isFill = variant === 'fill';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFill ? 'currentColor' : 'none'}
      stroke={isFill ? 'none' : 'currentColor'}
      strokeWidth={isFill ? undefined : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {data.map(([Tag, attrs], idx) => {
        const { 'fill-rule': fillRule, 'clip-rule': clipRule, ...rest } = attrs || {};
        return <Tag key={idx} {...rest} fillRule={fillRule} clipRule={clipRule} />;
      })}
    </svg>
  );
}

/** Magnetic Dock-Wave Queue Tile (reuses TimYu'ui cosine wave hover physics) */
function FilmstripTile({ item, isCurrent, mouseX, reducedMotion, onSelect, onRemove, canRemove }) {
  const tileRef = useRef(null);

  const waveRatio = useTransform(mouseX, (mx) => {
    if (reducedMotion || mx === null || !tileRef.current) return 0;
    const rect = tileRef.current.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const d = Math.abs(mx - center);
    if (d >= 110) return 0;
    return Math.cos((d / 110) * (Math.PI / 2)) ** 2;
  });

  const wave = useSpring(waveRatio, WAVE_SPRING);

  const transform = useTransform(() => {
    const w = wave.get();
    if (w < 0.001) return 'translate3d(0px, 0px, 0) scale(1)';
    const y = -(w * 5);
    const s = 1 + w * 0.12;
    return `translate3d(0px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
  });

  return (
    <motion.div
      ref={tileRef}
      data-queue-id={item.id}
      style={{ transform, transformOrigin: 'center bottom' }}
      className="group/tile relative shrink-0"
    >
      <button
        type="button"
        title={`${item.name} · ${item.library} ${item.variant === 'fill' ? 'solid' : 'outline'}`}
        aria-label={`${item.name} · ${item.library} ${item.variant === 'fill' ? 'solid' : 'outline'}`}
        aria-pressed={isCurrent}
        onClick={() => onSelect(item.id)}
        className={`relative grid size-[var(--ds-space-10)] place-items-center overflow-hidden rounded-[var(--ds-radius-inner)] border transition-colors ${STUDIO_FOCUS_CLASS}`}
        style={{
          borderColor: isCurrent ? 'var(--ds-border-hover)' : 'var(--ds-border-default)',
          backgroundColor: isCurrent
            ? 'var(--ds-surface-card)'
            : 'color-mix(in srgb, var(--ds-surface-card) 68%, transparent)',
          color: isCurrent ? 'var(--ds-text-primary)' : 'var(--ds-text-subtle)',
          boxShadow: isCurrent ? 'var(--ds-shadow-float)' : 'none',
        }}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
            isCurrent
              ? 'opacity-55 dark:opacity-25'
              : 'opacity-0 group-hover/tile:opacity-45 dark:group-hover/tile:opacity-20'
          }`}
          style={{ backgroundImage: 'var(--ds-gradient-mint-sky)' }}
        />
        <span className="relative z-10">
          <IconPreviewSvg data={item.data} variant={item.variant} size={16} strokeWidth={1.75} />
        </span>
      </button>

      {canRemove ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onRemove(item.id);
          }}
          aria-label={`移除 ${item.name} · ${item.library} ${item.variant === 'fill' ? 'solid' : 'outline'}`}
          className={`absolute -top-[var(--ds-space-2)] -right-[var(--ds-space-2)] z-20 grid size-[var(--ds-space-6)] place-items-center rounded-[var(--ds-radius-pill)] border opacity-0 shadow-sm transition-opacity duration-150 group-hover/tile:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 ${STUDIO_FOCUS_CLASS}`}
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
            color: 'var(--ds-text-muted)',
            fontSize: 'var(--ds-font-body)',
            lineHeight: 1,
          }}
        >
          ×
        </button>
      ) : null}
    </motion.div>
  );
}

/** Isolated Memoized Icon Grid so hover gliding never re-renders the left Morph stage */
const IconMatrixGrid = memo(function IconMatrixGrid({
  visibleIcons,
  queue,
  activeId,
  reducedMotion,
  onSelect,
}) {
  const [hoveredId, setHoveredId] = useState(null);

  return (
    <LayoutGroup id="morph-icon-grid">
      <div
        onPointerLeave={() => setHoveredId(null)}
        onMouseLeave={() => setHoveredId(null)}
        className="grid grid-cols-8 gap-[var(--ds-space-1)] py-[var(--ds-space-1)] sm:grid-cols-10 lg:grid-cols-[repeat(13,minmax(0,1fr))]"
      >
        {visibleIcons.map((item) => {
          const inQueue = queue.includes(item.id);
          const isCurrent = item.id === activeId;
          const isHovered = item.id === hoveredId;
          return (
            <button
              key={item.id}
              type="button"
              title={item.name}
              aria-pressed={isCurrent}
              onPointerEnter={() => setHoveredId(item.id)}
              onMouseEnter={() => setHoveredId(item.id)}
              onClick={() => onSelect(item.id)}
              className="group/icon relative grid aspect-square place-items-center rounded-[var(--ds-radius-item)] transition-transform duration-150 ease-out motion-reduce:transition-none hover:-translate-y-0.5 active:scale-95 motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
              aria-label={`${item.name} · ${item.library} ${item.variant === 'fill' ? 'solid' : 'outline'}`}
              style={{
                color:
                  isCurrent || isHovered || inQueue
                    ? 'var(--ds-text-primary)'
                    : 'var(--ds-text-subtle)',
              }}
            >
              {/* Queued Soft Neutral Tint (non-active) */}
              {inQueue && !isCurrent ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[var(--ds-radius-item)]"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--ds-surface-pill) 75%, transparent)',
                  }}
                />
              ) : null}

              {/* Clean Neutral Gliding Hover Pill */}
              {isHovered && !isCurrent ? (
                <motion.span
                  aria-hidden="true"
                  layoutId="morph-grid-hover-pill"
                  className="pointer-events-none absolute inset-0 rounded-[var(--ds-radius-item)]"
                  style={{ backgroundColor: 'var(--ds-surface-pill)' }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 400, damping: 30, mass: 0.6 }
                  }
                />
              ) : null}

              {/* Clean Conventional Ink Active Highlight */}
              {isCurrent ? (
                <motion.span
                  aria-hidden="true"
                  layoutId="morph-grid-active-pill"
                  initial={false}
                  className="pointer-events-none absolute inset-0 rounded-[var(--ds-radius-item)]"
                  style={{ backgroundColor: 'var(--ds-text-primary)' }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 32 }
                  }
                />
              ) : null}

              <span
                className="relative z-10 transition-transform duration-150 group-hover/icon:scale-110"
                style={{
                  color: isCurrent
                    ? 'var(--ds-text-inverse)'
                    : isHovered || inQueue
                      ? 'var(--ds-text-primary)'
                      : 'var(--ds-text-subtle)',
                }}
              >
                <IconPreviewSvg
                  data={item.data}
                  variant={item.variant}
                  size={17}
                  strokeWidth={isCurrent ? 1.9 : 1.65}
                />
              </span>
              {inQueue && !isCurrent ? (
                <span
                  aria-hidden="true"
                  className="absolute top-[var(--ds-space-1)] right-[var(--ds-space-1)] z-10 size-[var(--ds-space-1)] rounded-[var(--ds-radius-pill)]"
                  style={{
                    backgroundColor: 'var(--ds-text-muted)',
                    opacity: 0.45,
                  }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
});

/**
 * 动态图标工坊：Lucide 与 Heroicons 两套图标之间的形变实验台。
 *
 * 工具栏、参数区、全屏与导出与动态背景共用 StudioFrame 的实现；
 * 参数面板收起后画布占满整行，初始与重置后都保持暂停，页面隐藏时停用循环。
 */
export default function MorphIconStudioSection() {
  const { frameRef, isFullscreen, toggleFullscreen } = useStudioFullscreen();
  const hidden = useDocumentHidden();
  const reducedMotion = usePrefersReducedMotion();

  const [springName, setSpringName] = useState(MORPH_STUDIO_DEFAULTS.springName);
  const [speed, setSpeed] = useState(MORPH_STUDIO_DEFAULTS.speed);
  const [stroke, setStroke] = useState(MORPH_STUDIO_DEFAULTS.stroke);
  const [variant, setVariant] = useState('outline'); // 'outline' | 'fill'
  const [categoryId, setCategoryId] = useState('all');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window === 'undefined' || window.matchMedia('(min-width: 1024px)').matches
  );
  const [panelOpen, setPanelOpen] = useState(
    () => typeof window === 'undefined' || window.matchMedia('(min-width: 768px)').matches
  );

  const [queue, setQueue] = useState(DEFAULT_QUEUE);
  const [prevId, setPrevId] = useState(MORPH_STUDIO_DEFAULTS.from);
  const [activeId, setActiveId] = useState(MORPH_STUDIO_DEFAULTS.to);
  // 图标循环默认暂停，由用户主动播放
  const [playing, setPlaying] = useState(false);
  const filmstripRef = useRef(null);
  const searchInputRef = useRef(null);

  // Preload morphicons Region engine so the first Outline <-> Fill morph is instant
  useEffect(() => {
    preloadRegion().catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const media = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const minVisibleCount =
    isFullscreen && isDesktop ? FULLSCREEN_DESKTOP_VISIBLE_COUNT : INITIAL_VISIBLE_COUNT;

  useEffect(() => {
    if (isFullscreen && isDesktop) {
      setVisibleCount((count) => Math.max(count, FULLSCREEN_DESKTOP_VISIBLE_COUNT));
    }
  }, [isFullscreen, isDesktop]);
  const [scrubbing, setScrubbing] = useState(false);
  const [progress, setProgress] = useState(1);

  // Pointer-tracking aurora on left stage + magnetic wave on filmstrip
  const stageX = useMotionValue(190);
  const stageY = useMotionValue(170);
  const smoothStageX = useSpring(stageX, { stiffness: 120, damping: 24 });
  const smoothStageY = useSpring(stageY, { stiffness: 120, damping: 24 });
  const stageAura = useMotionTemplate`radial-gradient(240px circle at ${smoothStageX}px ${smoothStageY}px, color-mix(in srgb, var(--ds-chart-area) 26%, transparent), color-mix(in srgb, var(--ds-accent-teal) 18%, transparent) 45%, color-mix(in srgb, var(--ds-accent-coral) 12%, transparent) 72%, transparent 88%)`;

  const filmstripMouseX = useMotionValue(null);

  const currentCategories = variant === 'fill' ? FILL_CATEGORIES : OUTLINE_CATEGORIES;
  const activePool = variant === 'fill' ? FILL_ICONS : OUTLINE_ICONS;
  const activeCategory =
    currentCategories.find((entry) => entry.id === categoryId) ?? currentCategories[0];

  const filteredIcons = useMemo(() => {
    const query = search.trim().toLowerCase();
    return activePool.filter((item) => {
      if (categoryId !== 'all' && item.category !== categoryId) return false;
      if (!query) return true;
      return item.name.includes(query) || item.exportName.toLowerCase().includes(query);
    });
  }, [activePool, categoryId, search]);

  const effectiveVisibleCount = Math.max(visibleCount, minVisibleCount);

  const visibleIcons = useMemo(
    () => filteredIcons.slice(0, effectiveVisibleCount),
    [filteredIcons, effectiveVisibleCount]
  );

  const springParams = useMemo(() => {
    const base = MORPH_SPRINGS[springName] ?? MORPH_SPRINGS.smooth;
    if (speed === 1) return { ...base };
    return {
      stiffness: Math.round(base.stiffness * speed * speed),
      damping: Math.round(base.damping * speed),
    };
  }, [springName, speed]);
  const activeSpring = speed === 1 ? springName : springParams;

  const fromIcon = ICON_MAP[prevId] ?? OUTLINE_ICONS[0];
  const toIcon = ICON_MAP[activeId] ?? FILL_ICONS[0] ?? OUTLINE_ICONS[1];

  const jumpToIcon = (id) => {
    if (id === activeId || !ICON_MAP[id]) return;
    setScrubbing(false);
    setPrevId(activeId);
    setActiveId(id);
    setProgress(1);
  };

  const handleLibraryClick = (id) => {
    setPlaying(false);
    setQueue((current) => (current.includes(id) ? current : [...current, id]));
    jumpToIcon(id);
  };

  const handleRemoveFromQueue = (id) => {
    setQueue((current) => {
      if (current.length <= 2) return current;
      const next = current.filter((item) => item !== id);
      if (id === activeId) setActiveId(next[0]);
      return next;
    });
  };

  // 队列横向滚动：只在队列内跟到当前图标，不连带滚动整页
  useEffect(() => {
    const container = filmstripRef.current;
    const tile = container?.querySelector(`[data-queue-id="${CSS.escape(activeId)}"]`);
    if (!container || !tile) return;
    const tileBox = tile.getBoundingClientRect();
    const area = container.getBoundingClientRect();
    const margin = 8;
    let left = container.scrollLeft;
    if (tileBox.left < area.left + margin) left -= area.left + margin - tileBox.left;
    else if (tileBox.right > area.right - margin) left += tileBox.right - area.right + margin;
    else return;
    container.scrollTo({ left, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [activeId, queue.length, reducedMotion]);

  // 重置还原默认队列与参数并停回暂停，不自动播放
  const handleReset = () => {
    setPlaying(false);
    setQueue(DEFAULT_QUEUE);
    setPrevId(MORPH_STUDIO_DEFAULTS.from);
    setActiveId(MORPH_STUDIO_DEFAULTS.to);
    setSpringName(MORPH_STUDIO_DEFAULTS.springName);
    setSpeed(MORPH_STUDIO_DEFAULTS.speed);
    setStroke(MORPH_STUDIO_DEFAULTS.stroke);
    setScrubbing(false);
    setProgress(1);
    // 搜索、分类与图标库也回到默认可选状态，避免重置后还停在空结果里
    setSearch('');
    setCategoryId('all');
    setVariant(DEFAULT_VARIANT);
    setVisibleCount(minVisibleCount);
    dsFeedbackToast.info('已恢复默认队列、参数与筛选，循环保持暂停');
  };

  // 循环：暂停、拖动时间轴或页面隐藏时都不继续推进
  useEffect(() => {
    if (!playing || hidden || scrubbing || queue.length < 2) return undefined;
    const intervalMs = Math.max(650, Math.round(1450 / speed));
    const timer = window.setInterval(() => {
      setActiveId((current) => {
        const idx = queue.indexOf(current);
        const next = queue[(idx + 1) % queue.length];
        setPrevId(current);
        return next;
      });
      setProgress(1);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, hidden, scrubbing, queue, speed]);

  const codeSnippet = useMemo(() => {
    const imports = [
      "import { useState } from 'react';",
      "import { MorphIcon } from '@/design-system/primitives';",
    ];
    const definitions = [];
    for (const [name, icon] of [
      ['fromIcon', fromIcon],
      ['toIcon', toIcon],
    ]) {
      if (icon.variant === 'outline') {
        imports.push(`import { ${icon.exportName} as ${name} } from 'lucide';`);
      } else {
        definitions.push(`const ${name} = ${JSON.stringify(icon.data)};`);
      }
    }

    const component = scrubbing
      ? `export default function MorphDemo() {
  const [progress, setProgress] = useState(${progress.toFixed(2)});
  return (
    <div>
      <MorphIcon from={fromIcon} to={toIcon} progress={progress} size={24} strokeWidth={${stroke}} />
      <input type="range" aria-label="形变进度" min="0" max="1" step="0.01"
        value={progress} onChange={(event) => setProgress(Number(event.target.value))} />
    </div>
  );
}`
      : `export default function MorphDemo() {
  const [active, setActive] = useState(false);
  return (
    <button type="button" aria-label="切换图标" aria-pressed={active} onClick={() => setActive(!active)}>
      <MorphIcon icon={active ? toIcon : fromIcon} size={24}
        strokeWidth={${stroke}} spring={${JSON.stringify(activeSpring)}} />
    </button>
  );
}`;

    return [imports.join('\n'), definitions.join('\n'), component].filter(Boolean).join('\n\n');
  }, [fromIcon, toIcon, scrubbing, progress, stroke, activeSpring]);

  const configJson = useMemo(
    () =>
      toConfigJson({
        type: 'morphicons',
        libraries: { from: fromIcon.library, to: toIcon.library },
        transition: { from: prevId, to: activeId },
        queue,
        spring: { name: springName, ...springParams },
        speed,
        stroke,
        progress: Number(progress.toFixed(2)),
      }),
    [fromIcon, toIcon, prevId, activeId, queue, springName, springParams, speed, stroke, progress]
  );

  return (
    <div className="space-y-[var(--ds-space-6)]">
      <StudioHeading
        title="动态图标"
        english="MorphIcon Studio"
      />

      <StudioFrame
        frameRef={frameRef}
        isFullscreen={isFullscreen}
        label="动态图标工作台全屏预览"
      >
        <StudioCard
          className={`flex-1 ${isFullscreen ? 'lg:min-h-0' : ''}`}
          overflow={isFullscreen ? 'visible' : 'hidden'}
        >
          <StudioToolbar
            sticky={isFullscreen}
            title="MorphIcon 形变台"
            meta={
              <span
                className="hidden rounded-[var(--ds-radius-pill)] border px-[var(--ds-space-2)] py-[var(--ds-space-1)] font-medium sm:inline-flex"
                style={{
                  fontSize: 'var(--ds-font-xs)',
                  fontFamily: 'var(--ds-font-mono)',
                  color: 'var(--ds-text-muted)',
                }}
              >
                Lucide {OUTLINE_ICONS.length} · Fill {FILL_ICONS.length}
              </span>
            }
            actions={
              <>
                <StudioButton
                  icon={playing && !hidden ? Pause : Play}
                  pressed={playing && !hidden}
                  disabled={hidden}
                  aria-label={playing && !hidden ? '暂停图标序列' : '播放图标序列'}
                  onClick={() => {
                    setScrubbing(false);
                    setPlaying((value) => !value);
                  }}
                >
                  {playing && !hidden ? '暂停' : '播放'}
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

          {panelOpen ? (
            <div
              className="flex shrink-0 flex-wrap items-start gap-x-[var(--ds-space-4)] gap-y-[var(--ds-space-2)] border-b px-[var(--ds-space-4)] py-[var(--ds-space-3)]"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--ds-surface-soft) 55%, var(--ds-surface-card))',
                borderColor: 'var(--ds-border-default)',
              }}
            >
              <StudioSegmented
                label="spring"
                ariaLabel="弹簧参数"
                options={SPRING_OPTIONS}
                value={springName}
                columns={3}
                mono
                onChange={(name) => {
                  setScrubbing(false);
                  setSpringName(name);
                }}
              />
              <StudioSegmented
                label="speed"
                ariaLabel="播放速度"
                options={SPEED_SEGMENTS}
                value={speed}
                columns={4}
                mono
                onChange={setSpeed}
              />
              <StudioSegmented
                label="stroke"
                ariaLabel="描边宽度"
                options={STROKE_SEGMENTS}
                value={stroke}
                columns={4}
                mono
                onChange={setStroke}
              />
            </div>
          ) : null}

          <div
            className={`grid flex-1 grid-cols-1 ${
              panelOpen ? 'lg:grid-cols-[43%_57%]' : ''
            } ${isFullscreen ? 'lg:min-h-0 lg:grid-rows-[minmax(0,1fr)]' : ''}`}
          >
            {/* Left Stage: Interactive Aurora Aura + Giant Icon + Hairline Scrubber + Magnetic Filmstrip */}
            <div
              onPointerMove={(event) => {
                if (reducedMotion) return;
                const rect = event.currentTarget.getBoundingClientRect();
                stageX.set(event.clientX - rect.left);
                stageY.set(event.clientY - rect.top);
              }}
              className={`relative flex min-w-0 flex-col justify-between overflow-x-hidden border-b px-[var(--ds-space-6)] pt-[var(--ds-space-6)] pb-[var(--ds-space-5)] lg:border-r lg:border-b-0 ${
                panelOpen ? 'min-h-[60vh]' : 'min-h-[68vh]'
              } ${
                isFullscreen
                  ? `ds-sidebar-scroll overflow-y-hidden lg:min-h-0 lg:overflow-y-auto ${
                      panelOpen
                        ? 'lg:rounded-bl-[var(--ds-radius-card)]'
                        : 'rounded-b-[var(--ds-radius-card)]'
                    }`
                  : 'overflow-y-hidden'
              }`}
              style={{ borderColor: 'var(--ds-border-default)' }}
            >
              {/* Base Pastel Aurora Bloom */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-75 dark:opacity-20"
                style={{
                  background:
                    'radial-gradient(220px circle at 35% 34%, color-mix(in srgb, var(--ds-chart-area) 30%, transparent), transparent 72%), radial-gradient(220px circle at 66% 38%, color-mix(in srgb, var(--ds-accent-teal) 26%, transparent), transparent 72%), radial-gradient(240px circle at 50% 72%, color-mix(in srgb, var(--ds-accent-coral) 22%, transparent), transparent 76%)',
                }}
              />
              {/* Pointer-Following Luminous Drift */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-70 dark:opacity-25"
                style={{ background: stageAura }}
              />

              {/* Giant Floating Frameless MorphIcon */}
              <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-[var(--ds-space-6)]">
                <motion.button
                  type="button"
                  whileHover={reducedMotion ? undefined : { scale: 1.06, y: -3 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  onClick={() => {
                    const idx = queue.indexOf(activeId);
                    jumpToIcon(queue[(idx + 1) % queue.length]);
                  }}
                  title="点击切换下一个形变"
                  aria-label="切换下一个形变"
                  className={STUDIO_FOCUS_CLASS}
                  style={{ color: 'var(--ds-text-primary)' }}
                >
                  {scrubbing ? (
                    <MorphIcon
                      from={fromIcon.data}
                      to={toIcon.data}
                      progress={progress}
                      size={138}
                      strokeWidth={stroke}
                    />
                  ) : (
                    <MorphIcon
                      icon={toIcon.data}
                      size={138}
                      strokeWidth={stroke}
                      spring={activeSpring}
                    />
                  )}
                </motion.button>

                {/* Monospace Transition Metadata（含 fill 变体时由预加载的 Region 引擎处理形变） */}
                <div
                  className="space-y-[var(--ds-space-1)] text-center"
                  style={{ fontFamily: 'var(--ds-font-mono)', fontSize: 'var(--ds-font-xs)' }}
                >
                  <p className="font-medium" style={{ color: 'var(--ds-text-primary)' }}>
                    {fromIcon.name} → {toIcon.name}
                  </p>
                  <p style={{ color: 'var(--ds-text-muted)' }}>
                    {fromIcon.library} {fromIcon.variant} → {toIcon.library} {toIcon.variant}
                  </p>
                </div>
              </div>

              {/* Hairline Scrubber + Magnetic Dock-Wave Filmstrip */}
              <div className="relative z-10 mt-[var(--ds-space-4)] space-y-[var(--ds-space-4)]">
                {/* Custom Hairline Timeline Scrubber */}
                <div className="flex items-center gap-[var(--ds-space-3)] px-[var(--ds-space-2)]">
                  <div
                    className={`relative flex h-[var(--ds-space-6)] flex-1 items-center rounded-[var(--ds-radius-pill)] focus-within:outline-2 focus-within:outline-solid focus-within:outline-offset-2 focus-within:outline-[var(--ds-border-focus)]`}
                  >
                    <div
                      className="h-[var(--ds-space-1)] w-full overflow-hidden rounded-[var(--ds-radius-pill)]"
                      style={{
                        backgroundColor:
                          'color-mix(in srgb, var(--ds-surface-card) 82%, var(--ds-border-default))',
                      }}
                    >
                      <div
                        className="h-full rounded-[var(--ds-radius-pill)]"
                        style={{
                          width: `${progress * 100}%`,
                          backgroundColor:
                            'color-mix(in srgb, var(--ds-text-primary) 26%, transparent)',
                        }}
                      />
                    </div>
                    <div
                      className="pointer-events-none absolute top-1/2 size-[var(--ds-space-3)] -translate-x-1/2 -translate-y-1/2 rounded-[var(--ds-radius-pill)] shadow-sm"
                      style={{
                        left: `${progress * 100}%`,
                        backgroundColor: 'var(--ds-text-primary)',
                      }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={progress}
                      onChange={(event) => {
                        setPlaying(false);
                        setScrubbing(true);
                        setProgress(Number(event.target.value));
                      }}
                      aria-label="形变时间进度"
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </div>

                  <span
                    className="text-right"
                    style={{
                      width: 'var(--ds-space-10)',
                      color: 'var(--ds-text-muted)',
                      fontFamily: 'var(--ds-font-mono)',
                      fontSize: 'var(--ds-font-xs)',
                    }}
                  >
                    t={progress.toFixed(2)}
                  </span>
                </div>

                {/* 窄屏队列只能看到前几个，提示可以横向滑动 */}
                <p
                  className="px-[var(--ds-space-1)] pb-[var(--ds-space-1)] sm:hidden"
                  style={{
                    fontSize: 'var(--ds-font-xs)',
                    color: 'var(--ds-text-muted)',
                    fontFamily: 'var(--ds-font-mono)',
                  }}
                >
                  横滑查看序列（{queue.length} 项）
                </p>

                {/* Magnetic Cosine-Wave Queue Filmstrip */}
                <div
                  ref={filmstripRef}
                  onPointerMove={(event) => filmstripMouseX.set(event.clientX)}
                  onPointerLeave={() => filmstripMouseX.set(null)}
                  className="ds-sidebar-scroll-capsule flex items-end gap-[var(--ds-space-2)] overflow-x-auto px-[var(--ds-space-1)] pt-[var(--ds-space-6)] pb-[var(--ds-space-2)]"
                >
                  {queue.map((id) => {
                    const item = ICON_MAP[id];
                    if (!item) return null;
                    return (
                      <FilmstripTile
                        key={id}
                        item={item}
                        isCurrent={id === activeId}
                        mouseX={filmstripMouseX}
                        reducedMotion={reducedMotion}
                        canRemove={queue.length > 2}
                        onSelect={(selectedId) => {
                          setPlaying(false);
                          jumpToIcon(selectedId);
                        }}
                        onRemove={handleRemoveFromQueue}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Panel: Full Lucide + Heroicons Fill Browser */}
            {panelOpen ? (
              <div
                className={`flex min-w-0 flex-col p-[var(--ds-space-5)] ${
                  isFullscreen ? 'lg:min-h-0' : ''
                }`}
              >
                <div className="mb-[var(--ds-space-3)] flex shrink-0 flex-wrap items-center gap-[var(--ds-space-2)]">
                  {/* Icon Category Picker */}
                  <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        aria-label="筛选图标分类"
                        className={`inline-flex h-[var(--ds-space-8)] min-w-[var(--ds-space-12)] cursor-pointer items-center justify-between gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-2)] font-medium text-[var(--ds-text-primary)] transition-colors motion-reduce:transition-none aria-expanded:border-[var(--ds-border-hover)] aria-expanded:bg-[var(--ds-surface-hover)] hover:border-[var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)] focus-visible:border-[var(--ds-border-focus)] ${STUDIO_FOCUS_CLASS}`}
                        style={{ fontSize: 'var(--ds-font-xs)' }}
                      >
                        <span className="inline-flex items-center gap-[var(--ds-space-1)]">
                          <IconPreviewSvg data={activeCategory.icon} size={15} strokeWidth={1.85} />
                          <span className="truncate">{activeCategory.label}</span>
                        </span>
                        <span className="inline-flex items-center gap-[var(--ds-space-1)]">
                          <span
                            className="tabular-nums"
                            style={{
                              fontSize: 'var(--ds-font-xs)',
                              color: 'var(--ds-text-muted)',
                              fontFamily: 'var(--ds-font-mono)',
                            }}
                          >
                            {activeCategory.count}
                          </span>
                          <IconPreviewSvg
                            data={LUCIDE_ICONS.ChevronsUpDown}
                            size={13}
                            strokeWidth={1.8}
                          />
                        </span>
                      </button>
                    </PopoverTrigger>
                    <PopoverContent
                      align="start"
                      sideOffset={6}
                      className="z-[var(--ds-z-modal)] overflow-hidden rounded-[var(--ds-radius-inner)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] p-[var(--ds-space-1)]"
                      style={{
                        width: 'var(--ds-layout-sidebar-width)',
                        boxShadow: 'var(--ds-shadow-popover)',
                      }}
                    >
                      <div className="space-y-0">
                        {currentCategories.map((category) => {
                          const selected = category.id === categoryId;
                          return (
                            <button
                              key={category.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setCategoryId(category.id);
                                setVisibleCount(minVisibleCount);
                                setCategoryOpen(false);
                              }}
                              className={`flex w-full cursor-pointer items-center justify-between gap-[var(--ds-space-2)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] ${
                                selected
                                  ? 'bg-[var(--ds-surface-option-active)] font-semibold text-[var(--ds-text-primary)] hover:bg-[color-mix(in_srgb,var(--ds-surface-option-active)_92%,var(--ds-text-primary))] focus-visible:bg-[color-mix(in_srgb,var(--ds-surface-option-active)_92%,var(--ds-text-primary))]'
                                  : 'bg-transparent font-medium text-[var(--ds-text-subtle)] hover:bg-[var(--ds-surface-hover)] hover:text-[var(--ds-text-primary)] focus-visible:bg-[var(--ds-surface-hover)] focus-visible:text-[var(--ds-text-primary)]'
                              }`}
                              style={{ fontSize: 'var(--ds-font-xs)' }}
                            >
                              <span className="inline-flex min-w-0 items-center gap-[var(--ds-space-2)]">
                                <IconPreviewSvg data={category.icon} size={15} strokeWidth={1.8} />
                                <span className="truncate">{category.label}</span>
                              </span>
                              <span className="inline-flex items-center gap-[var(--ds-space-1)]">
                                <span
                                  className="tabular-nums"
                                  style={{
                                    fontSize: 'var(--ds-font-xs)',
                                    color: 'var(--ds-text-muted)',
                                    fontFamily: 'var(--ds-font-mono)',
                                  }}
                                >
                                  {category.count}
                                </span>
                                <span className="inline-flex w-[var(--ds-space-4)] justify-center">
                                  {selected ? (
                                    <IconPreviewSvg
                                      data={LUCIDE_ICONS.Check}
                                      size={13}
                                      strokeWidth={2.1}
                                    />
                                  ) : null}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </PopoverContent>
                  </Popover>

                  {/* Outline | Fill Segmented Toggle */}
                  <div
                    role="group"
                    aria-label="图标库版本"
                    className="inline-flex h-[var(--ds-space-8)] overflow-hidden rounded-[var(--ds-radius-control)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] transition-colors motion-reduce:transition-none hover:border-[var(--ds-border-hover)]"
                  >
                    {[
                      { id: 'outline', label: 'Outline' },
                      { id: 'fill', label: 'Fill' },
                    ].map((option) => {
                      const active = variant === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setVariant(option.id);
                            setCategoryId('all');
                            setVisibleCount(minVisibleCount);
                          }}
                          className={`cursor-pointer px-[var(--ds-space-2)] font-medium transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] ${
                            active
                              ? 'bg-[var(--ds-text-primary)] text-[var(--ds-text-inverse)] hover:opacity-90'
                              : 'bg-transparent text-[var(--ds-text-subtle)] hover:bg-[var(--ds-surface-hover)] hover:text-[var(--ds-text-primary)] focus-visible:bg-[var(--ds-surface-hover)] focus-visible:text-[var(--ds-text-primary)]'
                          }`}
                          style={{ fontSize: 'var(--ds-font-xs)' }}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Search Box */}
                  <div className="flex h-[var(--ds-space-8)] min-w-[calc(var(--ds-space-12)*3)] flex-1 items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-control)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] px-[var(--ds-space-2)] transition-colors motion-reduce:transition-none [&:not(:focus-within):hover]:border-[var(--ds-border-hover)] [&:not(:focus-within):hover]:bg-[var(--ds-surface-soft)] focus-within:border-[var(--ds-border-focus)] focus-within:bg-[var(--ds-surface-card)] focus-within:outline-2 focus-within:outline-solid focus-within:outline-offset-2 focus-within:outline-[var(--ds-border-focus)]">
                    <MorphIcon
                      icon={LUCIDE_ICONS.Search}
                      size={14}
                      strokeWidth={1.8}
                      style={{ color: 'var(--ds-text-muted)' }}
                    />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={search}
                      aria-label="搜索图标"
                      onChange={(event) => {
                        setSearch(event.target.value);
                        setVisibleCount(minVisibleCount);
                      }}
                      placeholder={`Search ${filteredIcons.length} icons...`}
                      className="min-w-0 flex-1 bg-transparent text-[var(--ds-text-primary)] placeholder:text-[var(--ds-text-muted)] outline-none"
                      style={{ fontSize: 'var(--ds-font-xs)' }}
                    />
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="清空搜索"
                      className={`cursor-pointer rounded-[var(--ds-radius-item)] px-[var(--ds-space-1)] text-[var(--ds-text-muted)] transition-colors motion-reduce:transition-none hover:bg-[var(--ds-surface-hover)] hover:text-[var(--ds-text-primary)] focus-visible:bg-[var(--ds-surface-hover)] focus-visible:text-[var(--ds-text-primary)] ${STUDIO_FOCUS_CLASS}`}
                      style={{
                        fontSize: 'var(--ds-font-xs)',
                        fontFamily: 'var(--ds-font-mono)',
                        visibility: search ? 'visible' : 'hidden',
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>

                {/* Airy Borderless Icon Matrix with Magnetic Gliding Pill */}
                <div
                  className={`ds-sidebar-scroll relative z-10 -mr-[var(--ds-space-5)] max-h-[42vh] overflow-y-auto overscroll-contain pr-[var(--ds-space-5)] ${
                    isFullscreen ? 'lg:min-h-0 lg:max-h-none lg:flex-1' : ''
                  }`}
                >
                  {filteredIcons.length === 0 ? (
                    <div className="flex flex-col items-start gap-[var(--ds-space-2)] py-[var(--ds-space-4)]">
                      <p
                        style={{ fontSize: 'var(--ds-font-sm)', color: 'var(--ds-text-subtle)' }}
                      >
                        没有匹配的图标
                      </p>
                      <StudioButton
                        onClick={() => {
                          setSearch('');
                          setCategoryId('all');
                          setVisibleCount(minVisibleCount);
                          searchInputRef.current?.focus();
                        }}
                      >
                        清空搜索
                      </StudioButton>
                    </div>
                  ) : (
                    <IconMatrixGrid
                      visibleIcons={visibleIcons}
                      queue={queue}
                      activeId={activeId}
                      reducedMotion={reducedMotion}
                      onSelect={handleLibraryClick}
                    />
                  )}

                  {visibleIcons.length < filteredIcons.length ? (
                    <div className="mt-[var(--ds-space-2)] flex justify-center pb-[var(--ds-space-1)]">
                      <StudioButton
                        onClick={() =>
                          setVisibleCount(
                            (count) => Math.max(count, minVisibleCount) + LOAD_MORE_STEP
                          )
                        }
                      >
                        加载更多（剩余 {filteredIcons.length - visibleIcons.length} 项）
                      </StudioButton>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </StudioCard>
      </StudioFrame>

      <StudioExport
        code={codeSnippet}
        config={configJson}
        meta={`${fromIcon.name} → ${toIcon.name}`}
        title="代码与配置导出"
      />

      <MorphIconExamples
        heartFill={ICON_MAP['fill:heart'].data}
        playFill={ICON_MAP['fill:play'].data}
        pauseFill={ICON_MAP['fill:pause'].data}
      />
    </div>
  );
}
