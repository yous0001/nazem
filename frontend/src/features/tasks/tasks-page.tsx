import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, Check, CheckSquare, Lock, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, PageHeader, TaskIcon, TaskIconPicker } from '../../components/shared';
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
  CreateTaskRequest,
  PreferencesResponse,
  TaskPriority,
  TaskResponse,
  TaskStatus,
  UpdateTaskRequest,
} from '../../types/generated/api.types';
import { formatTimeLabel } from '../timeline/timeline-utils';

import { TaskInlineEditor } from './task-inline-editor';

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

  const [newTitle, setNewTitle] = useState('');

  // Support PWA Web Share Target (/inbox?title=...&text=...&url=...)
  useEffect(() => {
    const sharedTitle = searchParams.get('title')?.trim();
    const sharedText = searchParams.get('text')?.trim();
    const sharedUrl = searchParams.get('url')?.trim();
    const combined = [sharedTitle, sharedText, sharedUrl].filter(Boolean).join(' — ');
    if (combined) {
      setNewTitle(combined.slice(0, 240));
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  const [newPriority, setNewPriority] = useState<TaskPriority>('MEDIUM');
  const [newCategoryId, setNewCategoryId] = useState('');
  const [newIcon, setNewIcon] = useState<string | null>('sparkles');
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>(
    mode === 'inbox' ? 'PENDING' : '',
  );
  const [categoryFilter, setCategoryFilter] = useState('');
  const [includeTimelineOnly, setIncludeTimelineOnly] = useState(false);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);
  const [checklistDrafts, setChecklistDrafts] = useState<Record<string, string>>({});
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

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

  const categories = categoriesQuery.data ?? [];
  const categoriesById = new Map(categories.map((c) => [c.id, c]));

  const invalidate = (): void => {
    void queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: CreateTaskRequest) =>
      apiRequest<TaskResponse>('/tasks', {
        method: 'POST',
        accessToken,
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      setNewTitle('');
      invalidate();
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
      invalidate();
    },
    onError: (err: unknown) => {
      if (err instanceof ApiError && err.statusCode === 409) {
        setConflictMessage(t('tasks.conflictError'));
        invalidate();
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ status: string }>(`/tasks/${id}`, { method: 'DELETE', accessToken }),
    onSuccess: invalidate,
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
      invalidate();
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
    onSuccess: invalidate,
  });

  const deleteChecklistMutation = useMutation({
    mutationFn: ({ taskId, itemId }: { taskId: string; itemId: string }) =>
      apiRequest<{ status: string }>(`/tasks/${taskId}/checklist/${itemId}`, {
        method: 'DELETE',
        accessToken,
      }),
    onSuccess: invalidate,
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

  const handleCreate = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    createMutation.mutate({
      title: trimmed,
      priority: newPriority,
      ...(newCategoryId ? { categoryId: newCategoryId } : {}),
      ...(newIcon ? { iconType: 'lucide', iconValue: newIcon } : {}),
    });
    setIconPickerOpen(false);
  };

  return (
    <div className="space-y-5">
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
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-48">
              <Input
                type="search"
                value={search}
                leadingIcon={<Search className="h-3.5 w-3.5" />}
                placeholder={t('tasks.searchPlaceholder')}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="w-40">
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
              <div className="w-40">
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
        }
      />

      <Card className="border-[var(--accent)]/30 border-s-[3px] border-s-[var(--accent)] bg-gradient-to-r from-[var(--accent-soft)]/40 to-[var(--surface)]">
        <CardContent className="space-y-3 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('tasks.createCardTitle')}</span>
          </p>
          <form onSubmit={handleCreate} className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              title={t('timeline.iconLabel')}
              aria-label={t('timeline.iconLabel')}
              onClick={() => setIconPickerOpen((prev) => !prev)}
              className={cn(
                'flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors',
                iconPickerOpen
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
              )}
            >
              <TaskIcon name={newIcon} className="h-4 w-4" />
            </button>
            <div className="min-w-[200px] flex-1">
              <Input
                type="text"
                value={newTitle}
                placeholder={t('tasks.newPlaceholder')}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>
            <div className="w-32">
              <CustomSelect
                value={newPriority}
                ariaLabel="Priority"
                onChange={(val) => setNewPriority(val as TaskPriority)}
                options={[
                  { value: 'LOW', label: t('tasks.priority.LOW'), color: '#64748b' },
                  { value: 'MEDIUM', label: t('tasks.priority.MEDIUM'), color: '#3b82f6' },
                  { value: 'HIGH', label: t('tasks.priority.HIGH'), color: '#f59e0b' },
                  { value: 'URGENT', label: t('tasks.priority.URGENT'), color: '#ef4444' },
                ]}
              />
            </div>
            {categories.length > 0 && (
              <div className="w-40">
                <CustomSelect
                  value={newCategoryId}
                  ariaLabel={t('categories.label')}
                  placeholder={t('categories.none')}
                  onChange={(nextId) => {
                    setNewCategoryId(nextId);
                    const matched = categoriesById.get(nextId);
                    if (matched?.icon) setNewIcon(matched.icon);
                  }}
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
            )}
            <Button type="submit" loading={createMutation.isPending}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t('tasks.add')}</span>
            </Button>
          </form>
          {iconPickerOpen && (
            <div className="border-t border-[var(--border)] pt-3">
              <TaskIconPicker value={newIcon} onChange={setNewIcon} />
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">

        <button
          type="button"
          onClick={() => setIncludeTimelineOnly((prev) => !prev)}
          className={cn(
            'cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-all',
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
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title={t('tasks.emptyTitle')}
          description={t('tasks.empty')}
        />
      ) : (
        <div className="space-y-2.5">
          {tasks.map((task) => {
            const isCompleted = task.status === 'COMPLETED';
            const draft = checklistDrafts[task.id] ?? '';
            return (
              <Card
                key={task.id}
                className="hover:-translate-y-px hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]"
              >
                <CardContent className="p-4">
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
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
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

                        <div className="min-w-0 space-y-1.5">
                          <h3
                            onClick={() => setEditingTaskId(task.id)}
                            className={cn(
                              'cursor-pointer text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]',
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
                            {task.categoryId && categoriesById.get(task.categoryId) && (
                              <span
                                style={{
                                  backgroundColor: `${categoriesById.get(task.categoryId)?.color || '#6366f1'}20`,
                                  color: categoriesById.get(task.categoryId)?.color || '#6366f1',
                                }}
                                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                              >
                                <TaskIcon
                                  name={categoriesById.get(task.categoryId)?.icon}
                                  className="h-3 w-3"
                                />
                                <span>{categoriesById.get(task.categoryId)?.name}</span>
                              </span>
                            )}
                            {formatScheduleBadge(task) && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted)] tabular-nums">
                                <CalendarClock className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>{formatScheduleBadge(task)}</span>
                              </span>
                            )}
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

                  {task.checklistItems.length > 0 && (
                    <ul className="mt-3 space-y-1.5 border-t border-[var(--border)] pt-3 ps-8">
                      {task.checklistItems.map((item) => (
                        <li key={item.id} className="group flex items-center justify-between gap-2">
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
                              deleteChecklistMutation.mutate({ taskId: task.id, itemId: item.id })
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
                    className="mt-3 ps-8"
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
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
