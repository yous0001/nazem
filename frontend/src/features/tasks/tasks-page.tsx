import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CalendarClock,
  Check,
  CheckSquare,
  ListChecks,
  Lock,
  Pencil,
  Plus,
  Search,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, PageHeader, TaskIcon } from '../../components/shared';
import {
  Alert,
  Badge,
  type BadgeVariant,
  Button,
  Card,
  CardContent,
  CustomSelect,
  Input,
  Skeleton,
} from '../../components/ui';
import { ApiError, apiRequest } from '../../lib/api-client';
import { cn } from '../../lib/cn';
import { useAuthStore } from '../../stores/auth.store';
import { useUiStore } from '../../stores/ui.store';
import type {
  CategoryResponse,
  ChecklistItemResponse,
  PreferencesResponse,
  TaskPriority,
  TaskResponse,
  TaskStatus,
  TimeBlockResponse,
  UpdateTaskRequest,
} from '../../types/generated/api.types';
import { buildIsoForLocalDateTime, formatTimeLabel } from '../timeline/timeline-utils';
import { CreateTaskDialog, type CreateTaskSubmitPayload } from './create-task-dialog';
import { TaskInlineEditor } from './task-inline-editor';
import { TaskNotesPanel } from './task-notes-panel';

const PRIORITY_BADGE: Record<TaskPriority, BadgeVariant> = {
  LOW: 'neutral',
  MEDIUM: 'info',
  HIGH: 'warning',
  URGENT: 'danger',
};

interface TasksPageProps {
  mode: 'tasks' | 'inbox';
}

