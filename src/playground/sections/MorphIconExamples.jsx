import { useEffect, useRef, useState } from 'react';
import { BellRing, BellOff, Check, Eye, EyeOff, Folder, FolderOpen, Heart, Lock, Search, Send, SkipForward, Unlock, Volume2, VolumeX, X } from 'lucide';
import { MorphIcon } from '../../design-system/primitives/index.js';
import { MORPH_DEMOS } from '../../design-system/fixtures/components.fixtures.js';

const fieldClass = 'flex w-full max-w-xs items-center gap-1 rounded-full border border-[var(--ds-border-default)] bg-[var(--ds-surface-soft)] px-3 focus-within:border-[var(--ds-border-focus)]';
const buttonClass = 'grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-[var(--ds-text-subtle)] transition-colors hover:bg-[var(--ds-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--ds-border-focus)]';

function Example({ title, detail, children }) {
  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-[var(--ds-radius-card)] border border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] p-4">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <h3 className="text-xs font-semibold">{title}</h3>
        {detail && <span aria-live="polite" className="text-[11px] text-[var(--ds-text-muted)]">{detail}</span>}
      </div>
      <div className="flex min-h-9 items-center justify-center">{children}</div>
    </article>
  );
}

function StatusToggle({ label, off, on, activeColor }) {
  const [pressed, setPressed] = useState(false);
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={pressed} onClick={() => setPressed(!pressed)}
      className={buttonClass} style={pressed ? { color: activeColor } : undefined}>
      <MorphIcon icon={pressed ? on : off} size={17} />
    </button>
  );
}

/**
 * @param {{ heartFill: Array, playFill: Array, pauseFill: Array }} props Solid IconNodes from the studio catalog.
 */
export default function MorphIconExamples({ heartFill, playFill, pauseFill }) {
  const [track, setTrack] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [sent, setSent] = useState(false);
  const [search, setSearch] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const searchInput = useRef(null);

  useEffect(() => {
    if (!sent) return;
    const timer = window.setTimeout(() => setSent(false), 1600);
    return () => window.clearTimeout(timer);
  }, [sent]);

  return (
    <section aria-label="交互示例" className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Example title="媒体控制条" detail={`${MORPH_DEMOS.tracks[track]} · ${track + 1}/${MORPH_DEMOS.tracks.length}`}>
        <div className="flex w-full items-center justify-center gap-1 rounded-full bg-[var(--ds-surface-soft)]">
          <button type="button" className={buttonClass} aria-label="静音" aria-pressed={muted} onClick={() => setMuted(!muted)}>
            <MorphIcon icon={muted ? VolumeX : Volume2} size={17} />
          </button>
          <button type="button" className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-[var(--ds-text-primary)] text-[var(--ds-text-inverse)] focus-visible:outline-2 focus-visible:outline-[var(--ds-border-focus)]" aria-label={playing ? '暂停' : '播放'} onClick={() => setPlaying(!playing)}>
            <MorphIcon icon={playing ? pauseFill : playFill} size={17} spring="bouncy" />
          </button>
          <button type="button" className={buttonClass} aria-label="下一首" onClick={() => {
            setTrack((index) => (index + 1) % MORPH_DEMOS.tracks.length);
            setPlaying(true);
          }}>
            <MorphIcon icon={SkipForward} size={17} />
          </button>
        </div>
      </Example>
      <Example title="发送反馈">
        <button type="button" onClick={() => setSent(true)} disabled={sent}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full bg-[var(--ds-text-primary)] px-4 text-xs font-medium text-[var(--ds-text-inverse)] disabled:bg-[var(--ds-status-success-bg)] disabled:text-[var(--ds-status-success-text)]">
          <MorphIcon icon={sent ? Check : Send} size={16} spring="bouncy" />
          <span aria-live="polite">{sent ? '已发送' : '立即发送'}</span>
        </button>
      </Example>
      <Example title="快捷状态">
        <div className="flex flex-wrap justify-center gap-2">
          <StatusToggle label="锁定" off={Unlock} on={Lock} activeColor="var(--ds-text-primary)" />
          <StatusToggle label="收藏" off={Heart} on={heartFill} activeColor="var(--ds-accent-coral)" />
          <StatusToggle label="通知" off={BellOff} on={BellRing} activeColor="var(--ds-text-primary)" />
        </div>
      </Example>
      <Example title="搜索 / 清空">
        <div className={fieldClass}>
          <input ref={searchInput} aria-label="搜索示例" placeholder="输入关键词" value={search} onChange={(event) => setSearch(event.target.value)}
            className="min-w-0 flex-1 bg-transparent py-2 text-xs outline-none" />
          <button type="button" className={buttonClass} aria-label={search ? '清空搜索' : '输入关键词'} onClick={() => {
            setSearch('');
            searchInput.current.focus();
          }}>
            <MorphIcon icon={search ? X : Search} size={17} />
          </button>
        </div>
      </Example>
      <Example title="密码可见性">
        <div className={fieldClass}>
          <input type={revealed ? 'text' : 'password'} aria-label="示例密码" defaultValue={MORPH_DEMOS.password} autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-2 text-xs outline-none" />
          <button type="button" className={buttonClass} aria-label="显示密码" aria-pressed={revealed} onClick={() => setRevealed(!revealed)}>
            <MorphIcon icon={revealed ? EyeOff : Eye} size={17} />
          </button>
        </div>
      </Example>
      <Example title="文件夹展开">
        <div className="w-full max-w-xs">
          <button type="button" aria-expanded={expanded} aria-controls="morph-demo-files" onClick={() => setExpanded(!expanded)}
            className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg bg-[var(--ds-surface-soft)] px-3 py-2 text-xs">
            <MorphIcon icon={expanded ? FolderOpen : Folder} size={18} />{MORPH_DEMOS.folder}
          </button>
          <ul id="morph-demo-files" hidden={!expanded} className="ml-5 mt-2 space-y-1 border-l border-[var(--ds-border-default)] pl-4 text-xs text-[var(--ds-text-subtle)]">
            {MORPH_DEMOS.files.map((file) => <li key={file}>{file}</li>)}
          </ul>
        </div>
      </Example>
    </section>
  );
}
