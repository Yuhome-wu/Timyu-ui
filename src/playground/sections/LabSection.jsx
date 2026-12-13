import { ArrowRight, Shapes, Wand2 } from 'lucide-react';
import { LAB_ENTRIES } from '../../design-system/fixtures/home.fixtures.js';
import { createDocLinkHandler } from '../docLink.js';

const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)]';

const ENTRY_ICONS = { backgrounds: Wand2, morphicons: Shapes };

/**
 * 实验室入口：只有两个可用工坊的直达链接，不铺空占位卡片。
 *
 * @param {Object} props
 * @param {(section: string, target?: string) => void} [props.onNavigate] 站内跳转
 */
export default function LabSection({ onNavigate }) {
  return (
    <div className="space-y-[var(--ds-space-6)]">
      <header className="space-y-[var(--ds-space-2)]">
        <h1 className="font-bold tracking-tight" style={{ fontSize: 'var(--ds-font-metric)' }}>
          实验室
        </h1>
        <p style={{ fontSize: 'var(--ds-font-body)', color: 'var(--ds-text-subtle)' }}>
          调试背景与图标，预览不同的交互效果。
        </p>
      </header>

      <ul>
        {LAB_ENTRIES.map((entry) => {
          const Icon = ENTRY_ICONS[entry.section];
          return (
            <li key={entry.id} className="border-t" style={{ borderColor: 'var(--ds-border-default)' }}>
              <a
                href={`#${entry.section}`}
                onClick={createDocLinkHandler(onNavigate, entry.section)}
                className={`flex items-center gap-[var(--ds-space-4)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-4)] transition-colors hover:bg-[var(--ds-surface-hover)] ${FOCUS_RING_CLASS}`}
              >
                <span
                  className="grid shrink-0 place-items-center rounded-[var(--ds-radius-inner)]"
                  style={{
                    width: 'var(--ds-space-10)',
                    height: 'var(--ds-space-10)',
                    backgroundColor: 'var(--ds-accent-teal-soft)',
                    color: 'var(--ds-text-subtle)',
                  }}
                >
                  {Icon ? <Icon className="size-[var(--ds-space-5)]" aria-hidden="true" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold" style={{ fontSize: 'var(--ds-font-heading)' }}>
                    {entry.label}
                  </span>
                  <span
                    className="mt-[var(--ds-space-1)] block"
                    style={{
                      fontSize: 'var(--ds-font-body)',
                      lineHeight: 1.6,
                      color: 'var(--ds-text-muted)',
                    }}
                  >
                    {entry.note}
                  </span>
                </span>
                <ArrowRight
                  className="size-[var(--ds-space-4)] shrink-0"
                  style={{ color: 'var(--ds-text-muted)' }}
                  aria-hidden="true"
                />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
