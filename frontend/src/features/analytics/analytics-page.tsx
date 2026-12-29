import { useQuery } from '@tanstack/react-query';
import { BarChart3, CheckCircle2, Flame, FolderKanban, Lock, Target, Timer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { EmptyState, PageHeader, TaskIcon } from '../../components/shared';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { useAuthStore } from '../../stores/auth.store';
import type {
  CategoryResponse,
  FocusSessionResponse,
  TaskPriority,
  TaskResponse,
  TaskStatus,
} from '../../types/generated/api.types';

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  LOW: '#64748b',
  MEDIUM: '#3b82f6',
  HIGH: '#f59e0b',
  URGENT: '#ef4444',
};

const STATUS_COLORS: Record<TaskStatus, string> = {
  PENDING: '#64748b',
  IN_PROGRESS: '#0284c7',
  COMPLETED: '#22c55e',
  SKIPPED: '#f97316',
};

export function AnalyticsPage() {
  const { t } = useTranslation();
  const accessToken = useAuthStore((state) => state.accessToken);
  const initialized = useAuthStore((state) => state.initialized);

  const tasksQuery = useQuery({
    queryKey: ['tasks', 'analytics'],
    queryFn: () => apiRequest<TaskResponse[]>('/tasks?includeTimelineOnly=true', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const focusQuery = useQuery({
    queryKey: ['focus', 'history'],
    queryFn: () => apiRequest<FocusSessionResponse[]>('/focus/history', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<CategoryResponse[]>('/categories', { accessToken }),
    enabled: Boolean(accessToken),
  });

  if (!initialized) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-56 rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('analytics.title')} description={t('analytics.description')} />
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={t('analytics.title')}
          description={t('analytics.signInPrompt')}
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
  const sessions = focusQuery.data ?? [];
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((item) => item.status === 'COMPLETED').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const completedSessions = sessions.filter((s) => s.status === 'COMPLETED');
  const totalFocusMinutes = Math.round(
    sessions.reduce((sum, s) => sum + s.elapsedSeconds, 0) / 60,
  );

  const byPriority: Record<TaskPriority, number> = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    URGENT: 0,
  };
  const byStatus: Record<TaskStatus, number> = {
    PENDING: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
    SKIPPED: 0,
  };
  for (const task of tasks) {
    byPriority[task.priority] += 1;
    byStatus[task.status] += 1;
  }

  const categoryBuckets = new Map<
    string,
    { name: string; color: string; icon: string | null; total: number; done: number }
  >();
  for (const cat of categoriesQuery.data ?? []) {
    categoryBuckets.set(cat.id, {
      name: cat.name,
      color: cat.color || '#0284c7',
      icon: cat.icon,
      total: 0,
      done: 0,
    });
  }
  let uncategorizedTotal = 0;
  let uncategorizedDone = 0;
  for (const task of tasks) {
    const bucket = task.categoryId ? categoryBuckets.get(task.categoryId) : undefined;
    if (bucket) {
      bucket.total += 1;
      if (task.status === 'COMPLETED') bucket.done += 1;
    } else {
      uncategorizedTotal += 1;
      if (task.status === 'COMPLETED') uncategorizedDone += 1;
    }
  }
  const categoryStats = Array.from(categoryBuckets.values()).sort((a, b) => b.total - a.total);
  if (uncategorizedTotal > 0) {
    categoryStats.push({
      name: t('categories.none'),
      color: '#64748b',
      icon: null,
      total: uncategorizedTotal,
      done: uncategorizedDone,
    });
  }

  const stats = [
    {
      label: t('analytics.completedTasks'),
      value: `${completedTasks} / ${totalTasks}`,
      Icon: CheckCircle2,
      color: '#22c55e',
    },
    {
      label: t('analytics.completionRate'),
      value: `${completionRate}%`,
      Icon: Target,
      color: 'var(--accent)',
    },
    {
      label: t('analytics.focusMinutes'),
      value: `${totalFocusMinutes}m`,
      Icon: Timer,
      color: '#06b6d4',
    },
    {
      label: t('analytics.focusSessions'),
      value: String(completedSessions.length),
      Icon: Flame,
      color: '#f59e0b',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={t('analytics.title')} description={t('analytics.description')} />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, Icon, color }) => (
          <Card key={label} className="surface-glass">
            <CardContent className="flex items-center justify-between gap-3 p-5">
              <div>
                <p className="text-xs font-medium text-[var(--muted)]">{label}</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[var(--text)] tabular-nums">
                  {value}
                </p>
              </div>
              <div
                style={{ backgroundColor: `${color}22`, color }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Breakdown Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('analytics.byPriority')}</span>
            </CardTitle>
            <CardDescription>{t('analytics.byPriorityDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {(['URGENT', 'HIGH', 'MEDIUM', 'LOW'] as TaskPriority[]).map((priority) => {
              const count = byPriority[priority];
              const pct = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
              return (
                <div key={priority} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text)]">
                      {t(`tasks.priority.${priority}`)}
                    </span>
                    <span className="text-[var(--muted)] tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                    <div
                      style={{ width: `${pct}%`, backgroundColor: PRIORITY_COLORS[priority] }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('analytics.byStatus')}</span>
            </CardTitle>
            <CardDescription>{t('analytics.byStatusDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {(['COMPLETED', 'IN_PROGRESS', 'PENDING', 'SKIPPED'] as TaskStatus[]).map((status) => {
              const count = byStatus[status];
              const pct = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text)]">
                      {t(`tasks.status.${status}`)}
                    </span>
                    <span className="text-[var(--muted)] tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                    <div
                      style={{ width: `${pct}%`, backgroundColor: STATUS_COLORS[status] }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Tasks by Category */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{t('analytics.byCategory')}</span>
          </CardTitle>
          <CardDescription>{t('analytics.byCategoryDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3.5">
          {categoryStats.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--muted)]">{t('categories.empty')}</p>
          ) : (
            categoryStats.map((cat) => {
              const pct = totalTasks > 0 ? Math.round((cat.total / totalTasks) * 100) : 0;
              return (
                <div key={cat.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-[var(--text)]">
                      <span
                        style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                      >
                        <TaskIcon name={cat.icon} className="h-3.5 w-3.5" fallback={FolderKanban} />
                      </span>
                      <span>{cat.name}</span>
                    </span>
                    <span className="text-[var(--muted)] tabular-nums">
                      {cat.done}/{cat.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                    <div
                      style={{ width: `${pct}%`, backgroundColor: cat.color }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
