import { Clock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';

export interface TimePickerProps {
  id?: string;
  value: string;
  onChange: (hhmm: string) => void;
  minuteStep?: 5 | 10 | 15 | 30;
  ariaLabel?: string;
  className?: string;
  size?: 'sm' | 'md';
  use24h?: boolean;
}

const HOURS_12 = Array.from({ length: 12 }, (_, i) => i + 1);
const HOURS_24 = Array.from({ length: 24 }, (_, i) => i);

function parseTime(value: string): { hour24: number; minute: string } {
  const [h = '09', m = '00'] = value.split(':');
  const hNum = Math.max(0, Math.min(23, Number(h) || 0));
  const mNum = Math.max(0, Math.min(59, Number(m) || 0));
  return {
    hour24: hNum,
    minute: String(mNum).padStart(2, '0'),
  };
}

function to24Hour(hour12: number, period: 'AM' | 'PM'): number {
  const normalized = hour12 % 12;
  return period === 'PM' ? normalized + 12 : normalized;
}

function toHHMM(hour24: number, minute: string): string {
  return `${String(hour24).padStart(2, '0')}:${minute}`;
}

export function TimePicker({
  id,
  value,
  onChange,
  minuteStep = 15,
  ariaLabel,
  className,
  size = 'md',
  use24h = false,
}: TimePickerProps) {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { hour24, minute } = parseTime(value);
  const period: 'AM' | 'PM' = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const displayHour = use24h ? String(hour24).padStart(2, '0') : String(hour12).padStart(2, '0');
  const amLabel = isArabic ? 'ص' : 'AM';
  const pmLabel = isArabic ? 'م' : 'PM';
  const periodLabel = period === 'AM' ? amLabel : pmLabel;

  const minutes = Array.from({ length: Math.floor(60 / minuteStep) }, (_, i) =>
    String(i * minuteStep).padStart(2, '0'),
  );

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent): void => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn('relative inline-block w-full', className)}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-[var(--surface)] px-3 font-medium text-[var(--text)] tabular-nums transition-all',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
          size === 'sm' ? 'h-8 text-xs' : 'h-10 text-sm sm:h-9',
          open
            ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/25'
            : 'border-[var(--border)] hover:border-[var(--border-strong)]',
        )}
      >
        <span className="flex items-center gap-1.5">
          <span>
            {displayHour}:{minute}
          </span>
          {!use24h && (
            <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
              {periodLabel}
            </span>
          )}
        </span>
        <Clock
          className={cn(
            'shrink-0 transition-colors',
            size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4',
            open ? 'text-[var(--accent)]' : 'text-[var(--muted)]',
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={ariaLabel ?? 'Select time'}
          className="absolute start-0 top-full z-50 mt-1.5 w-56 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-2.5 shadow-[0_18px_48px_rgba(0,0,0,0.52)] ring-1 ring-white/5"
        >
          {/* AM / PM toggle header for 12h mode */}
          {!use24h && (
            <div className="mb-2 grid grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
              {(['AM', 'PM'] as const).map((p) => {
                const active = period === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange(toHHMM(to24Hour(hour12, p), minute))}
                    className={cn(
                      'cursor-pointer rounded-lg py-1.5 text-xs font-bold transition-all',
                      active
                        ? 'btn-accent-gradient text-white shadow-sm'
                        : 'text-[var(--muted)] hover:text-[var(--text)]',
                    )}
                  >
                    {p === 'AM' ? amLabel : pmLabel}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mb-1.5 grid grid-cols-2 gap-1 border-b border-[var(--border)] pb-1 text-center text-[10px] font-semibold tracking-wider text-[var(--muted)] uppercase">
            <span>{isArabic ? 'ساعة' : 'HH'}</span>
            <span>{isArabic ? 'دقيقة' : 'MM'}</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <div className="max-h-48 space-y-0.5 overflow-y-auto pe-0.5">
              {(use24h ? HOURS_24 : HOURS_12).map((h) => {
                const label = String(h).padStart(2, '0');
                const active = use24h ? h === hour24 : h === hour12;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => {
                      const nextH24 = use24h ? h : to24Hour(h, period);
                      onChange(toHHMM(nextH24, minute));
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-center rounded-lg py-2 text-xs font-semibold tabular-nums transition-colors sm:py-1.5',
                      active
                        ? 'btn-accent-gradient text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]',
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="max-h-48 space-y-0.5 overflow-y-auto ps-0.5">
              {minutes.map((m) => {
                const active = m === minute;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      onChange(toHHMM(hour24, m));
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-center rounded-lg py-2 text-xs font-semibold tabular-nums transition-colors sm:py-1.5',
                      active
                        ? 'btn-accent-gradient text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]',
                    )}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
