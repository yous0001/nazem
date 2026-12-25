import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState, PageHeader } from '../../components/shared';
import { Alert, Badge, Button, Card, CardContent, CardHeader, CardTitle, Skeleton } from '../../components/ui';
import { ApiError, apiRequest } from '../../lib/api-client';
import { cn } from '../../lib/cn';
import { useAuthStore } from '../../stores/auth.store';
import { useUiStore } from '../../stores/ui.store';
import type {
  CreateTaskRequest,
  CreateTimeBlockRequest,
  PreferencesResponse,
  TaskPriority,
  TaskResponse,
  TimeBlockResponse,
  UpdateTaskRequest,
  UpdateTimeBlockRequest,
} from '../../types/generated/api.types';
import { ScheduleComposer } from './schedule-composer';
import {
  buildIsoForLocalDateTime,
  formatLocalDateKey,
  formatTimeLabel,
  getDayBoundsIso,
  layoutTimedBlocks,
  parseHourFromHHMM,
  shiftDateKey,
} from './timeline-utils';

const HOUR_HEIGHT = 68;

const PRIORITY_STRIPE: Record<TaskPriority, string> = {
  LOW: 'border-s-[var(--muted)]',
  MEDIUM: 'border-s-[var(--info)]',
  HIGH: 'border-s-[var(--warning)]',
  URGENT: 'border-s-[var(--danger)]',
};

