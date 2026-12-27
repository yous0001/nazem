import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Circle,
  Eye,
  Pencil,
  Plus,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MarkdownContent } from '../../components/shared/markdown-content';
import { Badge, Button, Skeleton } from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { cn } from '../../lib/cn';
import { useAuthStore } from '../../stores/auth.store';
import type {
  CreateTaskNoteRequest,
  TaskNoteResponse,
  UpdateTaskNoteRequest,
} from '../../types/generated/api.types';

interface TaskNotesPanelProps {
  taskId: string;
}

export function TaskNotesPanel({ taskId }: TaskNotesPanelProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);

  const [draft, setDraft] = useState('');
  const [composerTab, setComposerTab] = useState<'write' | 'preview'>('write');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editTab, setEditTab] = useState<'write' | 'preview'>('write');

  const notesQuery = useQuery({
    queryKey: ['task-notes', taskId],
    queryFn: () =>
      apiRequest<TaskNoteResponse[]>(`/tasks/${taskId}/notes`, { accessToken }),
    enabled: Boolean(accessToken && taskId),
  });

  const invalidate = (): void => {
    void queryClient.invalidateQueries({ queryKey: ['task-notes', taskId] });
    void queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const addMutation = useMutation({
    mutationFn: (payload: CreateTaskNoteRequest) =>
      apiRequest<TaskNoteResponse>(`/tasks/${taskId}/notes`, {
        method: 'POST',
        accessToken,
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      setDraft('');
      setComposerTab('write');
      invalidate();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ noteId, data }: { noteId: string; data: UpdateTaskNoteRequest }) =>
      apiRequest<TaskNoteResponse>(`/tasks/${taskId}/notes/${noteId}`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      setEditingId(null);
      setEditDraft('');
      invalidate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (noteId: string) =>
      apiRequest<{ status: string }>(`/tasks/${taskId}/notes/${noteId}`, {
        method: 'DELETE',
        accessToken,
      }),
    onSuccess: invalidate,
  });

  const handleAdd = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const content = draft.trim();
    if (!content) return;
    addMutation.mutate({ content });
  };

  const notes = notesQuery.data ?? [];
  const openCount = notes.filter((n) => !n.isResolved).length;
  const resolvedCount = notes.length - openCount;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
          <StickyNote className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('notes.title')}</span>
        </div>
        {notes.length > 0 && (
          <div className="flex items-center gap-1">
            <Badge variant="info" className="tabular-nums">
              {t('notes.openCount', { count: openCount })}
            </Badge>
            {resolvedCount > 0 && (
              <Badge variant="success" className="tabular-nums">
                {t('notes.resolvedCount', { count: resolvedCount })}
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Add Note Composer */}
      <form
        onSubmit={handleAdd}
        className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setComposerTab('write')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 font-medium transition-colors',
                composerTab === 'write'
                  ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--text)]',
              )}
            >
              <Pencil className="h-3 w-3" aria-hidden="true" />
              <span>{t('notes.write')}</span>
            </button>
            <button
              type="button"
              onClick={() => setComposerTab('preview')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 font-medium transition-colors',
                composerTab === 'preview'
                  ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--text)]',
              )}
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              <span>{t('notes.preview')}</span>
            </button>
          </div>
          <span className="hidden text-[10px] text-[var(--muted)] sm:inline">
            {t('notes.markdownHint')}
          </span>
        </div>

        {composerTab === 'write' ? (
          <textarea
            rows={2}
            value={draft}
            placeholder={t('notes.placeholder')}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/40"
          />
        ) : (
          <div className="min-h-[56px] rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] p-2.5">
            {draft.trim() ? (
              <MarkdownContent content={draft} />
            ) : (
              <p className="text-[11px] italic text-[var(--muted)]">{t('notes.previewEmpty')}</p>
            )}
          </div>
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            className="h-7 px-2.5 text-xs"
            loading={addMutation.isPending}
            disabled={!draft.trim()}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('notes.add')}</span>
          </Button>
        </div>
      </form>

      {/* Notes List */}
      {notesQuery.isLoading ? (
        <Skeleton className="h-14 w-full rounded-xl" />
      ) : notes.length === 0 ? (
        <p className="py-1 text-center text-[11px] text-[var(--muted)]">{t('notes.empty')}</p>
      ) : (
        <div className="space-y-2">
          {notes.map((note) => {
            const isEditing = editingId === note.id;
            return (
              <div
                key={note.id}
                className={cn(
                  'rounded-xl border p-2.5 transition-colors',
                  note.isResolved
                    ? 'border-[var(--border)] bg-[var(--surface-subtle)]/60 opacity-80'
                    : 'border-[var(--border-strong)] bg-[var(--surface)]',
                )}
              >
                {isEditing ? (
                  <div className="space-y-2">
                    <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setEditTab('write')}
                        className={cn(
                          'cursor-pointer rounded-md px-2 py-0.5 font-medium',
                          editTab === 'write'
                            ? 'bg-[var(--surface)] text-[var(--text)]'
                            : 'text-[var(--muted)]',
                        )}
                      >
                        {t('notes.write')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditTab('preview')}
                        className={cn(
                          'cursor-pointer rounded-md px-2 py-0.5 font-medium',
                          editTab === 'preview'
                            ? 'bg-[var(--surface)] text-[var(--text)]'
                            : 'text-[var(--muted)]',
                        )}
                      >
                        {t('notes.preview')}
                      </button>
                    </div>
                    {editTab === 'write' ? (
                      <textarea
                        rows={3}
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        className="w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    ) : (
                      <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--bg)] p-2">
                        <MarkdownContent content={editDraft} />
                      </div>
                    )}
                    <div className="flex justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => setEditingId(null)}
                      >
                        {t('timeline.cancel')}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        className="h-7 text-xs"
                        loading={updateMutation.isPending}
                        disabled={!editDraft.trim()}
                        onClick={() =>
                          updateMutation.mutate({
                            noteId: note.id,
                            data: { content: editDraft.trim() },
                          })
                        }
                      >
                        {t('settings.save')}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <MarkdownContent
                      content={note.content}
                      className={cn(note.isResolved && 'line-through decoration-[var(--muted)]/50')}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)]/70 pt-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateMutation.mutate({
                            noteId: note.id,
                            data: { isResolved: !note.isResolved },
                          })
                        }
                        className={cn(
                          'inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors',
                          note.isResolved
                            ? 'border-[var(--success)]/40 bg-[var(--success)]/12 text-[var(--success)] hover:bg-[var(--success)]/20'
                            : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--muted)] hover:border-[var(--success)]/50 hover:text-[var(--success)]',
                        )}
                      >
                        {note.isResolved ? (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Circle className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{note.isResolved ? t('notes.resolved') : t('notes.resolve')}</span>
                      </button>

                      <div className="flex items-center gap-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-[var(--muted)] hover:text-[var(--accent)]"
                          aria-label={t('notes.edit')}
                          onClick={() => {
                            setEditingId(note.id);
                            setEditDraft(note.content);
                            setEditTab('write');
                          }}
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-[var(--muted)] hover:text-[var(--danger)]"
                          aria-label={t('notes.delete')}
                          onClick={() => deleteMutation.mutate(note.id)}
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
