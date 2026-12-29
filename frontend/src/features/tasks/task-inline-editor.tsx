import { Check, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TaskIcon, TaskIconPicker } from '../../components/shared';
import { Button, CustomSelect, Input } from '../../components/ui';
import { cn } from '../../lib/cn';
import type {
  CategoryResponse,
  TaskPriority,
  TaskResponse,
} from '../../types/generated/api.types';
import { STRUCTURED_COLORS } from '../timeline/timeline-utils';

export interface TaskInlineEditorProps {
  task: TaskResponse;
  categories?: CategoryResponse[];
  saving: boolean;
  onSave: (patch: {
    title: string;
    priority: TaskPriority;
    categoryId: string | null;
    color: string;
    iconType: string | null;
    iconValue: string | null;
  }) => void;
  onCancel: () => void;
}

export function TaskInlineEditor({
  task,
  categories = [],
  saving,
  onSave,
  onCancel,
}: TaskInlineEditorProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [categoryId, setCategoryId] = useState<string>(task.categoryId ?? '');
  const [color, setColor] = useState<string>(task.color || STRUCTURED_COLORS[0]);
  const [iconValue, setIconValue] = useState<string | null>(task.iconValue);
  const [showIcons, setShowIcons] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave({
      title: trimmed,
      priority,
      categoryId: categoryId || null,
      color,
      iconType: iconValue ? 'lucide' : null,
      iconValue,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onCancel();
        }
      }}
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          title={t('timeline.iconLabel')}
          aria-label={t('timeline.iconLabel')}
          onClick={() => setShowIcons((prev) => !prev)}
          style={{ backgroundColor: `${color}22`, color, borderColor: `${color}66` }}
          className={cn(
            'flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-transform hover:scale-105',
            showIcons && 'ring-2 ring-[var(--accent)]/40',
          )}
        >
          <TaskIcon name={iconValue} className="h-4 w-4" />
        </button>

        <div className="min-w-[160px] flex-1">
          <Input
            value={title}
            autoFocus
            className="text-base sm:text-sm"
            placeholder={t('tasks.newPlaceholder')}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="w-32 shrink-0">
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
          <div className="w-40 shrink-0">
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
                  color: cat.color || '#0284c7',
                  icon: <TaskIcon name={cat.icon} className="h-3.5 w-3.5" />,
                })),
              ]}
            />
          </div>
        )}
      </div>

      {/* Color swatches + Save/Cancel */}
      <div className="flex flex-wrap items-center justify-between gap-2">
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

        <div className="flex items-center gap-1.5">
          <Button type="button" variant="ghost" size="sm" onClick={onCancel} className="h-8">
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('timeline.cancel')}</span>
          </Button>
          <Button
            type="submit"
            size="sm"
            loading={saving}
            disabled={title.trim().length === 0}
            className="h-8"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('settings.save')}</span>
          </Button>
        </div>
      </div>

      {showIcons && (
        <TaskIconPicker value={iconValue} color={color} onChange={setIconValue} />
      )}
    </form>
  );
}
