import { CalendarDays, CalendarPlus, Clock, FolderKanban, MousePointerClick } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { TaskIcon, TaskIconPicker } from '../../components/shared';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DurationPicker,
  Input,
  TimePicker,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import type {
  CategoryResponse,
  TaskPriority,
  TaskResponse,
  TimeBlockKind,
} from '../../types/generated/api.types';
import { STRUCTURED_COLORS, formatDurationLabel, formatTimeLabel, minutesToHHMM } from './timeline-utils';

const DURATION_PRESETS = [15, 30, 45, 60, 90, 120] as const;
const PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

type ScheduleMode = 'DURATION' | 'RANGE';

interface TimelineSidePanelProps {
  suggestedStart: string;
  defaultDuration: number;
  use24h?: boolean;
  locale?: string;
  categories?: CategoryResponse[];
  unscheduledTasks: TaskResponse[];
  submitting: boolean;
  onAddNew: (payload: {
    newTitle: string;
    kind: TimeBlockKind;
    startTime: string;
    durationMinutes: number;
    categoryId: string | null;
    color: string;
    iconValue: string | null;
    priority: TaskPriority;
    saveToTasks: boolean;
  }) => void;
  onScheduleExisting: (
    task: TaskResponse,
    kind: TimeBlockKind,
    startTime: string,
    duration: number,
  ) => void;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function computeEndHHMM(startHHMM: string, durationMinutes: number): string {
  return minutesToHHMM(toMinutes(startHHMM) + Math.max(5, durationMinutes));
}

function formatHHMM(hhmm: string, use24h: boolean, locale: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  return formatTimeLabel(new Date(2026, 0, 1, h || 0, m || 0), use24h, locale);
}

export function TimelineSidePanel({
  suggestedStart,
  defaultDuration,
  use24h = false,
  locale = 'en-US',
  categories = [],
  unscheduledTasks,
  submitting,
  onAddNew,
  onScheduleExisting,
}: TimelineSidePanelProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<ScheduleMode>('DURATION');
  const [startTime, setStartTime] = useState(suggestedStart);
  const [durationMinutes, setDurationMinutes] = useState(defaultDuration);
  const [endTime, setEndTime] = useState(() => computeEndHHMM(suggestedStart, defaultDuration));
  const [categoryId, setCategoryId] = useState<string>('');
  const [color, setColor] = useState<string>(STRUCTURED_COLORS[0]);
  const [iconValue, setIconValue] = useState<string | null>('sparkles');
  const [showIcons, setShowIcons] = useState(false);
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [saveToTasks, setSaveToTasks] = useState(false);

  useEffect(() => {
    setStartTime(suggestedStart);
    setEndTime(computeEndHHMM(suggestedStart, durationMinutes));
  }, [suggestedStart]); // eslint-disable-line react-hooks/exhaustive-deps

  const rangeDuration = toMinutes(endTime) - toMinutes(startTime);
  const isRangeInvalid = mode === 'RANGE' && rangeDuration <= 0;
  const effectiveDuration =
    mode === 'RANGE' ? Math.max(5, rangeDuration) : Math.max(5, Math.min(720, durationMinutes));
  const previewEnd = mode === 'RANGE' ? endTime : computeEndHHMM(startTime, durationMinutes);

  const handleStartChange = (nextStart: string): void => {
    setStartTime(nextStart);
    if (mode === 'DURATION') {
      setEndTime(computeEndHHMM(nextStart, durationMinutes));
    }
  };

  const handleDurationChange = (nextMin: number): void => {
    const safe = Math.max(5, Math.min(720, nextMin || 30));
    setDurationMinutes(safe);
    setEndTime(computeEndHHMM(startTime, safe));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || isRangeInvalid) return;
    onAddNew({
      newTitle: trimmed,
      kind: 'TIMED',
      startTime,
      durationMinutes: effectiveDuration,
      categoryId: categoryId || null,
      color,
      iconValue,
      priority,
      saveToTasks,
    });
    setTitle('');
  };

