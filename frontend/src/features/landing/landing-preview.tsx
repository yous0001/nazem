import { Check, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TaskIcon } from '../../components/shared';
import { Badge } from '../../components/ui';
import { cn } from '../../lib/cn';

interface PreviewBlock {
  id: string;
  time: string;
  duration: string;
  titleKey: string;
  color: string;
  icon: string;
  defaultDone?: boolean;
}

const PREVIEW_BLOCKS: PreviewBlock[] = [
  {
    id: 'workout',
    time: '07:30',
    duration: '45m',
    titleKey: 'landing.previewTask1',
    color: '#22c55e',
    icon: 'dumbbell',
    defaultDone: true,
  },
  {
    id: 'deep-work',
    time: '09:00',
    duration: '1h 30m',
    titleKey: 'landing.previewTask2',
    color: '#0284c7',
    icon: 'code',
  },
  {
    id: 'design',
    time: '11:00',
    duration: '45m',
    titleKey: 'landing.previewTask3',
    color: '#ec4899',
    icon: 'palette',
  },
  {
    id: 'reading',
    time: '13:00',
    duration: '30m',
    titleKey: 'landing.previewTask4',
    color: '#06b6d4',
    icon: 'book-open',
  },
];

export function LandingTimelinePreview() {
  const { t } = useTranslation();
  const [doneIds, setDoneIds] = useState<string[]>(['workout']);

  const toggle = (id: string): void => {
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const progressPct = Math.round((doneIds.length / PREVIEW_BLOCKS.length) * 100);

  return (
    <div className="relative mx-auto w-full max-w-xl">
      {/* Subtle ambient glow behind preview */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[var(--accent)]/20 via-transparent to-[var(--accent-2)]/20 blur-2xl"
      />

      <div className="surface-glass relative rounded-3xl border border-[var(--border-strong)] p-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]">
        {/* Top bar */}
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[var(--text)]">
              {t('landing.previewHeader')}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Badge variant="accent" className="tabular-nums">
              {doneIds.length}/{PREVIEW_BLOCKS.length} · {progressPct}%
            </Badge>
            <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-[var(--border)] sm:block">
              <div
                className="btn-accent-gradient h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Central glowing timeline spine */}
        <div className="relative space-y-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 start-[62px] top-3 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[var(--accent)]/70 via-[var(--border-strong)] to-[var(--accent-2)]/60 rtl:translate-x-1/2"
          />

          {PREVIEW_BLOCKS.map((block) => {
            const done = doneIds.includes(block.id);
            return (
              <div key={block.id} className="relative flex items-center gap-3">
                <span className="w-11 shrink-0 text-end text-xs font-semibold text-[var(--muted)] tabular-nums">
                  {block.time}
                </span>

                <button
                  type="button"
                  onClick={() => toggle(block.id)}
                  aria-label={t(block.titleKey)}
                  aria-pressed={done}
                  style={{
                    backgroundColor: done ? block.color : 'var(--surface)',
                    borderColor: block.color,
                    color: done ? '#ffffff' : block.color,
                    boxShadow: done ? `0 0 14px ${block.color}66` : '0 0 0 3px var(--surface)',
                  }}
                  className="relative z-10 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <TaskIcon name={block.icon} className="h-3.5 w-3.5" />
                  )}
                </button>

                <div
                  style={{
                    background: `linear-gradient(125deg, ${block.color}22 0%, var(--surface) 75%)`,
                    borderInlineStartColor: block.color,
                  }}
                  onClick={() => toggle(block.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggle(block.id);
                    }
                  }}
                  className={cn(
                    'flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-2xl border border-s-[3px] border-[var(--border)] px-3.5 py-2.5 transition-all hover:border-[var(--border-strong)]',
                    done && 'opacity-70',
                  )}
                >
                  <span
                    className={cn(
                      'truncate text-sm font-medium text-[var(--text)]',
                      done && 'text-[var(--muted)] line-through',
                    )}
                  >
                    {t(block.titleKey)}
                  </span>
                  <span
                    style={{ backgroundColor: `${block.color}26`, color: block.color }}
                    className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
                  >
                    {block.duration}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-center text-[11px] text-[var(--muted)]">
          {t('landing.previewHint')}
        </p>
      </div>
    </div>
  );
}
