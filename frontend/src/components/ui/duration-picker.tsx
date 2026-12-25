import { Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface DurationPickerProps {
  valueMinutes: number;
  onChange: (totalMinutes: number) => void;
  minMinutes?: number;
  maxMinutes?: number;
  minuteStep?: 5 | 10 | 15;
  className?: string;
}

export function DurationPicker({
  valueMinutes,
  onChange,
  minMinutes = 5,
  maxMinutes = 720,
  minuteStep = 15,
  className,
}: DurationPickerProps) {
  const safeTotal = Math.max(minMinutes, Math.min(maxMinutes, valueMinutes || 30));
  const hours = Math.floor(safeTotal / 60);
  const minutes = safeTotal % 60;

  const commit = (nextHours: number, nextMinutes: number): void => {
    const total = nextHours * 60 + nextMinutes;
    onChange(Math.max(minMinutes, Math.min(maxMinutes, total)));
  };

  return (
    <div className={cn('grid grid-cols-2 gap-2', className)}>
      {/* Hours stepper */}
      <div className="flex h-9 items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-1 shadow-[var(--shadow-sm)]">
        <button
          type="button"
          aria-label="Decrease hours"
          disabled={hours <= 0}
          onClick={() => commit(Math.max(0, hours - 1), minutes)}
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="text-xs font-semibold text-[var(--text)] tabular-nums">{hours}h</span>
        <button
          type="button"
          aria-label="Increase hours"
          disabled={safeTotal + 60 > maxMinutes}
          onClick={() => commit(hours + 1, minutes)}
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Minutes stepper */}
      <div className="flex h-9 items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-1 shadow-[var(--shadow-sm)]">
        <button
          type="button"
          aria-label="Decrease minutes"
          disabled={safeTotal - minuteStep < minMinutes}
          onClick={() => commit(hours, minutes - minuteStep)}
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="text-xs font-semibold text-[var(--text)] tabular-nums">
          {String(minutes).padStart(2, '0')}m
        </span>
        <button
          type="button"
          aria-label="Increase minutes"
          disabled={safeTotal + minuteStep > maxMinutes}
          onClick={() => commit(hours, minutes + minuteStep)}
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
