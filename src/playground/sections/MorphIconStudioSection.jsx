import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutGroup,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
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

// Showcase queue mixing Outline (Lucide) & Fill (Heroicons Solid) for live stroke <-> fill region morphs
const DEFAULT_SET = [
  'outline:Moon',
  'fill:moon',
  'outline:Sun',
  'fill:play',
  'outline:Copy',
  'fill:check-circle',
  'outline:Heart',
  'fill:heart',
].filter((id) => Boolean(ICON_MAP[id]));

const SPRING_CONFIGS = {
  smooth: { stiffness: 180, damping: 24 },
  snappy: { stiffness: 360, damping: 28 },
  bouncy: { stiffness: 320, damping: 16 },
};

const SPEED_OPTIONS = [
  { label: '0.25×', factor: 0.25 },
  { label: '0.5×', factor: 0.5 },
  { label: '1×', factor: 1 },
  { label: '2×', factor: 2 },
];

const STROKE_OPTIONS = [1, 1.5, 2, 2.5];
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
      style={{ transform, transformOrigin: 'center bottom' }}
      className="group/tile relative shrink-0"
    >
      <button
        type="button"
        title={item.name}
        onClick={() => onSelect(item.id)}
        className="relative grid size-10 place-items-center overflow-hidden rounded-[11px] outline-none transition-all duration-150 cursor-pointer"
        style={{
          backgroundColor: isCurrent
            ? 'var(--ds-surface-card)'
            : 'color-mix(in srgb, var(--ds-surface-card) 68%, transparent)',
          color: isCurrent ? 'var(--ds-text-primary)' : 'var(--ds-text-subtle)',
          boxShadow: isCurrent
            ? '0 8px 20px -6px rgba(24, 24, 27, 0.16), 0 2px 6px -2px rgba(120, 185, 180, 0.22)'
            : '0 2px 6px -2px rgba(24, 24, 27, 0.06)',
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
          <IconPreviewSvg
            data={item.data}
            variant={item.variant}
            size={16}
            strokeWidth={1.75}
          />
        </span>
      </button>

      {canRemove ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(item.id);
          }}
          aria-label={`移除 ${item.name}`}
          className="absolute -top-1.5 -right-1.5 z-20 grid size-4 place-items-center rounded-full text-[10px] leading-none opacity-0 shadow-sm transition-opacity duration-150 group-hover/tile:opacity-100 cursor-pointer"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            color: 'var(--ds-text-muted)',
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
        className="grid grid-cols-6 gap-1.5 py-1.5 sm:grid-cols-8 xl:grid-cols-10"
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
              onPointerEnter={() => setHoveredId(item.id)}
              onMouseEnter={() => setHoveredId(item.id)}
              onClick={() => onSelect(item.id)}
              className="group/icon relative grid aspect-square place-items-center rounded-[11px] outline-none transition-transform duration-150 ease-out hover:-translate-y-0.5 active:scale-95 cursor-pointer"
              style={{
                color:
                  isCurrent || isHovered
                    ? 'var(--ds-text-primary)'
                    : inQueue
                      ? 'var(--ds-text-primary)'
                      : 'var(--ds-text-subtle)',
              }}
            >
              {/* Queued Soft Neutral Tint (non-active) */}
              {inQueue && !isCurrent ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[11px]"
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
                  className="pointer-events-none absolute inset-0 rounded-[11px]"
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
                  className="pointer-events-none absolute inset-0 rounded-[11px]"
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
                  size={18}
                  strokeWidth={isCurrent ? 1.9 : 1.65}
                />
              </span>
                      {inQueue && !isCurrent ? (
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 right-1.5 z-10 size-1.5 rounded-full"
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

export default function MorphIconStudioSection() {
  const reducedMotion = useReducedMotion() === true;
  const [springName, setSpringName] = useState('smooth');
  const [speed, setSpeed] = useState(1);
  const [stroke, setStroke] = useState(2);
  const [variant, setVariant] = useState('outline'); // 'outline' | 'fill'
  const [categoryId, setCategoryId] = useState('all');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(140);

  const [queue, setQueue] = useState(DEFAULT_SET);
  const [prevId, setPrevId] = useState('outline:Moon');
  const [activeId, setActiveId] = useState('fill:moon');
  const [playing, setPlaying] = useState(true);

  // Preload morphicons Region engine so the first Outline <-> Fill morph is instant
  useEffect(() => {
    preloadRegion().catch(() => {});
  }, []);
  const [scrubbing, setScrubbing] = useState(false);
  const [progress, setProgress] = useState(1);
  const [copied, setCopied] = useState(false);

  // Real-world micro-interaction states
  const [mediaPlay, setMediaPlay] = useState(false);
  const [mediaMute, setMediaMute] = useState(false);
  const [sent, setSent] = useState(false);
  const [locked, setLocked] = useState(false);
  const [fav, setFav] = useState(false);
  const [searchDemo, setSearchDemo] = useState('');

  // Pointer-tracking aurora on left stage + magnetic wave on filmstrip
  const stageX = useMotionValue(190);
  const stageY = useMotionValue(170);
  const smoothStageX = useSpring(stageX, { stiffness: 120, damping: 24 });
  const smoothStageY = useSpring(stageY, { stiffness: 120, damping: 24 });
  const stageAura = useMotionTemplate`radial-gradient(240px circle at ${smoothStageX}px ${smoothStageY}px, rgba(185, 223, 255, 0.55), rgba(172, 255, 241, 0.34) 45%, rgba(255, 208, 208, 0.24) 72%, transparent 88%)`;

  const filmstripMouseX = useMotionValue(null);

  const currentCategories = variant === 'fill' ? FILL_CATEGORIES : OUTLINE_CATEGORIES;
  const activePool = variant === 'fill' ? FILL_ICONS : OUTLINE_ICONS;
  const activeCategory =
    currentCategories.find((c) => c.id === categoryId) ?? currentCategories[0];

  const filteredIcons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activePool.filter((it) => {
      if (categoryId !== 'all' && it.category !== categoryId) return false;
      if (!q) return true;
      return it.name.includes(q) || it.exportName.toLowerCase().includes(q);
    });
  }, [activePool, categoryId, search]);

  const visibleIcons = useMemo(
    () => filteredIcons.slice(0, visibleCount),
    [filteredIcons, visibleCount]
  );

  const activeSpring = useMemo(() => {
    const base = SPRING_CONFIGS[springName] ?? SPRING_CONFIGS.smooth;
    if (speed === 1) return springName;
    return {
      stiffness: Math.round(base.stiffness * speed * speed),
      damping: Math.round(base.damping * speed),
    };
  }, [springName, speed]);

  const fromIcon = ICON_MAP[prevId] ?? OUTLINE_ICONS[0];
  const toIcon = ICON_MAP[activeId] ?? FILL_ICONS[0] ?? OUTLINE_ICONS[1];
  const isRegionMorph = fromIcon.variant === 'fill' || toIcon.variant === 'fill';

  const jumpToIcon = (id) => {
    if (id === activeId || !ICON_MAP[id]) return;
    setScrubbing(false);
    setPrevId(activeId);
    setActiveId(id);
    setProgress(1);
  };

  const handleLibraryClick = (id) => {
    setPlaying(false);
    setQueue((curr) => (curr.includes(id) ? curr : [...curr, id]));
    jumpToIcon(id);
  };

  const handleRemoveFromQueue = (id) => {
    setQueue((curr) => {
      if (curr.length <= 2) return curr;
      const next = curr.filter((x) => x !== id);
      if (id === activeId) setActiveId(next[0]);
      return next;
    });
  };

  useEffect(() => {
    if (!playing || scrubbing || queue.length < 2) return undefined;
    const intervalMs = Math.max(650, Math.round(1450 / speed));
    const timer = window.setInterval(() => {
      setActiveId((curr) => {
        const idx = queue.indexOf(curr);
        const next = queue[(idx + 1) % queue.length];
        setPrevId(curr);
        return next;
      });
      setProgress(1);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, scrubbing, queue, speed]);

  const codeSnippet = useMemo(() => {
    const lucideImports = [fromIcon, toIcon]
      .filter((ic) => ic.variant === 'outline')
      .map((ic) => ic.exportName)
      .filter((v, i, arr) => arr.indexOf(v) === i);
    const hasFill = fromIcon.variant === 'fill' || toIcon.variant === 'fill';
    const importLines = [
      `import { MorphIcon } from '@/design-system/primitives';`,
      lucideImports.length ? `import { ${lucideImports.join(', ')} } from 'lucide';` : null,
      hasFill
        ? `// Fill 实心图标传入带 fill: 'currentColor' 的 IconNode，自动启用 Region 区域形变`
        : null,
    ]
      .filter(Boolean)
      .join('\n');

    const fromRef = fromIcon.variant === 'fill' ? `${fromIcon.name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())}Fill` : fromIcon.exportName;
    const toRef = toIcon.variant === 'fill' ? `${toIcon.name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())}Fill` : toIcon.exportName;

    if (scrubbing) {
      return `${importLines}

<MorphIcon
  from={${fromRef}}
  to={${toRef}}
  progress={${progress.toFixed(2)}}
  size={24}
  strokeWidth={${stroke}}
/>`;
    }
    return `${importLines}

<MorphIcon
  icon={active ? ${toRef} : ${fromRef}}
  size={24}
  strokeWidth={${stroke}}
  spring="${springName}"
/>`;
  }, [fromIcon, toIcon, scrubbing, progress, stroke, springName]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeSnippet);
      setCopied(true);
      dsFeedbackToast.success('代码已复制');
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      dsFeedbackToast.info('当前环境不支持剪贴板写入');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight">11. MorphIcon Studio</h1>
        <span
          className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
            color: 'var(--ds-text-muted)',
            fontFamily: 'var(--ds-font-mono)',
          }}
        >
          Lucide {OUTLINE_ICONS.length} · Heroicons Fill {FILL_ICONS.length}
        </span>
      </div>

      {/* 1. Flagship Unified Workbench Shell */}
      <section
        className="overflow-hidden rounded-[20px] border shadow-[0_18px_48px_-24px_rgba(24,24,27,0.14),0_2px_8px_-2px_rgba(24,24,27,0.04)] dark:shadow-[0_24px_56px_-20px_rgba(0,0,0,0.65)]"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        {/* Top Unified Parameter Strip */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-3"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--ds-surface-soft) 55%, var(--ds-surface-card))',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <div className="flex flex-wrap items-center gap-5">
            {/* Spring */}
            <div className="flex items-center gap-2">
              <span
                className="text-[11px]"
                style={{ color: 'var(--ds-text-muted)', fontFamily: 'var(--ds-font-mono)' }}
              >
                spring
              </span>
              <div
                className="inline-flex overflow-hidden rounded-[8px] border"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-card)',
                }}
              >
                {['smooth', 'snappy', 'bouncy'].map((name) => {
                  const on = springName === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        setScrubbing(false);
                        setSpringName(name);
                      }}
                      className="px-2.5 py-1 text-[11.5px] font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: on ? 'var(--ds-text-primary)' : 'transparent',
                        color: on ? 'var(--ds-text-inverse)' : 'var(--ds-text-subtle)',
                      }}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Speed */}
            <div className="flex items-center gap-2">
              <span
                className="text-[11px]"
                style={{ color: 'var(--ds-text-muted)', fontFamily: 'var(--ds-font-mono)' }}
              >
                speed
              </span>
              <div
                className="inline-flex overflow-hidden rounded-[8px] border"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-card)',
                }}
              >
                {SPEED_OPTIONS.map((opt) => {
                  const on = speed === opt.factor;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSpeed(opt.factor)}
                      className="px-2.5 py-1 text-[11.5px] font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: on ? 'var(--ds-text-primary)' : 'transparent',
                        color: on ? 'var(--ds-text-inverse)' : 'var(--ds-text-subtle)',
                        fontFamily: 'var(--ds-font-mono)',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stroke */}
            <div className="flex items-center gap-2">
              <span
                className="text-[11px]"
                style={{ color: 'var(--ds-text-muted)', fontFamily: 'var(--ds-font-mono)' }}
              >
                stroke
              </span>
              <div
                className="inline-flex overflow-hidden rounded-[8px] border"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-card)',
                }}
              >
                {STROKE_OPTIONS.map((val) => {
                  const on = stroke === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStroke(val)}
                      className="px-2.5 py-1 text-[11.5px] font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: on ? 'var(--ds-text-primary)' : 'transparent',
                        color: on ? 'var(--ds-text-inverse)' : 'var(--ds-text-subtle)',
                        fontFamily: 'var(--ds-font-mono)',
                      }}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setQueue(DEFAULT_SET);
              setPrevId('outline:Moon');
              setActiveId('fill:moon');
              setScrubbing(false);
              setProgress(1);
              setPlaying(true);
            }}
            className="text-[11px] font-medium transition-colors hover:text-[var(--ds-text-primary)] cursor-pointer"
            style={{ color: 'var(--ds-text-muted)' }}
          >
            重置序列
          </button>
        </div>

        {/* Split Body: Left Aurora Stage + Right Full Icon Browser */}
        <div className="grid grid-cols-1 lg:grid-cols-[43%_57%]">
          {/* Left Stage: Interactive Aurora Aura + Giant Icon + Hairline Scrubber + Magnetic Filmstrip */}
          <div
            onPointerMove={(e) => {
              if (reducedMotion) return;
              const rect = e.currentTarget.getBoundingClientRect();
              stageX.set(e.clientX - rect.left);
              stageY.set(e.clientY - rect.top);
            }}
            className="relative flex min-h-[488px] flex-col justify-between overflow-hidden border-b px-6 pt-10 pb-5 lg:border-r lg:border-b-0"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            {/* Base Pastel Aurora Bloom */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-75 dark:opacity-20"
              style={{
                background:
                  'radial-gradient(220px circle at 35% 34%, rgba(185, 223, 255, 0.65), transparent 72%), radial-gradient(220px circle at 66% 38%, rgba(172, 255, 241, 0.55), transparent 72%), radial-gradient(240px circle at 50% 72%, rgba(255, 208, 208, 0.55), transparent 76%)',
              }}
            />
            {/* Pointer-Following Luminous Drift */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-70 dark:opacity-25"
              style={{ background: stageAura }}
            />

            {/* Giant Floating Frameless MorphIcon */}
            <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-7">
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
                className="cursor-pointer"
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

              {/* Monospace Transition Metadata */}
              <div
                className="space-y-1 text-center text-xs"
                style={{ fontFamily: 'var(--ds-font-mono)' }}
              >
                <p className="font-medium" style={{ color: 'var(--ds-text-primary)' }}>
                  {fromIcon.name} → {toIcon.name}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                  {fromIcon.library} {fromIcon.variant} → {toIcon.library} {toIcon.variant}
                </p>
                {isRegionMorph ? (
                  <p className="text-[10.5px]" style={{ color: 'var(--ds-text-muted)' }}>
                    filled surface · region morph
                  </p>
                ) : null}
              </div>
            </div>

            {/* Hairline Scrubber + Magnetic Dock-Wave Filmstrip */}
            <div className="relative z-10 mt-4 space-y-5">
              {/* Custom Hairline Timeline Scrubber */}
              <div className="flex items-center gap-3.5 px-2">
                <motion.button
                  type="button"
                  whileHover={reducedMotion ? undefined : { scale: 1.08 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                  onClick={() => {
                    setScrubbing(false);
                    setPlaying((v) => !v);
                  }}
                  aria-label={playing ? '暂停循环' : '开始循环'}
                  className="grid size-8 shrink-0 place-items-center rounded-full border shadow-sm cursor-pointer"
                  style={{
                    backgroundColor: 'var(--ds-surface-card)',
                    borderColor: 'var(--ds-border-default)',
                    color: 'var(--ds-text-primary)',
                  }}
                >
                  <MorphIcon
                    icon={playing && !scrubbing ? LUCIDE_ICONS.Pause : LUCIDE_ICONS.Play}
                    size={12}
                    strokeWidth={2}
                  />
                </motion.button>

                {/* Sleek Custom 3px Rail + 11px Handle */}
                <div className="relative flex h-6 flex-1 items-center">
                  <div
                    className="h-[3px] w-full overflow-hidden rounded-full"
                    style={{
                      backgroundColor:
                        'color-mix(in srgb, var(--ds-surface-card) 82%, var(--ds-border-default))',
                    }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${progress * 100}%`,
                        backgroundColor: 'color-mix(in srgb, var(--ds-text-primary) 26%, transparent)',
                      }}
                    />
                  </div>
                  <div
                    className="pointer-events-none absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-sm"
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
                    onChange={(e) => {
                      setPlaying(false);
                      setScrubbing(true);
                      setProgress(Number(e.target.value));
                    }}
                    aria-label="形变时间进度"
                    className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                  />
                </div>

                <span
                  className="w-12 text-right text-[11px]"
                  style={{ color: 'var(--ds-text-muted)', fontFamily: 'var(--ds-font-mono)' }}
                >
                  t={progress.toFixed(2)}
                </span>
              </div>

              {/* Magnetic Cosine-Wave Queue Filmstrip */}
              <div
                onPointerMove={(e) => filmstripMouseX.set(e.clientX)}
                onPointerLeave={() => filmstripMouseX.set(null)}
                className="ds-sidebar-scroll-capsule flex items-end gap-2.5 overflow-x-auto px-1 pt-6 pb-2"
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

          {/* Right Panel: Full 2,500+ Lucide Icon Browser */}
          <div className="flex flex-col justify-between p-5">
            {/* Top Filter + Search Row */}
            <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
              {/* Icon Category Picker (Mutually Exclusive Categories summing to 100% of Lucide) */}
              <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="筛选图标分类"
                    className="inline-flex h-9 min-w-[164px] items-center justify-between gap-2.5 rounded-[9px] border px-3 text-xs font-medium transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
                    style={{
                      backgroundColor: 'var(--ds-surface-card)',
                      borderColor: 'var(--ds-border-default)',
                      color: 'var(--ds-text-primary)',
                    }}
                  >
                    <span className="inline-flex items-center gap-2">
                      <IconPreviewSvg data={activeCategory.icon} size={15} strokeWidth={1.85} />
                      <span>{activeCategory.label}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="text-[11px] font-normal tabular-nums"
                        style={{ color: 'var(--ds-text-muted)', fontFamily: 'var(--ds-font-mono)' }}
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
                  className="w-[224px] overflow-hidden rounded-[14px] border p-1.5 shadow-[0_18px_40px_-14px_rgba(24,24,27,0.18)]"
                  style={{
                    backgroundColor: 'var(--ds-surface-card)',
                    borderColor: 'var(--ds-border-default)',
                  }}
                >
                  <div className="space-y-0.5">
                    {currentCategories.map((cat) => {
                      const selected = cat.id === categoryId;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setCategoryId(cat.id);
                            setVisibleCount(140);
                            setCategoryOpen(false);
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-[9px] px-2.5 py-2 text-xs transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
                          style={{
                            backgroundColor: selected ? 'var(--ds-surface-pill)' : 'transparent',
                            color: selected ? 'var(--ds-text-primary)' : 'var(--ds-text-subtle)',
                            fontWeight: selected ? 600 : 500,
                          }}
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <IconPreviewSvg data={cat.icon} size={15} strokeWidth={1.8} />
                            <span>{cat.label}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="text-[11px] font-normal tabular-nums"
                              style={{
                                color: 'var(--ds-text-muted)',
                                fontFamily: 'var(--ds-font-mono)',
                              }}
                            >
                              {cat.count}
                            </span>
                            <span className="inline-flex w-3.5 justify-center">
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

              {/* Outline | Fill Segmented Toggle (matches morphicons.com) */}
              <div
                className="inline-flex h-9 overflow-hidden rounded-[9px] border"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  backgroundColor: 'var(--ds-surface-card)',
                }}
              >
                {[
                  { id: 'outline', label: 'Outline' },
                  { id: 'fill', label: 'Fill' },
                ].map((opt) => {
                  const on = variant === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setVariant(opt.id);
                        setCategoryId('all');
                        setVisibleCount(140);
                      }}
                      className="px-3 text-xs font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: on ? 'var(--ds-text-primary)' : 'transparent',
                        color: on ? 'var(--ds-text-inverse)' : 'var(--ds-text-subtle)',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Search Box */}
              <div
                className="flex h-9 min-w-[180px] flex-1 items-center gap-2 rounded-[9px] border px-3 transition-colors focus-within:border-[var(--ds-text-primary)]"
                style={{
                  backgroundColor: 'var(--ds-surface-card)',
                  borderColor: 'var(--ds-border-default)',
                }}
              >
                <MorphIcon
                  icon={search ? LUCIDE_ICONS.X : LUCIDE_ICONS.Search}
                  size={14}
                  strokeWidth={1.8}
                  className={search ? 'cursor-pointer' : ''}
                  onClick={search ? () => setSearch('') : undefined}
                  style={{ color: 'var(--ds-text-muted)' }}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleCount(140);
                  }}
                  placeholder={`Search ${filteredIcons.length} icons...`}
                  className="min-w-0 flex-1 bg-transparent text-xs outline-none"
                  style={{ color: 'var(--ds-text-primary)' }}
                />
                <span
                  className="text-[11px]"
                  style={{ color: 'var(--ds-text-muted)', fontFamily: 'var(--ds-font-mono)' }}
                >
                  {filteredIcons.length}
                </span>
              </div>
            </div>

            {/* Airy Borderless Icon Matrix with FloatingSidebar-style Magnetic Gliding Gradient Pill */}
            <div className="ds-sidebar-scroll relative z-10 max-h-[374px] overflow-y-auto pr-1.5">
              <IconMatrixGrid
                visibleIcons={visibleIcons}
                queue={queue}
                activeId={activeId}
                reducedMotion={reducedMotion}
                onSelect={handleLibraryClick}
              />

              {visibleCount < filteredIcons.length ? (
                <div className="mt-2 flex justify-center pb-1">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((n) => n + 180)}
                    className="rounded-full border px-4 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
                    style={{
                      borderColor: 'var(--ds-border-default)',
                      color: 'var(--ds-text-subtle)',
                    }}
                  >
                    加载更多（剩余 {filteredIcons.length - visibleCount} 项）
                  </button>
                </div>
              ) : null}
            </div>

            {/* AI-NOTE: 点击任意图标加入左侧序列并实时形变，悬停底部序列体验磁吸波浪 */}
          </div>
        </div>
      </section>

      {/* 2. Sleek Dedicated Code Bar (matches morphicons.com bottom dark panel) */}
      <section className="overflow-hidden rounded-[16px] border border-zinc-800 bg-[#141417] text-zinc-200 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-white">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-[11px]">
              React · MorphIcon
            </span>
            <span
              className="text-[11px] text-zinc-400"
              style={{ fontFamily: 'var(--ds-font-mono)' }}
            >
              {fromIcon.name} ({fromIcon.variant}) → {toIcon.name} ({toIcon.variant})
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-100 transition-colors hover:bg-white/15 cursor-pointer"
          >
            <MorphIcon
              icon={copied ? LUCIDE_ICONS.Check : LUCIDE_ICONS.Copy}
              size={12}
              strokeWidth={2}
            />
            <span>{copied ? '已复制' : 'jsx'}</span>
          </button>
        </div>
        <pre
          className="overflow-x-auto px-5 py-4 text-xs leading-relaxed text-zinc-200"
          style={{ fontFamily: 'var(--ds-font-mono)' }}
        >
          <code>{codeSnippet}</code>
        </pre>
      </section>

      {/* 3. Real-World Micro-Interaction Strip (with hover lift) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className="flex flex-col justify-between gap-4 rounded-[var(--ds-radius-card)] border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(24,24,27,0.14)]"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <span className="text-xs font-semibold">媒体控制条</span>
          <div
            className="flex items-center justify-center gap-2 rounded-full border p-1.5"
            style={{
              backgroundColor: 'var(--ds-surface-soft)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            <button
              type="button"
              onClick={() => setMediaMute((v) => !v)}
              aria-label="静音切换"
              className="grid size-9 place-items-center rounded-full transition-transform hover:scale-110 hover:bg-[var(--ds-surface-hover)] cursor-pointer"
              style={{ color: 'var(--ds-text-subtle)' }}
            >
              <MorphIcon
                icon={mediaMute ? LUCIDE_ICONS.VolumeX : LUCIDE_ICONS.Volume2}
                size={17}
                spring="snappy"
              />
            </button>
            <button
              type="button"
              onClick={() => setMediaPlay((v) => !v)}
              aria-label="播放暂停"
              className="grid size-10 place-items-center rounded-full transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              style={{
                backgroundColor: 'var(--ds-text-primary)',
                color: 'var(--ds-text-inverse)',
              }}
            >
              <MorphIcon
                icon={mediaPlay ? LUCIDE_ICONS.Pause : LUCIDE_ICONS.Play}
                size={18}
                spring="bouncy"
              />
            </button>
            <button
              type="button"
              onClick={() => setMediaPlay(true)}
              aria-label="下一首"
              className="grid size-9 place-items-center rounded-full transition-transform hover:scale-110 hover:bg-[var(--ds-surface-hover)] cursor-pointer"
              style={{ color: 'var(--ds-text-subtle)' }}
            >
              <IconPreviewSvg data={LUCIDE_ICONS.SkipForward} size={16} />
            </button>
          </div>
        </div>

        <div
          className="flex flex-col justify-between gap-4 rounded-[var(--ds-radius-card)] border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(24,24,27,0.14)]"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <span className="text-xs font-semibold">发送反馈</span>
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => {
                if (sent) return;
                setSent(true);
                window.setTimeout(() => setSent(false), 1600);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold transition-all duration-200 hover:scale-[1.03] active:scale-95 cursor-pointer"
              style={{
                backgroundColor: sent ? '#10b981' : 'var(--ds-text-primary)',
                color: sent ? '#ffffff' : 'var(--ds-text-inverse)',
              }}
            >
              <MorphIcon
                icon={sent ? LUCIDE_ICONS.Check : LUCIDE_ICONS.Send}
                size={15}
                strokeWidth={2}
                spring="bouncy"
              />
              <span>{sent ? '已发送' : '立即发送'}</span>
            </button>
          </div>
        </div>

        <div
          className="flex flex-col justify-between gap-4 rounded-[var(--ds-radius-card)] border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(24,24,27,0.14)]"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <span className="text-xs font-semibold">快捷状态</span>
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setLocked((v) => !v)}
              aria-label="锁定"
              className="grid size-10 place-items-center rounded-full transition-all hover:-translate-y-0.5 hover:scale-108 cursor-pointer"
              style={{
                backgroundColor: locked ? 'var(--ds-text-primary)' : 'var(--ds-surface-pill)',
                color: locked ? 'var(--ds-text-inverse)' : 'var(--ds-text-subtle)',
              }}
            >
              <MorphIcon
                icon={locked ? LUCIDE_ICONS.Lock : LUCIDE_ICONS.Unlock}
                size={17}
                spring="snappy"
              />
            </button>
            <button
              type="button"
              onClick={() => setFav((v) => !v)}
              aria-label="收藏"
              className="grid size-10 place-items-center rounded-full transition-all hover:-translate-y-0.5 hover:scale-108 cursor-pointer"
              style={{
                backgroundColor: fav ? '#fce7f3' : 'var(--ds-surface-pill)',
                color: fav ? '#db2777' : 'var(--ds-text-subtle)',
              }}
            >
              <MorphIcon
                icon={fav ? LUCIDE_ICONS.Star : LUCIDE_ICONS.Heart}
                size={17}
                spring="bouncy"
              />
            </button>
          </div>
        </div>

        <div
          className="flex flex-col justify-between gap-4 rounded-[var(--ds-radius-card)] border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(24,24,27,0.14)]"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <span className="text-xs font-semibold">搜索 / 清空</span>
          <div
            className="flex h-10 items-center gap-2 rounded-full border px-3 transition-colors focus-within:border-[var(--ds-text-primary)]"
            style={{
              backgroundColor: 'var(--ds-surface-soft)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            <input
              type="text"
              value={searchDemo}
              onChange={(e) => setSearchDemo(e.target.value)}
              placeholder="输入任意文字..."
              className="min-w-0 flex-1 bg-transparent text-xs outline-none"
              style={{ color: 'var(--ds-text-primary)' }}
            />
            <button
              type="button"
              onClick={() => setSearchDemo((v) => (v ? '' : 'MorphIcon'))}
              aria-label={searchDemo ? '清空' : '搜索'}
              className="grid size-6 shrink-0 place-items-center rounded-full transition-transform hover:scale-110 hover:bg-[var(--ds-surface-hover)] cursor-pointer"
              style={{ color: 'var(--ds-text-subtle)' }}
            >
              <MorphIcon
                icon={searchDemo ? LUCIDE_ICONS.X : LUCIDE_ICONS.Search}
                size={14}
                strokeWidth={2}
                spring="snappy"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
