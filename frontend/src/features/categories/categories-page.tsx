import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, FolderKanban, Lock, Pencil, Plus, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { EmptyState, PageHeader, TaskIcon, TaskIconPicker } from '../../components/shared';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Skeleton,
} from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { cn } from '../../lib/cn';
import { useAuthStore } from '../../stores/auth.store';
import { useToastStore } from '../../stores/toast.store';
import type { CategoryResponse, TaskResponse } from '../../types/generated/api.types';
import { STRUCTURED_COLORS } from '../timeline/timeline-utils';

export function CategoriesPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const initialized = useAuthStore((state) => state.initialized);
  const showToast = useToastStore((state) => state.showToast);

  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(STRUCTURED_COLORS[0]);
  const [icon, setIcon] = useState<string | null>('briefcase');
  const [showIcons, setShowIcons] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState<string>(STRUCTURED_COLORS[0]);
  const [editIcon, setEditIcon] = useState<string | null>(null);
  const [showEditIcons, setShowEditIcons] = useState(false);

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<CategoryResponse[]>('/categories', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const tasksQuery = useQuery({
    queryKey: ['tasks', 'categories-summary'],
    queryFn: () => apiRequest<TaskResponse[]>('/tasks?includeTimelineOnly=true', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const invalidate = (): void => {
    void queryClient.invalidateQueries({ queryKey: ['categories'] });
  };

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest<CategoryResponse>('/categories', {
        method: 'POST',
        accessToken,
        body: JSON.stringify({
          name: name.trim(),
          color,
          ...(icon ? { icon } : {}),
        }),
      }),
    onSuccess: () => {
      setName('');
      setShowIcons(false);
      setErrorMsg(null);
      invalidate();
      showToast({ message: t('categories.created'), variant: 'success', durationMs: 2500 });
    },
    onError: (err: unknown) => {
      setErrorMsg(err instanceof Error ? err.message : t('categories.error'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<CategoryResponse>(`/categories/${id}`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({
          name: editName.trim(),
          color: editColor,
          icon: editIcon,
        }),
      }),
    onSuccess: () => {
      setEditingId(null);
      setShowEditIcons(false);
      setErrorMsg(null);
      invalidate();
      showToast({ message: t('categories.updated'), variant: 'success', durationMs: 2500 });
    },
    onError: (err: unknown) => {
      setErrorMsg(err instanceof Error ? err.message : t('categories.error'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ status: string }>(`/categories/${id}`, {
        method: 'DELETE',
        accessToken,
      }),
    onSuccess: () => {
      setErrorMsg(null);
      invalidate();
      showToast({ message: t('categories.deleted'), variant: 'info', durationMs: 2500 });
    },
    onError: (err: unknown) => {
      setErrorMsg(err instanceof Error ? err.message : t('categories.error'));
    },
  });

  const startEdit = (cat: CategoryResponse): void => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditColor(cat.color || STRUCTURED_COLORS[0]);
    setEditIcon(cat.icon);
    setShowEditIcons(false);
  };

  const handleCreate = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!name.trim()) return;
    setErrorMsg(null);
    createMutation.mutate();
  };

  const handleUpdate = (event: FormEvent<HTMLFormElement>, id: string): void => {
    event.preventDefault();
    if (!editName.trim()) return;
    setErrorMsg(null);
    updateMutation.mutate(id);
  };

  if (!initialized) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-56 rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('categories.title')} description={t('categories.description')} />
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={t('categories.title')}
          description={t('categories.signInPrompt')}
          action={
            <Link to="/login">
              <Button>{t('auth.signIn')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const categories = categoriesQuery.data ?? [];
  const counts = new Map<string, { total: number; done: number }>();
  for (const task of tasksQuery.data ?? []) {
    if (!task.categoryId) continue;
    const prev = counts.get(task.categoryId) ?? { total: 0, done: 0 };
    prev.total += 1;
    if (task.status === 'COMPLETED') prev.done += 1;
    counts.set(task.categoryId, prev);
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t('categories.title')} description={t('categories.description')} />

      {/* Create Category Card */}
      <Card className="border-[var(--border-strong)]">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <FolderKanban className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{t('categories.createTitle')}</span>
          </CardTitle>
          <CardDescription>{t('categories.createDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowIcons((prev) => !prev)}
                style={{ backgroundColor: `${color}22`, color, borderColor: `${color}66` }}
                aria-label={t('timeline.iconLabel')}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-transform hover:scale-105"
              >
                <TaskIcon name={icon} className="h-4 w-4" />
              </button>
              <div className="min-w-[180px] flex-1">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('categories.namePlaceholder')}
                  maxLength={80}
                />
              </div>
              <Button type="submit" loading={createMutation.isPending} disabled={!name.trim()}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t('categories.add')}</span>
              </Button>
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

            {showIcons && <TaskIconPicker value={icon} color={color} onChange={setIcon} />}
          </form>
        </CardContent>
      </Card>

      {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}

      {/* Categories Grid */}
      {categoriesQuery.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title={t('categories.title')}
          description={t('categories.empty')}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const catColor = cat.color || '#0284c7';
            const stat = counts.get(cat.id) ?? { total: 0, done: 0 };
            const isEditing = editingId === cat.id;

            return (
              <Card key={cat.id} className="overflow-hidden border-[var(--border)]">
                <CardContent className="p-4">
                  {isEditing ? (
                    <form onSubmit={(e) => handleUpdate(e, cat.id)} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowEditIcons((prev) => !prev)}
                          style={{
                            backgroundColor: `${editColor}22`,
                            color: editColor,
                            borderColor: `${editColor}66`,
                          }}
                          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border"
                        >
                          <TaskIcon name={editIcon} className="h-4 w-4" />
                        </button>
                        <div className="min-w-0 flex-1">
                          <Input
                            value={editName}
                            maxLength={80}
                            onChange={(e) => setEditName(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {STRUCTURED_COLORS.map((swatch) => (
                          <button
                            key={swatch}
                            type="button"
                            onClick={() => setEditColor(swatch)}
                            style={{ backgroundColor: swatch }}
                            className={cn(
                              'h-5 w-5 cursor-pointer rounded-full',
                              editColor === swatch &&
                                'ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]',
                            )}
                          />
                        ))}
                      </div>
                      {showEditIcons && (
                        <TaskIconPicker
                          value={editIcon}
                          color={editColor}
                          onChange={setEditIcon}
                        />
                      )}
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(null)}
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="submit"
                          size="sm"
                          loading={updateMutation.isPending}
                          disabled={!editName.trim()}
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{t('settings.save')}</span>
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          style={{ backgroundColor: `${catColor}22`, color: catColor }}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                        >
                          <TaskIcon name={cat.icon} className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--text)]">
                            {cat.name}
                          </p>
                          <p className="text-xs text-[var(--muted)] tabular-nums">
                            {t('categories.tasksCount', { done: stat.done, total: stat.total })}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-[var(--muted)] hover:text-[var(--accent)]"
                          aria-label={`Edit ${cat.name}`}
                          onClick={() => startEdit(cat)}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-[var(--muted)] hover:text-[var(--danger)]"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => deleteMutation.mutate(cat.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
