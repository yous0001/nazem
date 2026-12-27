import { Check, Clock, FolderKanban, X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { TaskIcon, TaskIconPicker } from '../../components/shared';
import { Alert, Button, CustomSelect, DurationPicker, Input, TimePicker } from '../../components/ui';
import { cn } from '../../lib/cn';
import { TaskNotesPanel } from '../tasks/task-notes-panel';
import type {
  CategoryResponse,
  ChecklistItemResponse,
  TaskPriority,
  TimeBlockResponse,
} from '../../types/generated/api.types';
import { STRUCTURED_COLORS, formatDurationLabel, minutesToHHMM } from './timeline-utils';

const PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
type EditMode = 'DURATION' | 'RANGE';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function getLocalHHMM(iso: string | null): string {
  if (!iso) return '09:00';
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function getDurationMinutes(block: TimeBlockResponse): number {
  if (!block.startAt || !block.endAt) return 30;
  return Math.max(
    15,
    Math.round((new Date(block.endAt).getTime() - new Date(block.startAt).getTime()) / 60_000),
  );
}

export interface TaskEditSavePayload {
  block: TimeBlockResponse;
  title: string;
  priority: TaskPriority;
  categoryId: string | null;
  color: string;
  iconType: string | null;
  iconValue: string | null;
  progressPercent: number;
  startTime: string;
  durationMinutes: number;
}

interface TaskEditDialogProps {
  block: TimeBlockResponse | null;
  categories?: CategoryResponse[];
  checklistItems?: ChecklistItemResponse[];
  saving: boolean;
  onClose: () => void;
  onSave: (payload: TaskEditSavePayload) => void;
  onToggleChecklist?: (taskId: string, itemId: string, nextCompleted: boolean) => void;
}

export function TaskEditDialog({
  block,
  categories = [],
  checklistItems = [],
  saving,
  onClose,
  onSave,
  onToggleChecklist,
}: TaskEditDialogProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [categoryId, setCategoryId] = useState<string>('');
  const [color, setColor] = useState<string>(STRUCTURED_COLORS[0]);
  const [iconValue, setIconValue] = useState<string | null>(null);
  const [showIcons, setShowIcons] = useState(false);
  const [mode, setMode] = useState<EditMode>('DURATION');
  const [startTime, setStartTime] = useState('09:00');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [endTime, setEndTime] = useState('09:30');
  const [progressPercent, setProgressPercent] = useState(0);

  useEffect(() => {
    if (!block) return;
    const start = getLocalHHMM(block.startAt);
    const dur = getDurationMinutes(block);
    setTitle(block.task.title);
    setPriority(block.task.priority);
    setCategoryId(block.task.categoryId ?? '');
    setColor(block.task.color || STRUCTURED_COLORS[0]);
    setIconValue(block.task.iconValue);
    setShowIcons(false);
    setMode('DURATION');
    setStartTime(start);
    setDurationMinutes(dur);
    setEndTime(minutesToHHMM(toMinutes(start) + dur));
    setProgressPercent(
      block.task.progressPercent ?? (block.task.status === 'COMPLETED' ? 100 : 0),
    );
  }, [block]);

  useEffect(() => {
    if (!block) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [block, onClose]);

  if (!block) return null;

  const rangeDuration = toMinutes(endTime) - toMinutes(startTime);
  const isRangeInvalid = mode === 'RANGE' && rangeDuration <= 0;
  const effectiveDuration =
    mode === 'RANGE' ? Math.max(5, rangeDuration) : Math.max(5, Math.min(720, durationMinutes));

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || isRangeInvalid) return;
    onSave({
      block,
      title: trimmed,
      priority,
      categoryId: categoryId || null,
      color,
      iconType: iconValue ? 'lucide' : null,
      iconValue,
      progressPercent,
      startTime,
      durationMinutes: effectiveDuration,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t('timeline.editTask')}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
      />
      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 pb-8 shadow-[0_24px_64px_rgba(0,0,0,0.55)] sm:rounded-3xl sm:pb-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowIcons((prev) => !prev)}
              style={{ backgroundColor: `${color}22`, color, borderColor: `${color}66` }}
              aria-label={t('timeline.iconLabel')}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition-transform hover:scale-105"
            >
              <TaskIcon name={iconValue} className="h-4 w-4" />
            </button>
            <h2 className="text-base font-semibold text-[var(--text)]">
              {t('timeline.editTask')}
            </h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t('timeline.cancel')}
            onClick={onClose}
            className="h-8 w-8 rounded-full"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            value={title}
            autoFocus
            className="text-base sm:text-sm"
            placeholder={t('tasks.newPlaceholder')}
            onChange={(e) => setTitle(e.target.value)}
          />

          {showIcons && (
            <TaskIconPicker value={iconValue} color={color} onChange={setIconValue} />
          )}

          {/* Mode switch */}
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
              <TimePicker
                value={startTime}
                minuteStep={15}
                ariaLabel={t('timeline.startTime')}
                onChange={(next) => {
                  setStartTime(next);
                  setEndTime(minutesToHHMM(toMinutes(next) + durationMinutes));
                }}
              />
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
                <span className="text-xs font-medium text-[var(--muted)]">
                  {formatDurationLabel(durationMinutes)}
                </span>
              </div>
              <DurationPicker
                valueMinutes={durationMinutes}
                minuteStep={15}
                onChange={(next) => {
                  setDurationMinutes(next);
                  setEndTime(minutesToHHMM(toMinutes(startTime) + next));
                }}
              />
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2.5">
                <TimePicker
                  value={startTime}
                  minuteStep={15}
                  ariaLabel={t('timeline.startTime')}
                  onChange={setStartTime}
                />
                <TimePicker
                  value={endTime}
                  minuteStep={15}
                  ariaLabel={t('timeline.endTime')}
                  onChange={setEndTime}
                />
              </div>
              {isRangeInvalid && <Alert variant="danger">{t('timeline.invalidRange')}</Alert>}
            </div>
          )}

          {/* Category */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--muted)]">
                <FolderKanban className="h-3 w-3" aria-hidden="true" />
                <span>{t('categories.label')}</span>
              </span>
              <Link
                to="/categories"
                onClick={onClose}
                className="text-[11px] font-medium text-[var(--accent)] hover:underline"
              >
                {t('categories.manage')}
              </Link>
            </div>
            <CustomSelect
              value={categoryId}
              ariaLabel={t('categories.label')}
              placeholder={t('categories.none')}
              onChange={setCategoryId}
              options={[
                { value: '', label: t('categories.none') },
                ...categories.map((cat) => ({
                  value: cat.id,
                  label: cat.name,
                  color: cat.color || '#6366f1',
                  icon: <TaskIcon name={cat.icon} className="h-3.5 w-3.5" />,
                })),
              ]}
            />
          </div>

          {/* Priority */}
          <div className="flex flex-wrap gap-1">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={cn(
                  'flex-1 cursor-pointer rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors',
                  priority === p
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--muted)] hover:text-[var(--text)]',
                )}
              >
                {t(`tasks.priority.${p}`)}
              </button>
            ))}
          </div>

          {/* Synced Progress Control (% <-> Minutes) */}
          <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[var(--text)]">
                {t('timeline.progressLabel')}
              </span>
              <span className="font-bold text-[var(--accent)] tabular-nums">
                {progressPercent}% ·{' '}
                {formatDurationLabel(Math.round((effectiveDuration * progressPercent) / 100))} /{' '}
                {formatDurationLabel(effectiveDuration)}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={progressPercent}
              aria-label={t('timeline.progressLabel')}
              onChange={(e) => setProgressPercent(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-[var(--accent)]"
            />

            <div className="grid grid-cols-5 gap-1">
              {[0, 25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setProgressPercent(pct)}
                  className={cn(
                    'cursor-pointer rounded-lg border py-1 text-[11px] font-semibold tabular-nums transition-colors',
                    progressPercent === pct
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]',
                  )}
                >
                  {pct}%
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <label className="space-y-1">
                <span className="block text-[10px] font-medium text-[var(--muted)]">%</span>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  className="h-8 text-xs tabular-nums"
                  value={progressPercent}
                  onChange={(e) => {
                    const next = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                    setProgressPercent(next);
                  }}
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[10px] font-medium text-[var(--muted)]">
                  {t('timeline.progressMinutes')} ({t('timeline.progressOf', { total: formatDurationLabel(effectiveDuration) })})
                </span>
                <Input
                  type="number"
                  min={0}
                  max={effectiveDuration}
                  className="h-8 text-xs tabular-nums"
                  value={Math.round((effectiveDuration * progressPercent) / 100)}
                  onChange={(e) => {
                    const mins = Math.max(0, Math.min(effectiveDuration, Number(e.target.value) || 0));
                    setProgressPercent(effectiveDuration > 0 ? Math.round((mins / effectiveDuration) * 100) : 0);
                  }}
                />
              </label>
            </div>
          </div>

          {/* Color swatches */}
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

          {/* Checklist steps if present */}
          {checklistItems.length > 0 && onToggleChecklist && (
            <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
              <p className="text-[11px] font-semibold text-[var(--muted)]">
                {t('timeline.checklistProgress', {
                  done: checklistItems.filter((i) => i.isCompleted).length,
                  total: checklistItems.length,
                })}
              </p>
              {checklistItems.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]"
                >
                  <input
                    type="checkbox"
                    checked={item.isCompleted}
                    onChange={(e) => onToggleChecklist(block.taskId, item.id, e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
                  />
                  <span className={cn(item.isCompleted && 'text-[var(--muted)] line-through')}>
                    {item.title}
                  </span>
                </label>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={onClose}>
              {t('timeline.cancel')}
            </Button>
            <Button type="submit" loading={saving} disabled={isRangeInvalid || !title.trim()}>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{t('settings.save')}</span>
            </Button>
          </div>
        </form>

        {/* Task Markdown Notes (separate from form so Enter/Submit doesn't close dialog) */}
        <div className="mt-4 border-t border-[var(--border)] pt-4">
          <TaskNotesPanel taskId={block.taskId} />
        </div>
      </div>
    </div>
  );
}
