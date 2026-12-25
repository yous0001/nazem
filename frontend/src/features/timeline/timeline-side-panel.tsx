import { CalendarDays, CalendarPlus, Clock } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  TimePicker,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import type { TaskPriority, TaskResponse, TimeBlockKind } from '../../types/generated/api.types';
import {
  STRUCTURED_COLORS,
  formatDurationLabel,
  minutesToHHMM,
} from './timeline-utils';

const DURATION_PRESETS = [15, 30, 45, 60, 90, 120] as const;
const PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

interface TimelineSidePanelProps {
  suggestedStart: string;
  defaultDuration: number;
  unscheduledTasks: TaskResponse[];
  submitting: boolean;
  onAddNew: (payload: {
    newTitle: string;
    kind: TimeBlockKind;
    startTime: string;
    durationMinutes: number;
    color: string;
    priority: TaskPriority;
  }) => void;
  onScheduleExisting: (task: TaskResponse, kind: TimeBlockKind, startTime: string, duration: number) => void;
}

function computeEndHHMM(startHHMM: string, durationMinutes: number): string {
  const [h, m] = startHHMM.split(':').map(Number);
  const startTotal = (h || 0) * 60 + (m || 0);
  return minutesToHHMM(startTotal + Math.max(5, durationMinutes));
}

export function TimelineSidePanel({
  suggestedStart,
  defaultDuration,
  unscheduledTasks,
  submitting,
  onAddNew,
  onScheduleExisting,
}: TimelineSidePanelProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<TimeBlockKind>('TIMED');
  const [startTime, setStartTime] = useState(suggestedStart);
  const [durationMinutes, setDurationMinutes] = useState(defaultDuration);
  const [color, setColor] = useState<string>(STRUCTURED_COLORS[0]);
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');

  useEffect(() => {
    setStartTime(suggestedStart);
  }, [suggestedStart]);

  const endTime = computeEndHHMM(startTime, durationMinutes);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddNew({
      newTitle: trimmed,
      kind,
      startTime,
      durationMinutes: Math.max(5, Math.min(480, durationMinutes)),
      color,
      priority,
    });
    setTitle('');
  };

  return (
    <div className="space-y-4 lg:sticky lg:top-6">
      {/* Always-open Structured-style Day Task Composer */}
      <Card className="border-[var(--border-strong)] shadow-[var(--shadow-md)]">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span
                style={{ backgroundColor: `${color}22`, color }}
                className="flex h-7 w-7 items-center justify-center rounded-lg"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>{t('timeline.scheduleTask')}</span>
            </span>
            {kind === 'TIMED' && (
              <Badge variant="accent" className="tabular-nums">
                {t('timeline.endsAt', { start: startTime, end: endTime })}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              value={title}
              placeholder={t('tasks.newPlaceholder')}
              onChange={(e) => setTitle(e.target.value)}
            />

            {/* Timed vs All-day segmented control */}
            <div className="grid grid-cols-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
              {(['TIMED', 'ALL_DAY'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={cn(
                    'cursor-pointer rounded-lg py-1.5 text-xs font-medium transition-all',
                    kind === k
                      ? 'bg-[var(--surface)] text-[var(--text)] shadow-[var(--shadow-sm)]'
                      : 'text-[var(--muted)] hover:text-[var(--text)]',
                  )}
                >
                  {k === 'TIMED' ? t('timeline.startTime') : t('timeline.allDay')}
                </button>
              ))}
            </div>

            {kind === 'TIMED' && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <span className="text-[11px] font-medium text-[var(--muted)]">
                      {t('timeline.startTime')}
                    </span>
                    <TimePicker
                      value={startTime}
                      minuteStep={15}
                      ariaLabel={t('timeline.startTime')}
                      onChange={setStartTime}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-medium text-[var(--muted)]">
                      {t('timeline.customMin')}
                    </span>
                    <Input
                      type="number"
                      min={5}
                      max={480}
                      step={5}
                      className="h-9 tabular-nums"
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value) || 30)}
                    />
                  </div>
                </div>

                {/* How long? quick duration chips */}
                <div className="space-y-1.5">
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--muted)]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{t('timeline.howLong')}</span>
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {DURATION_PRESETS.map((min) => (
                      <button
                        key={min}
                        type="button"
                        onClick={() => setDurationMinutes(min)}
                        className={cn(
                          'cursor-pointer rounded-lg border py-1.5 text-xs font-semibold tabular-nums transition-all',
                          durationMinutes === min
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
                        )}
                      >
                        {formatDurationLabel(min)}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Priority row */}
            <div className="flex flex-wrap gap-1">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={cn(
                    'flex-1 cursor-pointer rounded-lg px-2 py-1 text-[11px] font-medium transition-colors',
                    priority === p
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--muted)] hover:text-[var(--text)]',
                  )}
                >
                  {t(`tasks.priority.${p}`)}
                </button>
              ))}
            </div>

            {/* Color swatches */}
            <div className="flex items-center justify-between pt-0.5">
              <span className="text-[11px] font-medium text-[var(--muted)]">
                {t('timeline.colorLabel')}
              </span>
              <div className="flex items-center gap-1.5">
                {STRUCTURED_COLORS.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    aria-label={swatch}
                    onClick={() => setColor(swatch)}
                    style={{ backgroundColor: swatch }}
                    className={cn(
                      'h-5 w-5 cursor-pointer rounded-full transition-transform hover:scale-110',
                      color === swatch &&
                        'ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]',
                    )}
                  />
                ))}
              </div>
            </div>

            <Button type="submit" loading={submitting} className="w-full">
              {t('timeline.addToDay')}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Unscheduled Task Pool */}
      <Card>
        <CardHeader className="pb-2.5">
          <CardTitle className="flex items-center justify-between text-sm">
            <span>{t('timeline.unscheduledTitle')}</span>
            <Badge variant="neutral" className="tabular-nums">
              {unscheduledTasks.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="max-h-72 space-y-2 overflow-y-auto">
          {unscheduledTasks.length === 0 ? (
            <div className="flex flex-col items-center gap-1.5 py-5 text-center text-xs text-[var(--muted)]">
              <CalendarDays className="h-5 w-5 text-[var(--accent)]" />
              <span>{t('timeline.unscheduledEmpty')}</span>
            </div>
          ) : (
            unscheduledTasks.map((task) => {
              const est = task.estimatedDurationMinutes ?? defaultDuration;
              return (
                <div
                  key={task.id}
                  className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-medium text-[var(--text)]">{task.title}</p>
                    <span className="shrink-0 text-[10px] font-semibold text-[var(--muted)] tabular-nums">
                      {formatDurationLabel(est)}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 flex-1 text-[11px]"
                      onClick={() => onScheduleExisting(task, 'TIMED', startTime, est)}
                    >
                      {t('timeline.scheduleNow')} · {startTime}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-[11px]"
                      onClick={() => onScheduleExisting(task, 'ALL_DAY', startTime, est)}
                    >
                      {t('timeline.addAllDay')}
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
