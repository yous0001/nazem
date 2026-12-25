import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui';
import { cn } from '../../lib/cn';
import { type WeekDayItem, shiftDateKey } from './timeline-utils';

interface WeekStripProps {
  days: WeekDayItem[];
  selectedDate: string;
  todayKey: string;
  onSelectDate: (dateKey: string) => void;
}

export function WeekStrip({ days, selectedDate, todayKey, onSelectDate }: WeekStripProps) {
  const { t } = useTranslation();

  return (
    <div className="surface-glass flex items-center gap-1.5 rounded-2xl border border-[var(--border)] p-2 shadow-[var(--shadow-sm)]">
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-8 shrink-0"
        aria-label={t('timeline.prevWeek')}
        onClick={() => onSelectDate(shiftDateKey(selectedDate, -7))}
      >
        <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
      </Button>

      <div className="grid flex-1 grid-cols-7 gap-1">
        {days.map((day) => {
          const isSelected = day.dateKey === selectedDate;
          const isToday = day.dateKey === todayKey;
          const isPast = day.dateKey < todayKey;
          return (
            <button
              key={day.dateKey}
              type="button"
              onClick={() => onSelectDate(day.dateKey)}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center rounded-xl py-2 transition-all duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
                isSelected
                  ? 'btn-accent-gradient text-white'
                  : isPast
                    ? 'text-[var(--muted)]/55 opacity-60 hover:bg-[var(--surface-subtle)] hover:opacity-85'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]',
              )}
            >
              <span
                className={cn(
                  'text-[10px] font-medium uppercase',
                  isSelected
                    ? 'text-white/85'
                    : isPast
                      ? 'text-[var(--muted)]/60'
                      : 'text-[var(--muted)]',
                )}
              >
                {day.weekdayShort}
              </span>
              <span className="mt-0.5 text-sm font-bold tabular-nums">{day.dayNumber}</span>
              <span
                aria-hidden="true"
                className={cn(
                  'mt-1 h-1 w-1 rounded-full',
                  isToday ? (isSelected ? 'bg-white' : 'bg-[var(--accent)]') : 'bg-transparent',
                )}
              />
            </button>
          );
        })}
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-8 shrink-0"
        aria-label={t('timeline.nextWeek')}
        onClick={() => onSelectDate(shiftDateKey(selectedDate, 7))}
      >
        <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
      </Button>
    </div>
  );
}
