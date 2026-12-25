import { CalendarPlus, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FormField } from '../../components/shared';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Select } from '../../components/ui';
import { cn } from '../../lib/cn';
import type { TaskResponse, TimeBlockKind } from '../../types/generated/api.types';
import { STRUCTURED_COLORS, formatDurationLabel } from './timeline-utils';

const DURATION_PRESETS = [15, 30, 45, 60, 90, 120] as const;

interface ScheduleComposerProps {
  defaultStart: string;
  defaultDuration: number;
  unscheduledTasks: TaskResponse[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    taskId?: string;
    newTitle?: string;
    kind: TimeBlockKind;
    startTime: string;
    durationMinutes: number;
    color: string;
  }) => void;
}

export function ScheduleComposer({
  defaultStart,
  defaultDuration,
  unscheduledTasks,
  submitting,
  onClose,
  onSubmit,
}: ScheduleComposerProps) {
  const { t } = useTranslation();
  const [taskId, setTaskId] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [kind, setKind] = useState<TimeBlockKind>('TIMED');
  const [startTime, setStartTime] = useState(defaultStart);
  const [durationMinutes, setDurationMinutes] = useState(defaultDuration);
  const [color, setColor] = useState<string>(STRUCTURED_COLORS[0]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = newTitle.trim();
    if (!taskId && !trimmed) return;
    onSubmit({
      taskId: taskId || undefined,
      newTitle: !taskId && trimmed ? trimmed : undefined,
      kind,
      startTime,
      durationMinutes,
      color,
    });
  };

  return (
    <Card className="border-[var(--accent)]/40 shadow-[var(--shadow-md)]">
      <CardHeader className="flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <CalendarPlus className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('timeline.scheduleTask')}</span>
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onClose}
          aria-label={t('timeline.cancel')}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField id="tl-new-title" label={t('timeline.scheduleTask')}>
              <Input
                id="tl-new-title"
                autoFocus
                value={newTitle}
                disabled={Boolean(taskId)}
                placeholder={t('timeline.quickTitlePlaceholder')}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </FormField>

            <FormField id="tl-existing-task" label={t('tasks.title')}>
              <Select
                id="tl-existing-task"
                value={taskId}
                onChange={(e) => {
                  setTaskId(e.target.value);
                  if (e.target.value) setNewTitle('');
                }}
              >
                <option value="">{t('timeline.pickExisting')}</option>
                {unscheduledTasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
              {(['TIMED', 'ALL_DAY'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={cn(
                    'cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition-colors',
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
                <div className="w-28">
                  <Input
                    type="time"
                    aria-label={t('timeline.startTime')}
                    className="h-8 tabular-nums"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {DURATION_PRESETS.map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setDurationMinutes(min)}
                      className={cn(
                        'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums transition-colors',
                        durationMinutes === min
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'bg-[var(--surface-subtle)] text-[var(--muted)] hover:text-[var(--text)]',
                      )}
                    >
                      {formatDurationLabel(min)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[var(--muted)]">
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
                      color === swatch && 'ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]',
                    )}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                {t('timeline.cancel')}
              </Button>
              <Button type="submit" size="sm" loading={submitting}>
                {t('timeline.schedule')}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
