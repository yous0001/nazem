import { Clock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

export interface TimePickerProps {
  id?: string;
  value: string;
  onChange: (hhmm: string) => void;
  minuteStep?: 5 | 10 | 15 | 30;
  ariaLabel?: string;
  className?: string;
  size?: 'sm' | 'md';
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));

function parseTime(value: string): { hour: string; minute: string } {
  const [h = '09', m = '00'] = value.split(':');
  const hNum = Math.max(0, Math.min(23, Number(h) || 0));
  const mNum = Math.max(0, Math.min(59, Number(m) || 0));
  return {
    hour: String(hNum).padStart(2, '0'),
    minute: String(mNum).padStart(2, '0'),
  };
}

export function TimePicker({
  id,
  value,
  onChange,
  minuteStep = 15,
  ariaLabel,
  className,
  size = 'md',
}: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { hour, minute } = parseTime(value);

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
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] tabular-nums transition-all',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
          size === 'sm' ? 'h-8 text-xs' : 'h-9 text-sm',
          open
            ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/25'
            : 'border-[var(--border)] hover:border-[var(--border-strong)]',
        )}
      >
        <span>
          {hour}:{minute}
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
          className="surface-glass absolute start-0 top-full z-50 mt-1.5 w-48 overflow-hidden rounded-2xl border border-[var(--border-strong)] p-2 shadow-[var(--shadow-md)]"
        >
          <div className="mb-1.5 grid grid-cols-2 gap-1 border-b border-[var(--border)] pb-1.5 text-center text-[10px] font-semibold tracking-wider text-[var(--muted)] uppercase">
            <span>HH</span>
            <span>MM</span>
          </div>

          <div className="grid grid-cols-2 gap-1">
            <div className="max-h-48 space-y-0.5 overflow-y-auto pe-0.5">
              {HOURS.map((h) => {
                const active = h === hour;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => onChange(`${h}:${minute}`)}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-center rounded-lg py-1.5 text-xs font-semibold tabular-nums transition-colors',
                      active
                        ? 'btn-accent-gradient text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]',
                    )}
                  >
                    {h}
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
                      onChange(`${hour}:${m}`);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-center rounded-lg py-1.5 text-xs font-semibold tabular-nums transition-colors',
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
