import { CalendarDays, Check, Copy, Repeat, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui';
import { cn } from '../../lib/cn';
import type { TimeBlockResponse } from '../../types/generated/api.types';
import { formatLocalDateKey, formatTimeLabel, shiftDateKey } from './timeline-utils';

export interface DuplicateDayPayload {
  targetDates: string[];
  blockIds: string[];
  onConflict: 'skip' | 'replace';
}

interface DuplicateDayDialogProps {
  open: boolean;
  sourceDate: string;
  formattedDate: string;
  blocks: TimeBlockResponse[];
  firstDayOfWeek: number;
  locale: string;
  use24h: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: DuplicateDayPayload) => void;
}

type Mode = 'days' | 'weekly';
const MAX_TARGET_DATES = 60;
const WEEK_OPTIONS = [1, 2, 4, 8, 12] as const;

export function DuplicateDayDialog({
  open,
  sourceDate,
  formattedDate,
  blocks,
  firstDayOfWeek,
  locale,
  use24h,
  submitting,
  onClose,
  onSubmit,
}: DuplicateDayDialogProps) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>('days');
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [customDate, setCustomDate] = useState('');
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [weeksCount, setWeeksCount] = useState<number>(4);
  const [selectedBlockIds, setSelectedBlockIds] = useState<string[]>([]);
  const [onConflict, setOnConflict] = useState<'skip' | 'replace'>('skip');

  useEffect(() => {
    if (!open) return;
    setMode('days');
    setSelectedDates([shiftDateKey(sourceDate, 1)]);
    setCustomDate('');
    const [sy, sm, sd] = sourceDate.split('-').map(Number);
    const srcWeekday = new Date(sy, (sm || 1) - 1, sd || 1).getDay();
    setWeekdays([srcWeekday]);
    setWeeksCount(4);
    setSelectedBlockIds(blocks.map((b) => b.id));
    setOnConflict('skip');
  }, [open, sourceDate, blocks]);

  const upcomingDays = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const key = shiftDateKey(sourceDate, i + 1);
        const [y, m, d] = key.split('-').map(Number);
        const dt = new Date(y, (m || 1) - 1, d || 1);
        return {
          key,
          dayNum: dt.getDate(),
          weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(dt),
        };
      }),
    [sourceDate, locale],
  );

  const orderedWeekdays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    return Array.from({ length: 7 }, (_, i) => {
      const dow = (firstDayOfWeek + i) % 7;
      // 2026-01-04 is a Sunday (day 0)
      const label = fmt.format(new Date(2026, 0, 4 + dow));
      return { dow, label };
    });
  }, [firstDayOfWeek, locale]);

  const weeklyDates = useMemo(() => {
    if (weekdays.length === 0) return [];
    const dowSet = new Set(weekdays);
    const totalDays = weeksCount * 7;
    const out: string[] = [];
    for (let i = 1; i <= totalDays && out.length < MAX_TARGET_DATES; i += 1) {
      const key = shiftDateKey(sourceDate, i);
      const [y, m, d] = key.split('-').map(Number);
      const dow = new Date(y, (m || 1) - 1, d || 1).getDay();
      if (dowSet.has(dow)) out.push(key);
    }
    return out;
  }, [sourceDate, weekdays, weeksCount]);

  if (!open) return null;

  const targetDates = mode === 'days' ? selectedDates : weeklyDates;
  const canSubmit = targetDates.length > 0 && selectedBlockIds.length > 0 && !submitting;

  const toggleDate = (key: string): void => {
    setSelectedDates((prev) =>
      prev.includes(key)
        ? prev.filter((d) => d !== key)
        : prev.length < MAX_TARGET_DATES
          ? [...prev, key].sort()
          : prev,
    );
  };

  const applyPreset = (days: number): void => {
    setSelectedDates(Array.from({ length: days }, (_, i) => shiftDateKey(sourceDate, i + 1)));
  };

  const addCustomDate = (): void => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(customDate) || customDate === sourceDate) return;
    if (!selectedDates.includes(customDate) && selectedDates.length < MAX_TARGET_DATES) {
      setSelectedDates((prev) => [...prev, customDate].sort());
    }
    setCustomDate('');
  };

  const toggleWeekday = (dow: number): void => {
    setWeekdays((prev) => (prev.includes(dow) ? prev.filter((d) => d !== dow) : [...prev, dow]));
  };

  const toggleBlock = (id: string): void => {
    setSelectedBlockIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSubmit = (): void => {
    if (!canSubmit) return;
    onSubmit({
      targetDates,
      blockIds: selectedBlockIds,
      onConflict,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t('timeline.duplicateDayTitle')}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-[0_24px_64px_rgba(0,0,0,0.5)] sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text)]">
              <Copy className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('timeline.duplicateDayTitle')}</span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              {t('timeline.duplicateDayDesc', { date: formattedDate })}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label={t('timeline.cancel')}>
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {blocks.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--muted)]">
              {t('timeline.duplicateEmptyDay')}
            </p>
          ) : (
            <>
              {/* Mode Switch */}
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--surface-subtle)] p-1">
                <button
                  type="button"
                  onClick={() => setMode('days')}
                  className={cn(
                    'flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all',
                    mode === 'days'
                      ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--text)]',
                  )}
                >
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('timeline.duplicateModeDays')}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('weekly')}
                  className={cn(
                    'flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all',
                    mode === 'weekly'
                      ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--text)]',
                  )}
                >
                  <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('timeline.duplicateModeWeekly')}
                </button>
              </div>

              {mode === 'days' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button variant="outline" size="sm" onClick={() => applyPreset(1)}>
                      {t('timeline.presetTomorrow')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => applyPreset(3)}>
                      {t('timeline.presetNext3')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => applyPreset(7)}>
                      {t('timeline.presetNext7')}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedDates([])}>
                      {t('timeline.clearDates')}
                    </Button>
                  </div>

                  <div className="grid grid-cols-7 gap-1.5">
                    {upcomingDays.map((day) => {
                      const active = selectedDates.includes(day.key);
                      return (
                        <button
                          key={day.key}
                          type="button"
                          onClick={() => toggleDate(day.key)}
                          className={cn(
                            'flex cursor-pointer flex-col items-center justify-center rounded-xl border py-2 text-center transition-all',
                            active
                              ? 'btn-accent-gradient border-transparent text-white shadow-sm'
                              : 'border-[var(--border)] bg-[var(--surface-subtle)]/50 text-[var(--text-secondary)] hover:border-[var(--accent)]/50',
                          )}
                        >
                          <span className="text-[10px] opacity-80">{day.weekday}</span>
                          <span className="text-xs font-bold tabular-nums">{day.dayNum}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={customDate}
                      min={formatLocalDateKey(new Date())}
                      onChange={(e) => setCustomDate(e.target.value)}
                      aria-label={t('timeline.duplicatePickDate')}
                      className="h-9 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    />
                    <Button variant="outline" size="sm" onClick={addCustomDate}>
                      {t('categories.add')}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--text)]">
                      {t('timeline.repeatOnWeekdays')}
                    </p>
                    <div className="grid grid-cols-7 gap-1.5">
                      {orderedWeekdays.map(({ dow, label }) => {
                        const active = weekdays.includes(dow);
                        return (
                          <button
                            key={dow}
                            type="button"
                            onClick={() => toggleWeekday(dow)}
                            className={cn(
                              'flex h-10 cursor-pointer items-center justify-center rounded-xl border text-[11px] font-semibold transition-all',
                              active
                                ? 'btn-accent-gradient border-transparent text-white shadow-sm'
                                : 'border-[var(--border)] bg-[var(--surface-subtle)]/50 text-[var(--text-secondary)] hover:border-[var(--accent)]/50',
                            )}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--text)]">
                      {t('timeline.repeatForWeeks')}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {WEEK_OPTIONS.map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setWeeksCount(w)}
                          className={cn(
                            'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all',
                            weeksCount === w
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-[var(--border)] bg-[var(--surface-subtle)]/50 text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
                          )}
                        >
                          {w === 1
                            ? t('timeline.weeksOption', { count: w })
                            : t('timeline.weeksOptionPlural', { count: w })}
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-[var(--muted)]">
                      {t('timeline.duplicateLimitNote')}
                    </p>
                  </div>
                </div>
              )}

              {/* Task Selection List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[var(--text)]">
                    {t('timeline.selectTasksToCopy', {
                      selected: selectedBlockIds.length,
                      total: blocks.length,
                    })}
                  </p>
                  <div className="flex gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSelectedBlockIds(blocks.map((b) => b.id))}
                      className="cursor-pointer font-medium text-[var(--accent)] hover:underline"
                    >
                      {t('timeline.selectAll')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedBlockIds([])}
                      className="cursor-pointer font-medium text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      {t('timeline.selectNone')}
                    </button>
                  </div>
                </div>

                <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/40 p-2">
                  {blocks.map((block) => {
                    const checked = selectedBlockIds.includes(block.id);
                    const dotColor = block.task.color || '#0284c7';
                    const timeLabel =
                      block.kind === 'ALL_DAY'
                        ? t('timeline.allDay')
                        : block.startAt
                          ? formatTimeLabel(new Date(block.startAt), use24h, locale)
                          : '';
                    return (
                      <button
                        key={block.id}
                        type="button"
                        onClick={() => toggleBlock(block.id)}
                        className={cn(
                          'flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-xs transition-colors',
                          checked ? 'bg-[var(--surface)] shadow-xs' : 'opacity-65 hover:opacity-100',
                        )}
                      >
                        <span
                          className={cn(
                            'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                            checked
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                              : 'border-[var(--border-strong)]',
                          )}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <span
                          style={{ backgroundColor: dotColor }}
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                        />
                        <span className="min-w-0 flex-1 truncate font-medium text-[var(--text)]">
                          {block.task.title}
                        </span>
                        <span className="shrink-0 text-[11px] text-[var(--muted)] tabular-nums">
                          {timeLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-[var(--muted)]">
                  {t('timeline.conflictStrategyLabel')}
                </p>
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--surface-subtle)] p-1">
                  <button
                    type="button"
                    onClick={() => setOnConflict('skip')}
                    className={cn(
                      'cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-all',
                      onConflict === 'skip'
                        ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                        : 'text-[var(--muted)] hover:text-[var(--text)]',
                    )}
                  >
                    {t('timeline.conflictSkip')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnConflict('replace')}
                    className={cn(
                      'cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-all',
                      onConflict === 'replace'
                        ? 'bg-[var(--surface)] text-[var(--warning)] shadow-sm'
                        : 'text-[var(--muted)] hover:text-[var(--text)]',
                    )}
                  >
                    {t('timeline.conflictReplace')}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-[var(--border)] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-[var(--muted)] tabular-nums">
            {t('timeline.duplicateSummary', {
              tasks: selectedBlockIds.length,
              days: targetDates.length,
            })}
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              {t('timeline.cancel')}
            </Button>
            <Button size="sm" disabled={!canSubmit} onClick={handleSubmit}>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {t('timeline.duplicateConfirm', { days: targetDates.length })}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