export function TimelinePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { date: paramDate } = useParams();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const language = useUiStore((state) => state.language);

  const todayKey = formatLocalDateKey(new Date());
  const dateKey = paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate) ? paramDate : todayKey;
  const isToday = dateKey === todayKey;

  const [composerStart, setComposerStart] = useState<string | null>(null);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);

  const prefsQuery = useQuery({
    queryKey: ['preferences'],
    queryFn: () => apiRequest<PreferencesResponse>('/preferences', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const bounds = useMemo(() => getDayBoundsIso(dateKey), [dateKey]);
  const timezone = prefsQuery.data?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const use24h = (prefsQuery.data?.timeFormat ?? 'H24') === 'H24';
  const defaultDuration = prefsQuery.data?.defaultTaskDurationMinutes ?? 30;
  const dayStartHour = parseHourFromHHMM(prefsQuery.data?.wakeUpTime, 7);
  const rawEndHour = parseHourFromHHMM(prefsQuery.data?.bedtime, 23);
  const dayEndHour = Math.max(dayStartHour + 4, rawEndHour <= dayStartHour ? 23 : rawEndHour);

  const blocksQuery = useQuery({
    queryKey: ['time-blocks', dateKey],
    queryFn: () =>
      apiRequest<TimeBlockResponse[]>(
        `/time-blocks?startAt=${encodeURIComponent(bounds.startAt)}&endAt=${encodeURIComponent(bounds.endAt)}&localDate=${encodeURIComponent(dateKey)}`,
        { accessToken },
      ),
    enabled: Boolean(accessToken),
  });

  const tasksQuery = useQuery({
    queryKey: ['tasks', 'timeline-pool'],
    queryFn: () => apiRequest<TaskResponse[]>('/tasks?status=PENDING', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const invalidate = (): void => {
    void queryClient.invalidateQueries({ queryKey: ['time-blocks'] });
    void queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const handleConflict = (err: unknown): void => {
    if (err instanceof ApiError && err.statusCode === 409) {
      setConflictMsg(t('timeline.conflictError'));
      invalidate();
    }
  };

  const createBlockMutation = useMutation({
    mutationFn: (payload: CreateTimeBlockRequest) =>
      apiRequest<TimeBlockResponse>('/time-blocks', {
        method: 'POST',
        accessToken,
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      setComposerStart(null);
      setConflictMsg(null);
      invalidate();
    },
  });

  const createAndScheduleMutation = useMutation({
    mutationFn: async (input: {
      taskId?: string;
      newTitle?: string;
      startTime: string;
      durationMinutes: number;
    }) => {
      let targetTaskId = input.taskId;
      if (!targetTaskId && input.newTitle) {
        const created = await apiRequest<TaskResponse>('/tasks', {
          method: 'POST',
          accessToken,
          body: JSON.stringify({ title: input.newTitle, priority: 'MEDIUM' } satisfies CreateTaskRequest),
        });
        targetTaskId = created.id;
      }
      if (!targetTaskId) return;
      const startIso = buildIsoForLocalDateTime(dateKey, input.startTime);
      const endIso = new Date(new Date(startIso).getTime() + input.durationMinutes * 60_000).toISOString();
      await apiRequest<TimeBlockResponse>('/time-blocks', {
        method: 'POST',
        accessToken,
        body: JSON.stringify({
          taskId: targetTaskId,
          kind: 'TIMED',
          startAt: startIso,
          endAt: endIso,
          timezone,
        } satisfies CreateTimeBlockRequest),
      });
    },
    onSuccess: () => {
      setComposerStart(null);
      setConflictMsg(null);
      invalidate();
    },
  });

  const updateBlockMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTimeBlockRequest }) =>
      apiRequest<TimeBlockResponse>(`/time-blocks/${id}`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      setConflictMsg(null);
      invalidate();
    },
    onError: handleConflict,
  });

  const deleteBlockMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ status: string }>(`/time-blocks/${id}`, { method: 'DELETE', accessToken }),
    onSuccess: invalidate,
  });

  const toggleTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskRequest }) =>
      apiRequest<TaskResponse>(`/tasks/${id}`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify(data),
      }),
    onSuccess: invalidate,
    onError: handleConflict,
  });

  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const [y, m, d] = dateKey.split('-').map(Number);
  const formattedTitle = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date(y, (m || 1) - 1, d || 1));

  if (!accessToken) {
    return (
      <div className="space-y-6">
        <PageHeader title={formattedTitle} description={t('timeline.description')} />
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={t('nav.today')}
          description={t('timeline.signInPrompt')}
          action={
            <Link to="/login">
              <Button>{t('auth.signIn')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const allBlocks = blocksQuery.data ?? [];
  const allDayBlocks = allBlocks.filter((b) => b.kind === 'ALL_DAY');
  const timedBlocks = allBlocks.filter((b) => b.kind === 'TIMED');
  const positioned = layoutTimedBlocks(timedBlocks, dayStartHour, dayEndHour);
  const overlapCount = timedBlocks.filter((b) => b.hasOverlap).length;
  const plannedMinutes = timedBlocks.reduce((acc, b) => {
    if (!b.startAt || !b.endAt) return acc;
    return acc + Math.max(0, Math.round((new Date(b.endAt).getTime() - new Date(b.startAt).getTime()) / 60_000));
  }, 0);

  const scheduledTaskIds = new Set(allBlocks.map((b) => b.taskId));
  const unscheduled = (tasksQuery.data ?? []).filter((task) => !scheduledTaskIds.has(task.id));
  const hours = Array.from({ length: dayEndHour - dayStartHour }, (_, i) => dayStartHour + i);
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine = isToday && nowMinutes >= dayStartHour * 60 && nowMinutes <= dayEndHour * 60;

  return (
    <div className="space-y-5">
      <PageHeader
        title={formattedTitle}
        description={t('timeline.description')}
        badge={
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="neutral" className="tabular-nums">
              {t('timeline.scheduledCount', { count: allBlocks.length })}
            </Badge>
            <Badge variant="accent" className="tabular-nums">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {t('timeline.plannedMinutes', { minutes: plannedMinutes })}
            </Badge>
            {overlapCount > 0 && (
              <Badge variant="warning">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                {t('timeline.overlapBadge')}
              </Badge>
            )}
          </div>
        }
        actions={
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              aria-label={t('timeline.prevDay')}
              onClick={() => navigate(`/day/${shiftDateKey(dateKey, -1)}`)}
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/today')}>
              {t('timeline.todayBtn')}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              aria-label={t('timeline.nextDay')}
              onClick={() => navigate(`/day/${shiftDateKey(dateKey, 1)}`)}
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
            <Button size="sm" onClick={() => setComposerStart('09:00')}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t('timeline.scheduleNow')}</span>
            </Button>
          </div>
        }
      />

      {conflictMsg && <Alert variant="warning">{conflictMsg}</Alert>}
      {overlapCount > 0 && (
        <Alert variant="warning">{t('timeline.overlapWarning', { count: overlapCount })}</Alert>
      )}

      {composerStart && (
        <ScheduleComposer
          defaultStart={composerStart}
          defaultDuration={defaultDuration}
          unscheduledTasks={unscheduled}
          submitting={createAndScheduleMutation.isPending}
          onClose={() => setComposerStart(null)}
          onSubmit={(payload) => createAndScheduleMutation.mutate(payload)}
        />
      )}

      {allDayBlocks.length > 0 && (
        <Card>
          <CardContent className="flex flex-wrap items-center gap-2 p-3">
            <span className="text-xs font-semibold text-[var(--muted)]">{t('timeline.allDay')}:</span>
            {allDayBlocks.map((block) => {
              const done = block.task.status === 'COMPLETED';
              return (
                <div
                  key={block.id}
                  className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-xs"
                >
                  <button
                    type="button"
                    onClick={() =>
                      toggleTaskMutation.mutate({
                        id: block.taskId,
                        data: { version: block.task.version, status: done ? 'PENDING' : 'COMPLETED' },
                      })
                    }
                    className={cn(
                      'flex h-4 w-4 cursor-pointer items-center justify-center rounded-full border',
                      done ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border-strong)]',
                    )}
                  >
                    {done && <Check className="h-2.5 w-2.5" />}
                  </button>
                  <span className={cn('font-medium', done && 'text-[var(--muted)] line-through')}>
                    {block.task.title}
                  </span>
                  <button
                    type="button"
                    aria-label={t('timeline.unschedule')}
                    onClick={() => deleteBlockMutation.mutate(block.id)}
                    className="cursor-pointer text-[var(--muted)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="overflow-hidden lg:col-span-8">
          <CardContent className="p-0">
            {blocksQuery.isLoading ? (
              <div className="space-y-3 p-5">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : (
              <div className="relative" style={{ height: hours.length * HOUR_HEIGHT }}>
                {hours.map((hour, idx) => {
                  const hhmm = `${String(hour).padStart(2, '0')}:00`;
                  const label = formatTimeLabel(new Date(y, (m || 1) - 1, d || 1, hour, 0), use24h, locale);
                  return (
                    <button
                      key={hour}
                      type="button"
                      onClick={() => setComposerStart(hhmm)}
                      title={t('timeline.clickSlotHint', { time: hhmm })}
                      className="group absolute inset-x-0 flex cursor-pointer items-start border-b border-[var(--border)] text-start transition-colors hover:bg-[var(--surface-subtle)]/50"
                      style={{ top: idx * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                    >
                      <span className="w-16 shrink-0 px-2.5 pt-2 text-[11px] font-medium text-[var(--muted)] tabular-nums">
                        {label}
                      </span>
                      <span className="flex-1 self-stretch border-s border-[var(--border)]" />
                    </button>
                  );
                })}

                {showNowLine && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                    style={{ top: ((nowMinutes - dayStartHour * 60) / 60) * HOUR_HEIGHT }}
                  >
                    <span className="ms-14 h-2.5 w-2.5 rounded-full bg-[var(--danger)]" />
                    <span className="h-0.5 flex-1 bg-[var(--danger)]/80" />
                  </div>
                )}

                <div className="pointer-events-none absolute inset-y-0 start-16 end-2">
                  {positioned.map(({ block, startMinutes, endMinutes, column, totalColumns }) => {
                    const top = ((startMinutes - dayStartHour * 60) / 60) * HOUR_HEIGHT + 2;
                    const height = Math.max(40, ((endMinutes - startMinutes) / 60) * HOUR_HEIGHT - 4);
                    const widthPct = 100 / totalColumns;
                    const done = block.task.status === 'COMPLETED';
                    const startLabel = block.startAt
                      ? formatTimeLabel(new Date(block.startAt), use24h, locale)
                      : '';
                    const endLabel = block.endAt
                      ? formatTimeLabel(new Date(block.endAt), use24h, locale)
                      : '';

                    return (
                      <div
                        key={block.id}
                        className={cn(
                          'pointer-events-auto absolute overflow-hidden rounded-xl border border-s-4 bg-[var(--surface)] p-2.5 shadow-[var(--shadow-sm)] transition-shadow hover:shadow-[var(--shadow-md)]',
                          PRIORITY_STRIPE[block.task.priority],
                          block.hasOverlap ? 'border-[var(--warning)]' : 'border-[var(--border)]',
                        )}
                        style={{
                          top,
                          height,
                          width: `calc(${widthPct}% - 4px)`,
                          insetInlineStart: `calc(${column * widthPct}% + 2px)`,
                        }}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="flex min-w-0 items-start gap-2">
                            <button
                              type="button"
                              aria-label={block.task.title}
                              onClick={() =>
                                toggleTaskMutation.mutate({
                                  id: block.taskId,
                                  data: { version: block.task.version, status: done ? 'PENDING' : 'COMPLETED' },
                                })
                              }
                              className={cn(
                                'mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded border',
                                done
                                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                                  : 'border-[var(--border-strong)]',
                              )}
                            >
                              {done && <Check className="h-3 w-3" />}
                            </button>
                            <div className="min-w-0">
                              <p className={cn('truncate text-xs font-semibold', done && 'text-[var(--muted)] line-through')}>
                                {block.task.title}
                              </p>
                              <p className="text-[11px] text-[var(--muted)] tabular-nums">
                                {startLabel} – {endLabel}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-0.5">
                            {block.hasOverlap && (
                              <AlertTriangle className="h-3.5 w-3.5 text-[var(--warning)]" aria-label={t('timeline.overlapBadge')} />
                            )}
                            {height >= 54 && block.endAt && block.startAt && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-1.5 text-[10px]"
                                  onClick={() =>
                                    updateBlockMutation.mutate({
                                      id: block.id,
                                      data: {
                                        version: block.version,
                                        endAt: new Date(
                                          Math.max(
                                            new Date(block.startAt as string).getTime() + 15 * 60_000,
                                            new Date(block.endAt as string).getTime() - 15 * 60_000,
                                          ),
                                        ).toISOString(),
                                      },
                                    })
                                  }
                                >
                                  {t('timeline.shrink15')}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-1.5 text-[10px]"
                                  onClick={() =>
                                    updateBlockMutation.mutate({
                                      id: block.id,
                                      data: {
                                        version: block.version,
                                        endAt: new Date(new Date(block.endAt as string).getTime() + 15 * 60_000).toISOString(),
                                      },
                                    })
                                  }
                                >
                                  {t('timeline.extend15')}
                                </Button>
                              </>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={t('timeline.unschedule')}
                              className="h-6 w-6 text-[var(--muted)] hover:text-[var(--danger)]"
                              onClick={() => deleteBlockMutation.mutate(block.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="h-fit lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-sm">
              <span>{t('timeline.unscheduledTitle')}</span>
              <Badge variant="neutral" className="tabular-nums">
                {unscheduled.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {unscheduled.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-6 text-center text-xs text-[var(--muted)]">
                <CalendarDays className="h-6 w-6 text-[var(--accent)]" />
                <span>{t('timeline.unscheduledEmpty')}</span>
              </div>
            ) : (
              unscheduled.map((task) => (
                <div
                  key={task.id}
                  className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3"
                >
                  <p className="text-xs font-medium text-[var(--text)]">{task.title}</p>
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 flex-1 text-[11px]"
                      onClick={() =>
                        createBlockMutation.mutate({
                          taskId: task.id,
                          kind: 'TIMED',
                          startAt: buildIsoForLocalDateTime(dateKey, '09:00'),
                          endAt: new Date(
                            new Date(buildIsoForLocalDateTime(dateKey, '09:00')).getTime() +
                              defaultDuration * 60_000,
                          ).toISOString(),
                          timezone,
                        })
                      }
                    >
                      {t('timeline.scheduleNow')}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-[11px]"
                      onClick={() =>
                        createBlockMutation.mutate({
                          taskId: task.id,
                          kind: 'ALL_DAY',
                          localDate: dateKey,
                          timezone,
                        })
                      }
                    >
                      {t('timeline.addAllDay')}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