export function TasksPage({ mode }: TasksPageProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const accessToken = useAuthStore((state) => state.accessToken);
  const initialized = useAuthStore((state) => state.initialized);
  const language = useUiStore((state) => state.language);
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';

  const [createOpen, setCreateOpen] = useState(false);
  const [sharedDraftTitle, setSharedDraftTitle] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>(
    mode === 'inbox' ? 'PENDING' : '',
  );
  const [categoryFilter, setCategoryFilter] = useState('');
  const [includeTimelineOnly, setIncludeTimelineOnly] = useState(false);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);
  const [checklistDrafts, setChecklistDrafts] = useState<Record<string, string>>({});
  const [expandedChecklists, setExpandedChecklists] = useState<Record<string, boolean>>({});
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  // Support PWA Web Share Target (/inbox?title=...&text=...&url=...)
  useEffect(() => {
    const sharedTitle = searchParams.get('title')?.trim();
    const sharedText = searchParams.get('text')?.trim();
    const sharedUrl = searchParams.get('url')?.trim();
    const combined = [sharedTitle, sharedText, sharedUrl].filter(Boolean).join(' — ');
    if (combined) {
      setSharedDraftTitle(combined.slice(0, 240));
      setCreateOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (statusFilter) params.set('status', statusFilter);
  if (categoryFilter === '__none__') {
    params.set('uncategorized', 'true');
  } else if (categoryFilter) {
    params.set('categoryId', categoryFilter);
  }
  if (includeTimelineOnly) params.set('includeTimelineOnly', 'true');
  const queryString = params.toString();

  const tasksQuery = useQuery({
    queryKey: ['tasks', mode, queryString],
    queryFn: () =>
      apiRequest<TaskResponse[]>(`/tasks${queryString ? `?${queryString}` : ''}`, { accessToken }),
    enabled: Boolean(accessToken),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<CategoryResponse[]>('/categories', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const prefsQuery = useQuery({
    queryKey: ['preferences'],
    queryFn: () => apiRequest<PreferencesResponse>('/preferences', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const categories = categoriesQuery.data ?? [];
  const categoriesById = new Map(categories.map((c) => [c.id, c]));
  const use24h = (prefsQuery.data?.timeFormat ?? 'H24') === 'H24';

  const formatScheduleBadge = (task: TaskResponse): string | null => {
    const sb = task.scheduledBlock;
    if (sb) {
      if (sb.kind === 'ALL_DAY' && sb.localDate) {
        const [y, m, d] = sb.localDate.split('-').map(Number);
        const dateStr = new Intl.DateTimeFormat(locale, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }).format(new Date(y, (m || 1) - 1, d || 1));
        return `${dateStr} · ${t('timeline.allDay')}`;
      }
      if (sb.startAt && sb.endAt) {
        const s = new Date(sb.startAt);
        const e = new Date(sb.endAt);
        const dateStr = new Intl.DateTimeFormat(locale, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }).format(s);
        return `${dateStr} · ${formatTimeLabel(s, use24h, locale)} – ${formatTimeLabel(e, use24h, locale)}`;
      }
    }
    if (task.deadlineDate) {
      const [y, m, d] = task.deadlineDate.split('-').map(Number);
      return new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }).format(new Date(y, (m || 1) - 1, d || 1));
    }
    return null;
  };

  const invalidateTasks = (): void => {
    void queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const createMutation = useMutation({
    mutationFn: async (payload: CreateTaskSubmitPayload) => {
      const created = await apiRequest<TaskResponse>('/tasks', {
        method: 'POST',
        accessToken,
        body: JSON.stringify(payload.task),
      });
      if (payload.schedule) {
        const timezone =
          prefsQuery.data?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        const startIso = buildIsoForLocalDateTime(
          payload.schedule.date,
          payload.schedule.startTime,
        );
        const endIso = new Date(
          new Date(startIso).getTime() + payload.schedule.durationMinutes * 60_000,
        ).toISOString();
        await apiRequest<TimeBlockResponse>('/time-blocks', {
          method: 'POST',
          accessToken,
          body: JSON.stringify({
            taskId: created.id,
            kind: 'TIMED',
            startAt: startIso,
            endAt: endIso,
            timezone,
          }),
        });
      }
      return created;
    },
    onSuccess: () => {
      setCreateOpen(false);
      setSharedDraftTitle('');
      invalidateTasks();
      void queryClient.invalidateQueries({ queryKey: ['time-blocks'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskRequest }) =>
      apiRequest<TaskResponse>(`/tasks/${id}`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      setConflictMessage(null);
      setEditingTaskId(null);
      invalidateTasks();
    },
    onError: (err: unknown) => {
      if (err instanceof ApiError && err.statusCode === 409) {
        setConflictMessage(t('tasks.conflictError'));
        invalidateTasks();
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ status: string }>(`/tasks/${id}`, { method: 'DELETE', accessToken }),
    onSuccess: invalidateTasks,
  });

  const addChecklistMutation = useMutation({
    mutationFn: ({ taskId, title }: { taskId: string; title: string }) =>
      apiRequest<ChecklistItemResponse>(`/tasks/${taskId}/checklist`, {
        method: 'POST',
        accessToken,
        body: JSON.stringify({ title }),
      }),
    onSuccess: (_data, vars) => {
      setChecklistDrafts((prev) => ({ ...prev, [vars.taskId]: '' }));
      invalidateTasks();
    },
  });

  const toggleChecklistMutation = useMutation({
    mutationFn: ({
      taskId,
      itemId,
      isCompleted,
    }: {
      taskId: string;
      itemId: string;
      isCompleted: boolean;
    }) =>
      apiRequest<ChecklistItemResponse>(`/tasks/${taskId}/checklist/${itemId}`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({ isCompleted }),
      }),
    onSuccess: invalidateTasks,
  });

  const deleteChecklistMutation = useMutation({
    mutationFn: ({ taskId, itemId }: { taskId: string; itemId: string }) =>
      apiRequest<{ status: string }>(`/tasks/${taskId}/checklist/${itemId}`, {
        method: 'DELETE',
        accessToken,
      }),
    onSuccess: invalidateTasks,
  });

  const title = mode === 'inbox' ? t('tasks.inboxTitle') : t('tasks.title');
  const description = mode === 'inbox' ? t('tasks.inboxDescription') : t('tasks.description');

  if (!initialized) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-48 rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={title}
          description={t('tasks.signInPrompt')}
          action={
            <Link to="/login">
              <Button>{t('auth.signIn')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const tasks = tasksQuery.data ?? [];
  const completedCount = tasks.filter((task) => task.status === 'COMPLETED').length;

  return (
    <div className="space-y-4 pb-20 sm:pb-8">
      <PageHeader
        title={title}
        description={description}
        badge={
          <div className="flex items-center gap-1.5">
            <Badge variant="neutral" className="tabular-nums">
              {t('tasks.totalCount', { count: tasks.length })}
            </Badge>
            <Badge variant="success" className="tabular-nums">
              {t('tasks.completedCount', { count: completedCount })}
            </Badge>
          </div>
        }
        actions={
          <Button
            onClick={() => {
              setSharedDraftTitle('');
              setCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t('tasks.createCardTitle')}</span>
          </Button>
        }
      />

      {/* Responsive Search & Filters Bar */}
      <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <div className="sm:w-56">
          <Input
            type="search"
            value={search}
            leadingIcon={<Search className="h-3.5 w-3.5" />}
            placeholder={t('tasks.searchPlaceholder')}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <div className="sm:w-40">
            <CustomSelect
              value={statusFilter}
              ariaLabel={t('tasks.allStatuses')}
              placeholder={t('tasks.allStatuses')}
              onChange={(val) => setStatusFilter(val as TaskStatus | '')}
              options={[
                { value: '', label: t('tasks.allStatuses') },
                { value: 'PENDING', label: t('tasks.status.PENDING'), color: '#64748b' },
                { value: 'IN_PROGRESS', label: t('tasks.status.IN_PROGRESS'), color: '#6366f1' },
                { value: 'COMPLETED', label: t('tasks.status.COMPLETED'), color: '#22c55e' },
                { value: 'SKIPPED', label: t('tasks.status.SKIPPED'), color: '#f97316' },
              ]}
            />
          </div>

          {categories.length > 0 && (
            <div className="sm:w-44">
              <CustomSelect
                value={categoryFilter}
                ariaLabel={t('categories.all')}
                placeholder={t('categories.all')}
                onChange={setCategoryFilter}
                options={[
                  { value: '', label: t('categories.all') },
                  { value: '__none__', label: t('categories.none'), color: '#64748b' },
                  ...categories.map((cat) => ({
                    value: cat.id,
                    label: cat.name,
                    color: cat.color || '#6366f1',
                    icon: <TaskIcon name={cat.icon} className="h-3.5 w-3.5" />,
                  })),
                ]}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIncludeTimelineOnly((prev) => !prev)}
          className={cn(
            'w-fit cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-all sm:ms-auto',
            includeTimelineOnly
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]',
          )}
        >
          {t('tasks.includeTimelineOnly')}
        </button>
      </div>

      {conflictMessage && <Alert variant="warning">{conflictMessage}</Alert>}

      {tasksQuery.isLoading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title={t('tasks.emptyTitle')}
          description={t('tasks.empty')}
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t('tasks.createCardTitle')}</span>
            </Button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {tasks.map((task) => {
            const isCompleted = task.status === 'COMPLETED';
            const draft = checklistDrafts[task.id] ?? '';
            const totalSteps = task.checklistItems.length;
            const doneSteps = task.checklistItems.filter((i) => i.isCompleted).length;
            const isChecklistOpen = Boolean(expandedChecklists[task.id]);
            const isNotesOpen = Boolean(expandedNotes[task.id]);
            const notesCount = task.notesCount ?? 0;
            const openNotesCount = task.openNotesCount ?? 0;
            const schedLabel = formatScheduleBadge(task);
            const cat = task.categoryId ? categoriesById.get(task.categoryId) : undefined;

            return (
              <Card
                key={task.id}
                className="transition-all hover:-translate-y-px hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]"
              >
                <CardContent className="p-3.5 sm:p-4">
                  {editingTaskId === task.id ? (
                    <TaskInlineEditor
                      task={task}
                      categories={categories}
                      saving={updateMutation.isPending}
                      onCancel={() => setEditingTaskId(null)}
                      onSave={(patch) =>
                        updateMutation.mutate({
                          id: task.id,
                          data: {
                            version: task.version,
                            ...patch,
                          },
                        })
                      }
                    />
                  ) : (
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:gap-3">
                        <button
                          type="button"
                          aria-label={task.title}
                          onClick={() =>
                            updateMutation.mutate({
                              id: task.id,
                              data: {
                                version: task.version,
                                status: isCompleted ? 'PENDING' : 'COMPLETED',
                              },
                            })
                          }
                          className={cn(
                            'mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
                            isCompleted
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                              : 'border-[var(--border-strong)] hover:border-[var(--accent)]',
                          )}
                        >
                          {isCompleted && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingTaskId(task.id)}
                          title="Edit task"
                          aria-label="Edit task"
                          style={
                            task.color
                              ? { backgroundColor: `${task.color}22`, color: task.color }
                              : undefined
                          }
                          className="mt-0.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] transition-transform hover:scale-105"
                        >
                          <TaskIcon name={task.iconValue} className="h-3.5 w-3.5" />
                        </button>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <h3
                            onClick={() => setEditingTaskId(task.id)}
                            className={cn(
                              'cursor-pointer truncate text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)]',
                              isCompleted && 'text-[var(--muted)] line-through',
                            )}
                          >
                            {task.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant={PRIORITY_BADGE[task.priority]}>
                              {t(`tasks.priority.${task.priority}`)}
                            </Badge>
                            <Badge variant="neutral">{t(`tasks.status.${task.status}`)}</Badge>
                            {(task.progressPercent ?? 0) > 0 &&
                              (task.progressPercent ?? 0) < 100 && (
                                <Badge variant="accent" className="tabular-nums">
                                  {task.progressPercent}%
                                </Badge>
                              )}
                            {cat && (
                              <span
                                style={{
                                  backgroundColor: `${cat.color || '#6366f1'}20`,
                                  color: cat.color || '#6366f1',
                                }}
                                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                              >
                                <TaskIcon name={cat.icon} className="h-3 w-3" />
                                <span>{cat.name}</span>
                              </span>
                            )}
                            {schedLabel && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted)] tabular-nums">
                                <CalendarClock className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>{schedLabel}</span>
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedChecklists((prev) => ({
                                  ...prev,
                                  [task.id]: !prev[task.id],
                                }))
                              }
                              className={cn(
                                'inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors tabular-nums',
                                isChecklistOpen || totalSteps > 0
                                  ? 'border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                                  : 'border-transparent text-[var(--muted)] hover:border-[var(--border)] hover:text-[var(--text)]',
                              )}
                            >
                              <ListChecks className="h-3 w-3" aria-hidden="true" />
                              <span>{totalSteps > 0 ? `${doneSteps}/${totalSteps}` : '+'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedNotes((prev) => ({
                                  ...prev,
                                  [task.id]: !prev[task.id],
                                }))
                              }
                              className={cn(
                                'inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors tabular-nums',
                                isNotesOpen || notesCount > 0
                                  ? openNotesCount > 0
                                    ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                                    : 'border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                                  : 'border-transparent text-[var(--muted)] hover:border-[var(--border)] hover:text-[var(--text)]',
                              )}
                            >
                              <StickyNote className="h-3 w-3" aria-hidden="true" />
                              <span>
                                {notesCount > 0
                                  ? openNotesCount > 0
                                    ? `${openNotesCount}/${notesCount}`
                                    : `${notesCount}`
                                  : t('notes.button')}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit task"
                          onClick={() => setEditingTaskId(task.id)}
                          className="h-8 w-8 text-[var(--muted)] hover:text-[var(--accent)]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={t('tasks.deleteTask')}
                          onClick={() => deleteMutation.mutate(task.id)}
                          className="h-8 w-8 text-[var(--muted)] hover:text-[var(--danger)]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {isChecklistOpen && (
                    <div className="mt-3 space-y-2 border-t border-[var(--border)] pt-3 sm:ps-9">
                      {task.checklistItems.length > 0 && (
                        <ul className="space-y-1.5">
                          {task.checklistItems.map((item) => (
                            <li
                              key={item.id}
                              className="group flex items-center justify-between gap-2"
                            >
                              <label className="flex min-w-0 cursor-pointer items-center gap-2 text-xs">
                                <input
                                  type="checkbox"
                                  checked={item.isCompleted}
                                  onChange={() =>
                                    toggleChecklistMutation.mutate({
                                      taskId: task.id,
                                      itemId: item.id,
                                      isCompleted: !item.isCompleted,
                                    })
                                  }
                                  className="h-3.5 w-3.5 rounded border-[var(--border-strong)] accent-[var(--accent)]"
                                />
                                <span
                                  className={cn(
                                    'truncate text-[var(--text-secondary)]',
                                    item.isCompleted && 'text-[var(--muted)] line-through',
                                  )}
                                >
                                  {item.title}
                                </span>
                              </label>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={t('tasks.deleteItem')}
                                onClick={() =>
                                  deleteChecklistMutation.mutate({
                                    taskId: task.id,
                                    itemId: item.id,
                                  })
                                }
                                className="h-6 w-6 opacity-60 hover:text-[var(--danger)] hover:opacity-100"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </Button>
                            </li>
                          ))}
                        </ul>
                      )}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const itemTitle = draft.trim();
                          if (!itemTitle) return;
                          addChecklistMutation.mutate({ taskId: task.id, title: itemTitle });
                        }}
                      >
                        <Input
                          type="text"
                          value={draft}
                          placeholder={t('tasks.checklistPlaceholder')}
                          className="h-8 bg-[var(--bg)] text-xs"
                          onChange={(e) =>
                            setChecklistDrafts((prev) => ({ ...prev, [task.id]: e.target.value }))
                          }
                        />
                      </form>
                    </div>
                  )}

                  {isNotesOpen && (
                    <div className="mt-3 border-t border-[var(--border)] pt-3 sm:ps-9">
                      <TaskNotesPanel taskId={task.id} />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Mobile Floating Action Button (FAB) */}
      <button
        type="button"
        aria-label={t('tasks.createCardTitle')}
        onClick={() => {
          setSharedDraftTitle('');
          setCreateOpen(true);
        }}
        className="btn-accent-gradient fixed bottom-5 end-5 z-30 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full text-white shadow-[0_12px_32px_rgba(124,58,237,0.5)] transition-transform active:scale-95 sm:hidden"
      >
        <Plus className="h-6 w-6" aria-hidden="true" />
      </button>

      <CreateTaskDialog
        open={createOpen}
        categories={categories}
        initialTitle={sharedDraftTitle}
        defaultDuration={prefsQuery.data?.defaultTaskDurationMinutes ?? 30}
        use24h={use24h}
        submitting={createMutation.isPending}
        onClose={() => setCreateOpen(false)}
        onSubmit={(payload) => createMutation.mutate(payload)}
      />
    </div>
  );
}
