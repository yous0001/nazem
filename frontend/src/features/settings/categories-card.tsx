import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderKanban, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TaskIcon, TaskIconPicker } from '../../components/shared';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { cn } from '../../lib/cn';
import { useToastStore } from '../../stores/toast.store';
import type { CategoryResponse, SpaceResponse } from '../../types/generated/api.types';
import { STRUCTURED_COLORS } from '../timeline/timeline-utils';

interface CategoriesCardProps {
  accessToken: string;
}

export function CategoriesCard({ accessToken }: CategoriesCardProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(STRUCTURED_COLORS[0]);
  const [icon, setIcon] = useState<string | null>('briefcase');
  const [showIcons, setShowIcons] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const spacesQuery = useQuery({
    queryKey: ['spaces'],
    queryFn: () => apiRequest<SpaceResponse[]>('/spaces', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<CategoryResponse[]>('/categories', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const defaultSpaceId =
    spacesQuery.data?.find((s) => s.isDefault)?.id ?? spacesQuery.data?.[0]?.id;

  const invalidate = (): void => {
    void queryClient.invalidateQueries({ queryKey: ['categories'] });
  };

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest<CategoryResponse>('/categories', {
        method: 'POST',
        accessToken,
        body: JSON.stringify({
          ...(defaultSpaceId ? { spaceId: defaultSpaceId } : {}),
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

  const handleCreate = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!name.trim()) return;
    setErrorMsg(null);
    createMutation.mutate();
  };

  const categories = categoriesQuery.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FolderKanban className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('categories.title')}</span>
        </CardTitle>
        <CardDescription>{t('categories.description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowIcons((prev) => !prev)}
              style={{ backgroundColor: `${color}22`, color, borderColor: `${color}66` }}
              aria-label={t('timeline.iconLabel')}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-transform hover:scale-105"
            >
              <TaskIcon name={icon} className="h-4 w-4" />
            </button>
            <div className="min-w-[160px] flex-1">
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

          {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}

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

          {showIcons && <TaskIconPicker value={icon} color={color} onChange={setIcon} />}
        </form>

        {categories.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--border)] py-4 text-center text-xs text-[var(--muted)]">
            {t('categories.empty')}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const catColor = cat.color || '#6366f1';
              return (
                <div
                  key={cat.id}
                  style={{ backgroundColor: `${catColor}18`, borderColor: `${catColor}44` }}
                  className="inline-flex items-center gap-2 rounded-full border py-1 pe-1.5 ps-2.5 text-xs font-medium text-[var(--text)]"
                >
                  <span style={{ color: catColor }}>
                    <TaskIcon name={cat.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span>{cat.name}</span>
                  <button
                    type="button"
                    aria-label={`Delete ${cat.name}`}
                    onClick={() => deleteMutation.mutate(cat.id)}
                    className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
