import { CalendarClock, Plus, X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TaskIcon, TaskIconPicker } from '../../components/shared';
import {
  Button,
  CustomSelect,
  DurationPicker,
  Input,
  TimePicker,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import type {
  CategoryResponse,
  CreateTaskRequest,
  TaskPriority,
} from '../../types/generated/api.types';
import { STRUCTURED_COLORS, formatLocalDateKey } from '../timeline/timeline-utils';

export interface CreateTaskSubmitPayload {
  task: CreateTaskRequest;
  schedule?: {
    date: string;
    startTime: string;
    durationMinutes: number;
  };
}

interface CreateTaskDialogProps {
  open: boolean;
  categories: CategoryResponse[];
  initialTitle?: string;
  defaultDuration?: number;
  use24h?: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateTaskSubmitPayload) => void;
}

export function CreateTaskDialog({
  open,
  categories,
  initialTitle = '',
  defaultDuration = 30,
  use24h = false,
  submitting,
  onClose,
  onSubmit,
}: CreateTaskDialogProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState(initialTitle);
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [categoryId, setCategoryId] = useState('');
  const [color, setColor] = useState<string>(STRUCTURED_COLORS[0]);
  const [iconValue, setIconValue] = useState<string | null>('sparkles');
  const [showIcons, setShowIcons] = useState(false);

  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [date, setDate] = useState(() => formatLocalDateKey(new Date()));
  const [startTime, setStartTime] = useState('09:00');
  const [durationMinutes, setDurationMinutes] = useState(defaultDuration);

  useEffect(() => {
    if (!open) return;
    setTitle(initialTitle);
    setPriority('MEDIUM');
    setCategoryId('');
    setColor(STRUCTURED_COLORS[0]);
    setIconValue('sparkles');
    setShowIcons(false);
    setScheduleEnabled(false);
    setDate(formatLocalDateKey(new Date()));
    setStartTime('09:00');
    setDurationMinutes(defaultDuration);
  }, [open, initialTitle, defaultDuration]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSubmit({
      task: {
        title: trimmed,
        priority,
        color,
        ...(categoryId ? { categoryId } : {}),
        ...(iconValue ? { iconType: 'lucide', iconValue } : {}),
        ...(scheduleEnabled ? { estimatedDurationMinutes: durationMinutes } : {}),
      },
      ...(scheduleEnabled && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? {
            schedule: {
              date,
              startTime,
              durationMinutes,
            },
          }
        : {}),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t('tasks.createCardTitle')}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
      />
      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 pb-8 shadow-[0_24px_64px_rgba(0,0,0,0.55)] sm:rounded-3xl sm:pb-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text)]">
            <Plus className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{t('tasks.createCardTitle')}</span>
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label={t('timeline.cancel')}
            className="h-8 w-8 rounded-full"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowIcons((prev) => !prev)}
              aria-label={t('timeline.iconLabel')}
              style={{ backgroundColor: `${color}22`, color, borderColor: `${color}66` }}
              className={cn(
                'flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-all hover:scale-105',
                showIcons && 'ring-2 ring-[var(--ring)] ring-offset-2 ring-offset-[var(--surface)]',
              )}
            >
              <TaskIcon name={iconValue} className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">
              <Input
                value={title}
                autoFocus
                placeholder={t('tasks.newPlaceholder')}
                className="text-base sm:text-sm"
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </div>

          {showIcons && (
            <TaskIconPicker value={iconValue} color={color} onChange={setIconValue} />
          )}

          {/* Optional Date & Time Scheduling */}
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
            <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold text-[var(--text)]">
              <span className="flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>{t('timeline.scheduleTask')}</span>
              </span>
              <input
                type="checkbox"
                checked={scheduleEnabled}
                onChange={(e) => setScheduleEnabled(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded accent-[var(--accent)]"
              />
            </label>

            {scheduleEnabled && (
              <div className="space-y-3 border-t border-[var(--border)] pt-3">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="space-y-1">
                    <span className="text-[11px] font-medium text-[var(--muted)]">Date</span>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] sm:h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-medium text-[var(--muted)]">
                      {t('timeline.startTime')}
                    </span>
                    <TimePicker
                      value={startTime}
                      minuteStep={15}
                      use24h={use24h}
                      ariaLabel={t('timeline.startTime')}
                      onChange={setStartTime}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-[var(--muted)]">
                    {t('timeline.duration')}
                  </span>
                  <DurationPicker
                    valueMinutes={durationMinutes}
                    minuteStep={15}
                    onChange={setDurationMinutes}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)]">Priority</span>
              <CustomSelect
                value={priority}
                ariaLabel="Priority"
                onChange={(val) => setPriority(val as TaskPriority)}
                options={[
                  { value: 'LOW', label: t('tasks.priority.LOW'), color: '#64748b' },
                  { value: 'MEDIUM', label: t('tasks.priority.MEDIUM'), color: '#3b82f6' },
                  { value: 'HIGH', label: t('tasks.priority.HIGH'), color: '#f59e0b' },
                  { value: 'URGENT', label: t('tasks.priority.URGENT'), color: '#ef4444' },
                ]}
              />
            </div>

            {categories.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--muted)]">
                  {t('categories.label')}
                </span>
                <CustomSelect
                  value={categoryId}
                  ariaLabel={t('categories.label')}
                  placeholder={t('categories.none')}
                  onChange={(nextId) => {
                    setCategoryId(nextId);
                    const matched = categories.find((c) => c.id === nextId);
                    if (matched) {
                      if (matched.color) setColor(matched.color);
                      if (matched.icon) setIconValue(matched.icon);
                    }
                  }}
                  options={[
                    { value: '', label: t('categories.none') },
                    ...categories.map((cat) => ({
                      value: cat.id,
                      label: cat.name,
                      color: cat.color || '#0284c7',
                      icon: <TaskIcon name={cat.icon} className="h-3.5 w-3.5" />,
                    })),
                  ]}
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {STRUCTURED_COLORS.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={swatch}
                onClick={() => setColor(swatch)}
                style={{ backgroundColor: swatch }}
                className={cn(
                  'h-6 w-6 cursor-pointer rounded-full transition-transform hover:scale-110',
                  color === swatch &&
                    'ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]',
                )}
              />
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={onClose}>
              {t('timeline.cancel')}
            </Button>
            <Button type="submit" loading={submitting} disabled={!title.trim()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t('tasks.add')}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