  return (
    <div className="space-y-4 lg:sticky lg:top-6">
      <Card className="border-[var(--border-strong)] shadow-[var(--shadow-md)]">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span
                style={{ backgroundColor: `${color}22`, color }}
                className="flex h-7 w-7 items-center justify-center rounded-lg"
              >
                <TaskIcon name={iconValue} className="h-4 w-4" fallback={CalendarPlus} />
              </span>
              <span>{t('timeline.scheduleTask')}</span>
            </span>
            {!isRangeInvalid && (
              <Badge variant="accent" className="tabular-nums">
                {t('timeline.endsAt', {
                  start: formatHHMM(startTime, use24h, locale),
                  end: formatHHMM(previewEnd, use24h, locale),
                })}{' '}
                · {formatDurationLabel(effectiveDuration)}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowIcons((prev) => !prev)}
                title={t('timeline.iconLabel')}
                aria-label={t('timeline.iconLabel')}
                style={{ backgroundColor: `${color}22`, color, borderColor: `${color}66` }}
                className={cn(
                  'flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-all hover:scale-105',
                  showIcons && 'ring-2 ring-[var(--ring)] ring-offset-2 ring-offset-[var(--surface)]',
                )}
              >
                <TaskIcon name={iconValue} className="h-4 w-4" fallback={CalendarPlus} />
              </button>
              <div className="min-w-0 flex-1">
                <Input
                  value={title}
                  placeholder={t('tasks.newPlaceholder')}
                  className="text-base sm:text-sm"
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
            </div>

            {showIcons && (
              <TaskIconPicker value={iconValue} color={color} onChange={setIconValue} />
            )}

            {/* Clean 2-way Mode Switch: Duration / From – To */}
            <div className="grid grid-cols-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
              {(
                [
                  { id: 'DURATION', label: t('timeline.modeDuration') },
                  { id: 'RANGE', label: t('timeline.modeRange') },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={cn(
                    'cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-all',
                    mode === item.id
                      ? 'bg-[var(--surface)] text-[var(--text)] shadow-[var(--shadow-sm)]'
                      : 'text-[var(--muted)] hover:text-[var(--text)]',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {mode === 'DURATION' ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-[var(--muted)]">
                    {t('timeline.startTime')}
                  </span>
                  <TimePicker
                    value={startTime}
                    minuteStep={15}
                    ariaLabel={t('timeline.startTime')}
                    onChange={handleStartChange}
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--muted)]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{t('timeline.howLong')}</span>
                  </span>
                  <DurationPicker
                    valueMinutes={durationMinutes}
                    minuteStep={15}
                    onChange={handleDurationChange}
                  />
                  <div className="grid grid-cols-3 gap-1 pt-0.5 sm:grid-cols-6">
                    {DURATION_PRESETS.map((min) => (
                      <button
                        key={min}
                        type="button"
                        onClick={() => handleDurationChange(min)}
                        className={cn(
                          'cursor-pointer rounded-lg border py-1 text-[11px] font-semibold tabular-nums transition-all',
                          durationMinutes === min
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
                        )}
                      >
                        {min === 90 ? '1.5h' : formatDurationLabel(min)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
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
                      {t('timeline.endTime')}
                    </span>
                    <TimePicker
                      value={endTime}
                      minuteStep={15}
                      ariaLabel={t('timeline.endTime')}
                      onChange={setEndTime}
                    />
                  </div>
                </div>
                {isRangeInvalid && <Alert variant="danger">{t('timeline.invalidRange')}</Alert>}
              </div>
            )}

            <p className="flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
              <MousePointerClick className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('timeline.pickOnTimelineHint')}</span>
            </p>

            {/* Category picker */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--muted)]">
                  <FolderKanban className="h-3 w-3" aria-hidden="true" />
                  <span>{t('categories.label')}</span>
                </span>
                <Link
                  to="/categories"
                  className="text-[11px] font-medium text-[var(--accent)] hover:underline"
                >
                  {t('categories.manage')}
                </Link>
              </div>
              <select
                value={categoryId}
                aria-label={t('categories.label')}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setCategoryId(nextId);
                  const matched = categories.find((c) => c.id === nextId);
                  if (matched) {
                    if (matched.color) setColor(matched.color);
                    if (matched.icon) setIconValue(matched.icon);
                  }
                }}
                className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              >
                <option value="">{t('categories.none')}</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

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
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-[var(--muted)]">
                {t('timeline.colorLabel')}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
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

            <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-xs text-[var(--muted)]">
              <input
                type="checkbox"
                checked={saveToTasks}
                onChange={(e) => setSaveToTasks(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-[var(--border-strong)] accent-[var(--accent)]"
              />
              <span>{t('timeline.saveToTasks')}</span>
            </label>

            <Button
              type="submit"
              loading={submitting}
              disabled={isRangeInvalid}
              className="h-11 w-full sm:h-10"
            >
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
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        style={
                          task.color
                            ? { backgroundColor: `${task.color}22`, color: task.color }
                            : undefined
                        }
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[var(--accent)]"
                      >
                        <TaskIcon name={task.iconValue} className="h-3.5 w-3.5" />
                      </span>
                      <p className="truncate text-xs font-medium text-[var(--text)]">{task.title}</p>
                    </div>
                    <span className="shrink-0 text-[10px] font-semibold text-[var(--muted)] tabular-nums">
                      {formatDurationLabel(est)}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 w-full text-[11px]"
                    onClick={() => onScheduleExisting(task, 'TIMED', startTime, est)}
                  >
                    {t('timeline.scheduleNow')} · {startTime}
                  </Button>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
