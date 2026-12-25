import { CalendarPlus, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FormField } from '../../components/shared';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Select } from '../../components/ui';
import type { TaskResponse } from '../../types/generated/api.types';

interface ScheduleComposerProps {
  defaultStart: string;
  defaultDuration: number;
  unscheduledTasks: TaskResponse[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    taskId?: string;
    newTitle?: string;
    startTime: string;
    durationMinutes: number;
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
  const [startTime, setStartTime] = useState(defaultStart);
  const [durationMinutes, setDurationMinutes] = useState(defaultDuration);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = newTitle.trim();
    if (!taskId && !trimmed) return;
    onSubmit({
      taskId: taskId || undefined,
      newTitle: !taskId && trimmed ? trimmed : undefined,
      startTime,
      durationMinutes: Math.max(15, Math.min(480, durationMinutes)),
    });
  };

  return (
    <Card className="border-[var(--accent)]/35 shadow-[var(--shadow-md)]">
      <CardHeader className="flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <CalendarPlus className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('timeline.scheduleTask')}</span>
        </CardTitle>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose} aria-label={t('timeline.cancel')}>
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-5">
            <FormField id="tl-new-title" label={t('timeline.scheduleTask')}>
              <Input
                id="tl-new-title"
                value={newTitle}
                disabled={Boolean(taskId)}
                placeholder={t('timeline.quickTitlePlaceholder')}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </FormField>
          </div>

          <div className="sm:col-span-3">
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

          <div className="sm:col-span-2">
            <FormField id="tl-start" label={t('timeline.startTime')}>
              <Input
                id="tl-start"
                type="time"
                className="tabular-nums"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </FormField>
          </div>

          <div className="sm:col-span-2">
            <FormField id="tl-duration" label={t('timeline.duration')}>
              <Select
                id="tl-duration"
                value={String(durationMinutes)}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
              >
                {[15, 30, 45, 60, 90, 120, 180].map((min) => (
                  <option key={min} value={String(min)}>
                    {min}m
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="flex justify-end gap-2 sm:col-span-12">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              {t('timeline.cancel')}
            </Button>
            <Button type="submit" size="sm" loading={submitting}>
              {t('timeline.schedule')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
