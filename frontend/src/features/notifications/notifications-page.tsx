import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  Bell,
  CalendarArrowUp,
  Check,
  Clock,
  Lock,
  Settings,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { EmptyState, PageHeader, TaskIcon } from '../../components/shared';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Skeleton } from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { useAuthStore } from '../../stores/auth.store';
import { useToastStore } from '../../stores/toast.store';
import { useUiStore } from '../../stores/ui.store';
import type {
  PreferencesResponse,
  TimeBlockResponse,
  UpdateTaskRequest,
} from '../../types/generated/api.types';
import {
  formatDurationLabel,
  formatLocalDateKey,
  formatTimeLabel,
  getDayBoundsIso,
} from '../timeline/timeline-utils';

function formatCountdown(minutes: number, isArabic: boolean): string {
  if (minutes <= 0) return isArabic ? 'الآن' : 'Now';
  if (minutes < 60) return isArabic ? `بعد ${minutes} د` : `In ${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return isArabic ? `بعد ${h} س` : `In ${h}h`;
  return isArabic ? `بعد ${h} س ${m} د` : `In ${h}h ${m}m`;
}

export function NotificationsPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const initialized = useAuthStore((state) => state.initialized);
  const showToast = useToastStore((state) => state.showToast);
  const language = useUiStore((state) => state.language);
  const isArabic = language === 'ar';
  const locale = isArabic ? 'ar-EG' : 'en-US';

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const todayKey = formatLocalDateKey(new Date());
  const bounds = getDayBoundsIso(todayKey);

  const prefsQuery = useQuery({
    queryKey: ['preferences'],
    queryFn: () => apiRequest<PreferencesResponse>('/preferences', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const blocksQuery = useQuery({
    queryKey: ['time-blocks', todayKey],
    queryFn: () =>
      apiRequest<TimeBlockResponse[]>(
        `/time-blocks?startAt=${encodeURIComponent(bounds.startAt)}&endAt=${encodeURIComponent(bounds.endAt)}&localDate=${encodeURIComponent(todayKey)}`,
        { accessToken },
      ),
    enabled: Boolean(accessToken),
  });

  const use24h = (prefsQuery.data?.timeFormat ?? 'H24') === 'H24';
  const invalidate = (): void => {
    void queryClient.invalidateQueries({ queryKey: ['time-blocks'] });
    void queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const completeMutation = useMutation({
    mutationFn: (block: TimeBlockResponse) =>
      apiRequest(`/tasks/${block.taskId}`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({
          version: block.task.version,
          status: 'COMPLETED',
        } satisfies UpdateTaskRequest),
      }),
    onSuccess: () => {
      invalidate();
      showToast({ message: t('notificationsPage.markedDone'), variant: 'success', durationMs: 2500 });
    },
  });

  const moveTomorrowMutation = useMutation({
    mutationFn: (block: TimeBlockResponse) => {
      if (!block.startAt || !block.endAt) return Promise.resolve();
      const s = new Date(block.startAt);
      const e = new Date(block.endAt);
      s.setDate(s.getDate() + 1);
      e.setDate(e.getDate() + 1);
      return apiRequest(`/time-blocks/${block.id}`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({
          version: block.version,
          startAt: s.toISOString(),
          endAt: e.toISOString(),
        }),
      });
    },
    onSuccess: () => {
      invalidate();
      showToast({ message: t('notificationsPage.movedTomorrow'), variant: 'info', durationMs: 2500 });
    },
  });

  if (!initialized) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-56 rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={t('notificationsPage.title')}
          description={t('notificationsPage.description')}
        />
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={t('notificationsPage.title')}
          description={t('notificationsPage.signInPrompt')}
          action={
            <Link to="/login">
              <Button>{t('auth.signIn')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const pendingTimed = (blocksQuery.data ?? [])
    .filter(
      (b): b is TimeBlockResponse & { startAt: string; endAt: string } =>
        b.kind === 'TIMED' &&
        Boolean(b.startAt && b.endAt) &&
        (b.task.status === 'PENDING' || b.task.status === 'IN_PROGRESS') &&
        (b.task.progressPercent ?? 0) === 0,
    )
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

  const upcoming = pendingTimed.filter((b) => new Date(b.endAt).getTime() >= nowMs);
  const overdue = pendingTimed.filter((b) => new Date(b.endAt).getTime() < nowMs);

  const renderRow = (block: TimeBlockResponse & { startAt: string; endAt: string }, isOverdue: boolean) => {
    const start = new Date(block.startAt);
    const end = new Date(block.endAt);
    const durMin = Math.max(15, Math.round((end.getTime() - start.getTime()) / 60_000));
    const minsUntil = Math.ceil((start.getTime() - nowMs) / 60_000);
    const accent = block.task.color || '#0284c7';

    return (
      <div
        key={block.id}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            style={{ backgroundColor: `${accent}22`, color: accent }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          >
            <TaskIcon name={block.task.iconValue} className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--text)]">{block.task.title}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)] tabular-nums">
              <span>
                {formatTimeLabel(start, use24h, locale)} – {formatTimeLabel(end, use24h, locale)}
              </span>
              <span>· {formatDurationLabel(durMin)}</span>
              {!isOverdue && (
                <Badge variant="accent" className="px-2 py-0 text-[10px]">
                  {formatCountdown(minsUntil, isArabic)}
                </Badge>
              )}
              {isOverdue && (
                <Badge variant="warning" className="px-2 py-0 text-[10px]">
                  {t('notificationsPage.overdueBadge')}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {isOverdue && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => moveTomorrowMutation.mutate(block)}
            >
              <CalendarArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('notificationsPage.tomorrow')}</span>
            </Button>
          )}
          <Button size="sm" onClick={() => completeMutation.mutate(block)}>
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('notificationsPage.done')}</span>
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('notificationsPage.title')}
        description={t('notificationsPage.description')}
        actions={
          <Link to="/settings">
            <Button variant="outline" size="sm">
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('nav.settings')}</span>
            </Button>
          </Link>
        }
      />

      {blocksQuery.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : upcoming.length === 0 && overdue.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title={t('notificationsPage.emptyTitle')}
          description={t('notificationsPage.emptyDesc')}
          action={
            <Link to="/today">
              <Button>{t('nav.today')}</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {overdue.length > 0 && (
            <Card className="border-[var(--warning)]/40">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertCircle className="h-4 w-4 text-[var(--warning)]" aria-hidden="true" />
                  <span>{t('notificationsPage.overdueTitle')}</span>
                  <Badge variant="warning" className="tabular-nums">
                    {overdue.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {overdue.map((b) => renderRow(b, true))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>{t('notificationsPage.upcomingTitle')}</span>
                <Badge variant="neutral" className="tabular-nums">
                  {upcoming.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {upcoming.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--muted)]">
                  {t('notificationsPage.noUpcoming')}
                </p>
              ) : (
                upcoming.map((b) => renderRow(b, false))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
