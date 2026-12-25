import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CalendarArrowUp,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Lock,
  Plus,
  Sparkles,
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
  DuplicateTimeBlockRequest,
  PreferencesResponse,
  TaskResponse,
  TimeBlockKind,
  TimeBlockResponse,
  UpdateTaskRequest,
  UpdateTimeBlockRequest,
} from '../../types/generated/api.types';
import { ScheduleComposer } from './schedule-composer';
import {
  buildIsoForLocalDateTime,
  buildTimelineSpine,
  formatDurationLabel,
  formatLocalDateKey,
  formatTimeLabel,
  getDayBoundsIso,
  getWeekStrip,
  shiftDateKey,
} from './timeline-utils';
import { WeekStrip } from './week-strip';

export function TimelinePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { date: paramDate } = useParams();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const language = useUiStore((state) => state.language);

  const todayKey = formatLocalDateKey(new Date());
  const dateKey = paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate) ? paramDate : todayKey;
  const [composerStart, setComposerStart] = useState<string | null>(null);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);

  const prefsQuery = useQuery({
    queryKey: ['preferences'],
    queryFn: () => apiRequest<PreferencesResponse>('/preferences', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const bounds = useMemo(() => getDayBoundsIso(dateKey), [dateKey]);
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const timezone = prefsQuery.data?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const use24h = (prefsQuery.data?.timeFormat ?? 'H24') === 'H24';
  const defaultDuration = prefsQuery.data?.defaultTaskDurationMinutes ?? 30;
  const firstDayOfWeek = prefsQuery.data?.firstDayOfWeek ?? (language === 'ar' ? 6 : 1);
  const weekDays = useMemo(() => getWeekStrip(dateKey, firstDayOfWeek, locale), [dateKey, firstDayOfWeek, locale]);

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
    onSuccess: invalidate,
  });

  const createAndScheduleMutation = useMutation({
    mutationFn: async (input: {
      taskId?: string;
      newTitle?: string;
      kind: TimeBlockKind;
      startTime: string;
      durationMinutes: number;
      color: string;
    }) => {
      let targetTaskId = input.taskId;
      if (!targetTaskId && input.newTitle) {
        const created = await apiRequest<TaskResponse>('/tasks', {
          method: 'POST',
          accessToken,
          body: JSON.stringify({
            title: input.newTitle,
            priority: 'MEDIUM',
            color: input.color,
            estimatedDurationMinutes: input.durationMinutes,
          } satisfies CreateTaskRequest),
        });
        targetTaskId = created.id;
      }
      if (!targetTaskId) return;

      if (input.kind === 'ALL_DAY') {
        await apiRequest<TimeBlockResponse>('/time-blocks', {
          method: 'POST',
          accessToken,
          body: JSON.stringify({ taskId: targetTaskId, kind: 'ALL_DAY', localDate: dateKey, timezone }),
        });
        return;
      }
      const startIso = buildIsoForLocalDateTime(dateKey, input.startTime);
      const endIso = new Date(new Date(startIso).getTime() + input.durationMinutes * 60_000).toISOString();
      await apiRequest<TimeBlockResponse>('/time-blocks', {
        method: 'POST',
        accessToken,
        body: JSON.stringify({ taskId: targetTaskId, kind: 'TIMED', startAt: startIso, endAt: endIso, timezone }),
      });
    },
    onSuccess: () => {
      setComposerStart(null);
      setConflictMsg(null);
      invalidate();
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: DuplicateTimeBlockRequest }) =>
      apiRequest<TimeBlockResponse>(`/time-blocks/${id}/duplicate`, {
        method: 'POST',
        accessToken,
        body: JSON.stringify(payload),
      }),
    onSuccess: invalidate,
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

  const [y, m, d] = dateKey.split('-').map(Number);
  const formattedTitle = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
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
  const spineItems = buildTimelineSpine(timedBlocks);
  const overlapCount = timedBlocks.filter((b) => b.hasOverlap).length;
  const plannedMinutes = timedBlocks.reduce((acc, b) => {
    if (!b.startAt || !b.endAt) return acc;
    return acc + Math.max(0, Math.round((new Date(b.endAt).getTime() - new Date(b.startAt).getTime()) / 60_000));
  }, 0);

  const scheduledTaskIds = new Set(allBlocks.map((b) => b.taskId));
  const unscheduled = (tasksQuery.data ?? []).filter((task) => !scheduledTaskIds.has(task.id));
  const tomorrowKey = shiftDateKey(dateKey, 1);

  const copyToTomorrow = (block: TimeBlockResponse): void => {
    if (block.kind === 'ALL_DAY') {
      duplicateMutation.mutate({ id: block.id, payload: { kind: 'ALL_DAY', localDate: tomorrowKey, cloneTask: true } });
      return;
    }
    if (!block.startAt || !block.endAt) return;
    const s = new Date(block.startAt);
    const e = new Date(block.endAt);
    s.setDate(s.getDate() + 1);
    e.setDate(e.getDate() + 1);
    duplicateMutation.mutate({
      id: block.id,
      payload: { kind: 'TIMED', startAt: s.toISOString(), endAt: e.toISOString(), cloneTask: true },
    });
  };

  return (
    <div className="space-y-5 pb-20">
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
              {formatDurationLabel(plannedMinutes)}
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
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/today')}>
              {t('timeline.todayBtn')}
            </Button>
            <Button size="sm" onClick={() => setComposerStart('09:00')}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t('timeline.scheduleNow')}</span>
            </Button>
          </div>
        }
      />

      <WeekStrip
        days={weekDays}
        selectedDate={dateKey}
        todayKey={todayKey}
        onSelectDate={(nextDate) => navigate(nextDate === todayKey ? '/today' : `/day/${nextDate}`)}
      />

      {conflictMsg && <Alert variant="warning">{conflictMsg}</Alert>}
      {overlapCount > 0 && <Alert variant="warning">{t('timeline.overlapWarning', { count: overlapCount })}</Alert>}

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
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--muted)]">{t('timeline.allDay')}</span>
          {allDayBlocks.map((block) => {
            const done = block.task.status === 'COMPLETED';
            const dotColor = block.task.color || '#6366f1';
            return (
              <div
                key={block.id}
                className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs shadow-[var(--shadow-sm)]"
              >
                <button
                  type="button"
                  onClick={() =>
                    toggleTaskMutation.mutate({
                      id: block.taskId,
                      data: { version: block.task.version, status: done ? 'PENDING' : 'COMPLETED' },
                    })
                  }
                  style={{ borderColor: dotColor, backgroundColor: done ? dotColor : 'transparent' }}
                  className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full border-2 text-white"
                >
                  {done && <Check className="h-2.5 w-2.5" />}
                </button>
                <span className={cn('font-medium', done && 'text-[var(--muted)] line-through')}>
                  {block.task.title}
                </span>
                <button
                  type="button"
                  title={t('timeline.duplicateTomorrow')}
                  onClick={() => copyToTomorrow(block)}
                  className="cursor-pointer text-[var(--muted)] hover:text-[var(--accent)]"
                >
                  <CalendarArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title={t('timeline.unschedule')}
                  onClick={() => deleteBlockMutation.mutate(block.id)}
                  className="cursor-pointer text-[var(--muted)] hover:text-[var(--danger)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Structured Vertical Timeline Spine */}
        <div className="lg:col-span-8">
          {blocksQuery.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full rounded-2xl" />
              <Skeleton className="h-20 w-full rounded-2xl" />
              <Skeleton className="h-20 w-full rounded-2xl" />
            </div>
          ) : spineItems.length === 0 ? (
            <EmptyState
              icon={<Sparkles className="h-6 w-6" />}
              title={t('timeline.dayEmptyTitle')}
              description={t('timeline.dayEmptyDesc')}
              action={
                <Button onClick={() => setComposerStart('09:00')}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t('timeline.scheduleTask')}</span>
                </Button>
              }
            />
          ) : (
            <div className="relative space-y-3 ps-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-5 start-[23px] top-5 w-0.5 bg-[var(--border-strong)]"
              />

              {spineItems.map((entry) => {
                if (entry.kind === 'gap') {
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setComposerStart(entry.startHHMM)}
                      className="group relative flex w-full cursor-pointer items-center gap-4 ps-12 text-start"
                    >
                      <span className="flex flex-1 items-center justify-between rounded-xl border border-dashed border-[var(--border-strong)] px-3.5 py-2 text-xs text-[var(--muted)] transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent-soft)]/50 group-hover:text-[var(--accent)]">
                        <span className="tabular-nums">
                          {t('timeline.freeGap', { duration: formatDurationLabel(entry.durationMinutes) })}
                        </span>
                        <span className="flex items-center gap-1 font-medium">
                          <Plus className="h-3.5 w-3.5" />
                          {t('timeline.addHere')}
                        </span>
                      </span>
                    </button>
                  );
                }

                const { block, durationMinutes } = entry;
                const done = block.task.status === 'COMPLETED';
                const accent = block.task.color || '#6366f1';
                const startLabel = block.startAt ? formatTimeLabel(new Date(block.startAt), use24h, locale) : '';
                const endLabel = block.endAt ? formatTimeLabel(new Date(block.endAt), use24h, locale) : '';

                return (
                  <div key={block.id} className="relative flex items-center gap-4">
                    <button
                      type="button"
                      aria-label={block.task.title}
                      onClick={() =>
                        toggleTaskMutation.mutate({
                          id: block.taskId,
                          data: { version: block.task.version, status: done ? 'PENDING' : 'COMPLETED' },
                        })
                      }
                      style={{
                        backgroundColor: done ? accent : `${accent}22`,
                        borderColor: accent,
                        color: done ? '#ffffff' : accent,
                      }}
                      className="relative z-10 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 shadow-[var(--shadow-sm)] transition-transform hover:scale-105"
                    >
                      {done ? <Check className="h-5 w-5" /> : <Clock className="h-4 w-4" />}
                    </button>

                    <Card
                      className={cn(
                        'flex-1 p-3.5 transition-all hover:-translate-y-px hover:shadow-[var(--shadow-md)]',
                        block.hasOverlap && 'border-[var(--warning)]',
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--muted)] tabular-nums">
                            <span>
                              {startLabel} – {endLabel}
                            </span>
                            <span
                              style={{ backgroundColor: `${accent}1a`, color: accent }}
                              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            >
                              {formatDurationLabel(durationMinutes)}
                            </span>
                            {block.hasOverlap && (
                              <Badge variant="warning" className="px-1.5 py-0 text-[10px]">
                                <AlertTriangle className="h-2.5 w-2.5" />
                                {t('timeline.overlapBadge')}
                              </Badge>
                            )}
                          </div>
                          <p className={cn('truncate text-sm font-semibold text-[var(--text)]', done && 'text-[var(--muted)] line-through')}>
                            {block.task.title}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          {block.startAt && block.endAt && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-[11px]"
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
                                className="h-7 px-2 text-[11px]"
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
                            className="h-7 w-7 text-[var(--muted)] hover:text-[var(--accent)]"
                            title={t('timeline.duplicateToday')}
                            aria-label={t('timeline.duplicateToday')}
                            onClick={() => duplicateMutation.mutate({ id: block.id, payload: { cloneTask: true } })}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-[var(--muted)] hover:text-[var(--accent)]"
                            title={t('timeline.duplicateTomorrow')}
                            aria-label={t('timeline.duplicateTomorrow')}
                            onClick={() => copyToTomorrow(block)}
                          >
                            <CalendarArrowUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-[var(--muted)] hover:text-[var(--danger)]"
                            title={t('timeline.unschedule')}
                            aria-label={t('timeline.unschedule')}
                            onClick={() => deleteBlockMutation.mutate(block.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Unscheduled Task Pool */}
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

      {/* Floating Structured-style + Quick Add Button */}
      <button
        type="button"
        aria-label={t('timeline.scheduleTask')}
        onClick={() => setComposerStart('09:00')}
        className="btn-accent-gradient fixed bottom-6 end-6 z-30 flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl text-white transition-transform hover:scale-105 active:scale-95"
      >
        <Plus className="h-6 w-6" aria-hidden="true" />
      </button>
    </div>
  );
}
