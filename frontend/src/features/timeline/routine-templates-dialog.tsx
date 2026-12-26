import { BookmarkPlus, Layers, Play, Trash2, X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Input } from '../../components/ui';
import type { TaskPriority, TimeBlockResponse } from '../../types/generated/api.types';

export interface RoutineTemplateItem {
  title: string;
  kind: 'TIMED' | 'ALL_DAY';
  startTime: string;
  durationMinutes: number;
  priority: TaskPriority;
  categoryId: string | null;
  color: string | null;
  iconValue: string | null;
}

export interface RoutineTemplate {
  id: string;
  name: string;
  items: RoutineTemplateItem[];
  createdAt: string;
}

const STORAGE_KEY = 'nazem.routine-templates.v1';

function readTemplates(): RoutineTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RoutineTemplate[]) : [];
  } catch {
    return [];
  }
}

function writeTemplates(templates: RoutineTemplate[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
  } catch {
    // Ignore storage quota errors cleanly.
  }
}

function blocksToTemplateItems(blocks: TimeBlockResponse[]): RoutineTemplateItem[] {
  return blocks.map((block) => {
    if (block.kind === 'ALL_DAY' || !block.startAt || !block.endAt) {
      return {
        title: block.task.title,
        kind: 'ALL_DAY',
        startTime: '09:00',
        durationMinutes: 60,
        priority: block.task.priority,
        categoryId: block.task.categoryId,
        color: block.task.color,
        iconValue: block.task.iconValue,
      };
    }
    const start = new Date(block.startAt);
    const end = new Date(block.endAt);
    const hh = String(start.getHours()).padStart(2, '0');
    const mm = String(start.getMinutes()).padStart(2, '0');
    const durationMinutes = Math.max(15, Math.round((end.getTime() - start.getTime()) / 60_000));
    return {
      title: block.task.title,
      kind: 'TIMED',
      startTime: `${hh}:${mm}`,
      durationMinutes,
      priority: block.task.priority,
      categoryId: block.task.categoryId,
      color: block.task.color,
      iconValue: block.task.iconValue,
    };
  });
}

interface RoutineTemplatesDialogProps {
  open: boolean;
  blocks: TimeBlockResponse[];
  applying: boolean;
  onClose: () => void;
  onApply: (template: RoutineTemplate) => void;
  onNotify: (message: string) => void;
}

export function RoutineTemplatesDialog({
  open,
  blocks,
  applying,
  onClose,
  onApply,
  onNotify,
}: RoutineTemplatesDialogProps) {
  const { t } = useTranslation();
  const [templates, setTemplates] = useState<RoutineTemplate[]>([]);
  const [name, setName] = useState('');

  useEffect(() => {
    if (open) {
      setTemplates(readTemplates());
      setName('');
    }
  }, [open]);

  if (!open) return null;

  const handleSave = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || blocks.length === 0) return;
    const next: RoutineTemplate = {
      id: `${Date.now()}`,
      name: trimmed,
      items: blocksToTemplateItems(blocks),
      createdAt: new Date().toISOString(),
    };
    const updated = [next, ...templates];
    setTemplates(updated);
    writeTemplates(updated);
    setName('');
    onNotify(t('templates.saved'));
  };

  const handleDelete = (id: string): void => {
    const updated = templates.filter((tpl) => tpl.id !== id);
    setTemplates(updated);
    writeTemplates(updated);
    onNotify(t('templates.deleted'));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t('templates.title')}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
      />
      <div className="relative z-10 flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-[0_24px_64px_rgba(0,0,0,0.5)] sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text)]">
              <Layers className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('templates.title')}</span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--muted)]">{t('templates.description')}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label={t('timeline.cancel')}>
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Save current day form */}
          <form onSubmit={handleSave} className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
              <BookmarkPlus className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('templates.saveCurrent')}</span>
            </p>
            {blocks.length === 0 ? (
              <p className="text-[11px] text-[var(--muted)]">{t('templates.noBlocksToday')}</p>
            ) : (
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <Input
                    value={name}
                    placeholder={t('templates.namePlaceholder')}
                    maxLength={60}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <Button type="submit" size="sm" disabled={!name.trim()}>
                  {t('templates.save')}
                </Button>
              </div>
            )}
          </form>

          {/* Saved templates list */}
          {templates.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--muted)]">{t('templates.empty')}</p>
          ) : (
            <div className="space-y-2">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/40 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text)]">{tpl.name}</p>
                    <p className="text-[11px] text-[var(--muted)] tabular-nums">
                      {t('templates.blocksCount', { count: tpl.items.length })}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      loading={applying}
                      onClick={() => onApply(tpl)}
                    >
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>{t('templates.apply')}</span>
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-[var(--muted)] hover:text-[var(--danger)]"
                      aria-label={`Delete ${tpl.name}`}
                      onClick={() => handleDelete(tpl.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
