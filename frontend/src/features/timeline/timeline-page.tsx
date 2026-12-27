import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CalendarArrowUp,
  Check,
  Clock,
  Copy,
  Layers,
  Lock,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState, PageHeader } from '../../components/shared';
import { Alert, Badge, Button, Skeleton } from '../../components/ui';
import { getAccentThemeOption } from '../../lib/accent-themes';
import { ApiError, apiRequest } from '../../lib/api-client';
import { cn } from '../../lib/cn';
import { getAskProgressEnabled } from '../../lib/progress-pref';
import { useAuthStore } from '../../stores/auth.store';
import { useToastStore } from '../../stores/toast.store';
import { useUiStore } from '../../stores/ui.store';
import type {
  CategoryResponse,
  ChecklistItemResponse,
  CreateTaskRequest,
  CreateTimeBlockRequest,
  DuplicateDayRequest,
  DuplicateDayResponse,
  DuplicateTimeBlockRequest,
  PreferencesResponse,
  TaskPriority,
  TaskResponse,
  TimeBlockKind,
  TimeBlockResponse,
  UpdateTaskRequest,
  UpdateTimeBlockRequest,
} from '../../types/generated/api.types';
import { CompleteProgressDialog } from './complete-progress-dialog';
import { DayTimelineCanvas } from './day-timeline-canvas';
import { DuplicateDayDialog } from './duplicate-day-dialog';
import { type RoutineTemplate, RoutineTemplatesDialog } from './routine-templates-dialog';
import { TaskEditDialog, type TaskEditSavePayload } from './task-edit-dialog';
import { TimelineSidePanel } from './timeline-side-panel';
import {
  buildIsoForLocalDateTime,
  formatDurationLabel,
  formatLocalDateKey,
  getDayBoundsIso,
  getWeekStrip,
  minutesToHHMM,
  parseHourFromHHMM,
  shiftDateKey,
} from './timeline-utils';
import { WeekStrip } from './week-strip';

export function TimelinePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { date: paramDate } = useParams();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const initialized = useAuthStore((state) => state.initialized);
  const showToast = useToastStore((state) => state.showToast);
  const language = useUiStore((state) => state.language);
  const setAccentTheme = useUiStore((state) => state.setAccentTheme);

  const todayKey = formatLocalDateKey(new Date());
  const dateKey = paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate) ? paramDate : todayKey;
  const isToday = dateKey === todayKey;

  const [selectedStart, setSelectedStart] = useState<string | null>(null);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [duplicateDayOpen, setDuplicateDayOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [completingBlock, setCompletingBlock] = useState<TimeBlockResponse | null>(null);
  const [editingBlock, setEditingBlock] = useState<TimeBlockResponse | null>(null);

  const prefsQuery = useQuery({
    queryKey: ['preferences'],
    queryFn: () => apiRequest<PreferencesResponse>('/preferences', { accessToken }),
    enabled: Boolean(accessToken),
  });

  useEffect(() => {
    if (prefsQuery.data?.accentTheme) {
      setAccentTheme(getAccentThemeOption(prefsQuery.data.accentTheme).id);
    }
  }, [prefsQuery.data?.accentTheme, setAccentTheme]);

  const bounds = useMemo(() => getDayBoundsIso(dateKey), [dateKey]);
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const timezone =
    prefsQuery.data?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const use24h = (prefsQuery.data?.timeFormat ?? 'H24') === 'H24';
  const defaultDuration = prefsQuery.data?.defaultTaskDurationMinutes ?? 30;
  const [dy, dm, dd] = dateKey.split('-').map(Number);
  const weekdayKey = String(
    new Date(dy, (dm || 1) - 1, dd || 1).getDay(),
  ) as '0' | '1' | '2' | '3' | '4' | '5' | '6';
  const dayOverride = prefsQuery.data?.dailySchedule?.[weekdayKey];
  const wakeUpTime = dayOverride?.wakeUpTime ?? prefsQuery.data?.wakeUpTime ?? '07:00';
  const bedtime = dayOverride?.bedtime ?? prefsQuery.data?.bedtime ?? '23:00';
  const dayStartHour = parseHourFromHHMM(wakeUpTime, 7);
  const rawEndHour = bedtime === '23:59' ? 24 : parseHourFromHHMM(bedtime, 23);
  const dayEndHour = Math.max(dayStartHour + 6, rawEndHour <= dayStartHour ? 24 : rawEndHour);
  const firstDayOfWeek = prefsQuery.data?.firstDayOfWeek ?? (language === 'ar' ? 6 : 1);
  const weekDays = useMemo(
    () => getWeekStrip(dateKey, firstDayOfWeek, locale),
    [dateKey, firstDayOfWeek, locale],
  );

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

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<CategoryResponse[]>('/categories', { accessToken }),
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
      setSelectedStart(null);
      setMobileSheetOpen(false);
      invalidate();
    },
  });

  const createAndScheduleMutation = useMutation({
    mutationFn: async (input: {
      newTitle: string;
      kind: TimeBlockKind;
      startTime: string;
      durationMinutes: number;
      categoryId: string | null;
      color: string;
      iconValue: string | null;
      priority: TaskPriority;
      saveToTasks: boolean;
    }) => {
      const created = await apiRequest<TaskResponse>('/tasks', {
        method: 'POST',
        accessToken,
        body: JSON.stringify({
          title: input.newTitle,
          priority: input.priority,
          ...(input.categoryId ? { categoryId: input.categoryId } : {}),
          color: input.color,
          ...(input.iconValue ? { iconType: 'lucide', iconValue: input.iconValue } : {}),
          estimatedDurationMinutes: input.durationMinutes,
          showInTasks: input.saveToTasks,
        } satisfies CreateTaskRequest),
      });

      if (input.kind === 'ALL_DAY') {
        await apiRequest<TimeBlockResponse>('/time-blocks', {
          method: 'POST',
          accessToken,
          body: JSON.stringify({
            taskId: created.id,
            kind: 'ALL_DAY',
            localDate: dateKey,
            timezone,
          }),
        });
        return;
      }

      const startIso = buildIsoForLocalDateTime(dateKey, input.startTime);
      const endIso = new Date(
        new Date(startIso).getTime() + input.durationMinutes * 60_000,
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
    },
    onSuccess: () => {
      setSelectedStart(null);
      setConflictMsg(null);
      setMobileSheetOpen(false);
      invalidate();
    },
    onError: (err: unknown) => {
      setConflictMsg(err instanceof Error ? err.message : t('timeline.conflictError'));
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

  const applyTemplateMutation = useMutation({
    mutationFn: async (template: RoutineTemplate) => {
      for (const item of template.items) {
        const created = await apiRequest<TaskResponse>('/tasks', {
          method: 'POST',
          accessToken,
          body: JSON.stringify({
            title: item.title,
            priority: item.priority,
            ...(item.categoryId ? { categoryId: item.categoryId } : {}),
            ...(item.color ? { color: item.color } : {}),
            ...(item.iconValue ? { iconType: 'lucide', iconValue: item.iconValue } : {}),
            estimatedDurationMinutes: item.durationMinutes,
            showInTasks: false,
          } satisfies CreateTaskRequest),
        });
        if (item.kind === 'ALL_DAY') {
          await apiRequest<TimeBlockResponse>('/time-blocks', {
            method: 'POST',
            accessToken,
            body: JSON.stringify({
              taskId: created.id,
              kind: 'ALL_DAY',
              localDate: dateKey,
              timezone,
            }),
          });
        } else {
          const startIso = buildIsoForLocalDateTime(dateKey, item.startTime);
          const endIso = new Date(
            new Date(startIso).getTime() + item.durationMinutes * 60_000,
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
      }
      return template;
    },
    onSuccess: (template) => {
      setTemplatesOpen(false);
      invalidate();
      showToast({
        message: t('templates.applied', { name: template.name, count: template.items.length }),
        variant: 'success',
        durationMs: 3000,
      });
    },
    onError: (err: unknown) => {
      handleConflict(err);
      showToast({
        message: err instanceof Error ? err.message : t('timeline.conflictError'),
        variant: 'danger',
        durationMs: 4000,
      });
    },
  });

  const duplicateDayMutation = useMutation({
    mutationFn: (payload: DuplicateDayRequest) =>
      apiRequest<DuplicateDayResponse>('/time-blocks/duplicate-day', {
        method: 'POST',
        accessToken,
        body: JSON.stringify(payload),
      }),
    onSuccess: (res) => {
      setDuplicateDayOpen(false);
      invalidate();
      showToast({
        message:
          (res.replacedCount ?? 0) > 0
            ? t('timeline.duplicateSuccessReplaced', {
                created: res.createdCount,
                days: res.targetDatesCount,
                replaced: res.replacedCount,
              })
            : res.skippedCount > 0
              ? t('timeline.duplicateSuccessSkipped', {
                  created: res.createdCount,
                  days: res.targetDatesCount,
                  skipped: res.skippedCount,
                })
              : t('timeline.duplicateSuccess', {
                  created: res.createdCount,
                  days: res.targetDatesCount,
                }),
        variant: 'success',
        durationMs: 3500,
      });
    },
    onError: (err: unknown) => {
      handleConflict(err);
      showToast({
        message: err instanceof Error ? err.message : t('timeline.conflictError'),
        variant: 'danger',
        durationMs: 4000,
      });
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
    mutationFn: (block: TimeBlockResponse) =>
      apiRequest<{ status: string }>(`/time-blocks/${block.id}`, { method: 'DELETE', accessToken }),
    onSuccess: (_data, block) => {
      invalidate();
      showToast({
        message: t('timeline.taskUnscheduled'),
        variant: 'info',
        actionLabel: t('timeline.undo'),
        onAction: () => {
          createBlockMutation.mutate({
            taskId: block.taskId,
            kind: block.kind,
            ...(block.startAt ? { startAt: block.startAt } : {}),
            ...(block.endAt ? { endAt: block.endAt } : {}),
            ...(block.localDate ? { localDate: block.localDate } : {}),
            timezone: block.timezone,
          });
        },
      });
    },
  });

  const editBlockMutation = useMutation({
    mutationFn: async (payload: TaskEditSavePayload) => {
      await apiRequest<TaskResponse>(`/tasks/${payload.block.taskId}`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({
          version: payload.block.task.version,
          title: payload.title,
          priority: payload.priority,
          categoryId: payload.categoryId,
          color: payload.color,
          iconType: payload.iconType,
          iconValue: payload.iconValue,
          progressPercent: payload.progressPercent,
        } satisfies UpdateTaskRequest),
      });
      if (payload.block.kind === 'TIMED') {
        const startIso = buildIsoForLocalDateTime(dateKey, payload.startTime);
        const endIso = new Date(
          new Date(startIso).getTime() + payload.durationMinutes * 60_000,
        ).toISOString();
        await apiRequest<TimeBlockResponse>(`/time-blocks/${payload.block.id}`, {
          method: 'PATCH',
          accessToken,
          body: JSON.stringify({
            version: payload.block.version,
            startAt: startIso,
            endAt: endIso,
          } satisfies UpdateTimeBlockRequest),
        });
      }
    },
    onSuccess: () => {
      setEditingBlock(null);
      setConflictMsg(null);
      invalidate();
      showToast({ message: t('timeline.taskUpdated'), variant: 'success', durationMs: 2500 });
    },
    onError: handleConflict,
  });

  const toggleChecklistMutation = useMutation({
    mutationFn: (args: { taskId: string; itemId: string; isCompleted: boolean }) =>
      apiRequest<ChecklistItemResponse>(`/tasks/${args.taskId}/checklist/${args.itemId}`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({ isCompleted: args.isCompleted }),
      }),
    onSuccess: invalidate,
  });

  const saveSleepMutation = useMutation({
    mutationFn: (payload: { wakeUpTime: string; bedtime: string }) =>
      apiRequest<PreferencesResponse>('/preferences', {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify(payload),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['preferences'], updated);
    },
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

  if (!initialized) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64 rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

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
  const overlapCount = timedBlocks.filter((b) => b.hasOverlap).length;
  const plannedMinutes = timedBlocks.reduce((acc, b) => {
    if (!b.startAt || !b.endAt) return acc;
    return (
      acc +
      Math.max(0, Math.round((new Date(b.endAt).getTime() - new Date(b.startAt).getTime()) / 60_000))
    );
  }, 0);

  const lastBlockEnd = timedBlocks.reduce<number | null>((max, b) => {
    if (!b.endAt) return max;
    const end = new Date(b.endAt);
    const mins = end.getHours() * 60 + end.getMinutes();
    return max === null ? mins : Math.max(max, mins);
  }, null);
  const autoNextStart = lastBlockEnd !== null ? minutesToHHMM(lastBlockEnd) : wakeUpTime;
  const suggestedStart = selectedStart ?? autoNextStart;

  const scheduledTaskIds = new Set(allBlocks.map((b) => b.taskId));
  const allTasksList = tasksQuery.data ?? [];
  const unscheduled = allTasksList.filter((task) => !scheduledTaskIds.has(task.id));
  const tasksById = new Map(allTasksList.map((task) => [task.id, task]));
  const checklistCounts: Record<string, { done: number; total: number }> = {};
  for (const task of allTasksList) {
    if (task.checklistItems.length > 0) {
      checklistCounts[task.id] = {
        done: task.checklistItems.filter((i) => i.isCompleted).length,
        total: task.checklistItems.length,
      };
    }
  }
  const tomorrowKey = shiftDateKey(dateKey, 1);

  const toggleBlockTask = (block: TimeBlockResponse): void => {
    const done = block.task.status === 'COMPLETED';
    if (!done && getAskProgressEnabled()) {
      setCompletingBlock(block);
      return;
    }
    toggleTaskMutation.mutate({
      id: block.taskId,
      data: {
        version: block.task.version,
        status: done ? 'PENDING' : 'COMPLETED',
        progressPercent: done ? 0 : 100,
      },
    });
  };

  const handleMoveOrResize = (
    block: TimeBlockResponse,
    nextStartMin: number,
    nextEndMin: number,
  ): void => {
    const startIso = buildIsoForLocalDateTime(dateKey, minutesToHHMM(nextStartMin));
    const endIso = buildIsoForLocalDateTime(dateKey, minutesToHHMM(nextEndMin));
    updateBlockMutation.mutate({
      id: block.id,
      data: { version: block.version, startAt: startIso, endAt: endIso },
    });
  };

  const copyToTomorrow = (block: TimeBlockResponse): void => {
    if (block.kind === 'ALL_DAY') {
      duplicateMutation.mutate({
        id: block.id,
        payload: { kind: 'ALL_DAY', localDate: tomorrowKey, cloneTask: true },
      });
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

  const handleScheduleExisting = (
    task: TaskResponse,
    kind: TimeBlockKind,
    startTime: string,
    duration: number,
  ): void => {
    if (kind === 'ALL_DAY') {
      createBlockMutation.mutate({ taskId: task.id, kind: 'ALL_DAY', localDate: dateKey, timezone });
      return;
    }
    const startIso = buildIsoForLocalDateTime(dateKey, startTime);
    const endIso = new Date(new Date(startIso).getTime() + duration * 60_000).toISOString();
    createBlockMutation.mutate({
      taskId: task.id,
      kind: 'TIMED',
      startAt: startIso,
      endAt: endIso,
      timezone,
    });
  };

  return (
    <div className="space-y-5 pb-12">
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
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setTemplatesOpen(true)}>
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('templates.button')}</span>
            </Button>
            {allBlocks.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => setDuplicateDayOpen(true)}>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('timeline.duplicateDay')}</span>
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => navigate('/today')}>
              {t('timeline.todayBtn')}
            </Button>
          </div>
        }
      />

      <WeekStrip
        days={weekDays}
        selectedDate={dateKey}
        todayKey={todayKey}
        onSelectDate={(nextDate) => {
          setSelectedStart(null);
          navigate(nextDate === todayKey ? '/today' : `/day/${nextDate}`);
        }}
      />

      {conflictMsg && <Alert variant="warning">{conflictMsg}</Alert>}
      {overlapCount > 0 && (
        <Alert variant="warning">{t('timeline.overlapWarning', { count: overlapCount })}</Alert>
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
                  onClick={() => toggleBlockTask(block)}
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
                  onClick={() => deleteBlockMutation.mutate(block)}
                  className="cursor-pointer text-[var(--muted)] hover:text-[var(--danger)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Split View: Full Always-Drawn Day Timeline + Desktop Side Composer Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          {blocksQuery.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full rounded-2xl" />
              <Skeleton className="h-24 w-full rounded-2xl" />
              <Skeleton className="h-24 w-full rounded-2xl" />
            </div>
          ) : (
            <DayTimelineCanvas
              dateKey={dateKey}
              isToday={isToday}
              dayStartHour={dayStartHour}
              dayEndHour={dayEndHour}
              wakeUpTime={wakeUpTime}
              bedtime={bedtime}
              use24h={use24h}
              locale={locale}
              blocks={timedBlocks}
              checklistCounts={checklistCounts}
              selectedStart={suggestedStart}
              onSelectSlot={(hhmm) => {
                setSelectedStart(hhmm);
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  setMobileSheetOpen(true);
                }
              }}
              onSaveSleepWindow={(nextWake, nextBed) =>
                saveSleepMutation.mutate({ wakeUpTime: nextWake, bedtime: nextBed })
              }
              onToggleComplete={toggleBlockTask}
              onEditBlock={(b) => setEditingBlock(b)}
              onMoveOrResize={handleMoveOrResize}
              onDuplicateToday={(b) =>
                duplicateMutation.mutate({ id: b.id, payload: { cloneTask: true } })
              }
              onCopyTomorrow={copyToTomorrow}
              onUnschedule={(id) => {
                const target = timedBlocks.find((b) => b.id === id);
                if (target) deleteBlockMutation.mutate(target);
              }}
            />
          )}
        </div>

        <aside className="hidden min-w-0 lg:col-span-5 lg:block xl:col-span-4">
          <TimelineSidePanel
            suggestedStart={suggestedStart}
            defaultDuration={defaultDuration}
            use24h={use24h}
            locale={locale}
            categories={categoriesQuery.data ?? []}
            unscheduledTasks={unscheduled}
            submitting={createAndScheduleMutation.isPending}
            onAddNew={(payload) => createAndScheduleMutation.mutate(payload)}
            onScheduleExisting={handleScheduleExisting}
          />
        </aside>
      </div>

      {/* Mobile Floating Action Button (FAB) */}
      <button
        type="button"
        aria-label={t('timeline.scheduleTask')}
        onClick={() => setMobileSheetOpen(true)}
        className="btn-accent-gradient fixed bottom-5 end-5 z-30 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full text-white shadow-[0_12px_32px_rgba(124,58,237,0.5)] transition-transform active:scale-95 lg:hidden"
      >
        <Plus className="h-6 w-6" aria-hidden="true" />
      </button>

      {/* Mobile Bottom-Sheet Composer Dialog */}
      {mobileSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t('timeline.scheduleTask')}
        >
          <div
            aria-hidden="true"
            onClick={() => setMobileSheetOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-t border-[var(--border-strong)] bg-[var(--bg)] p-4 pb-8 shadow-[0_-16px_48px_rgba(0,0,0,0.45)]">
            <div className="mb-3 flex items-center justify-between">
              <div className="mx-auto h-1.5 w-12 rounded-full bg-[var(--border-strong)]" />
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('timeline.cancel')}
                onClick={() => setMobileSheetOpen(false)}
                className="absolute end-3 top-3 h-8 w-8 rounded-full"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <TimelineSidePanel
              suggestedStart={suggestedStart}
              defaultDuration={defaultDuration}
              use24h={use24h}
              locale={locale}
              categories={categoriesQuery.data ?? []}
              unscheduledTasks={unscheduled}
              submitting={createAndScheduleMutation.isPending}
              onAddNew={(payload) => createAndScheduleMutation.mutate(payload)}
              onScheduleExisting={handleScheduleExisting}
            />
          </div>
        </div>
      )}

      <TaskEditDialog
        block={editingBlock}
        categories={categoriesQuery.data ?? []}
        checklistItems={editingBlock ? (tasksById.get(editingBlock.taskId)?.checklistItems ?? []) : []}
        saving={editBlockMutation.isPending}
        onClose={() => setEditingBlock(null)}
        onSave={(payload) => editBlockMutation.mutate(payload)}
        onToggleChecklist={(taskId, itemId, isCompleted) =>
          toggleChecklistMutation.mutate({ taskId, itemId, isCompleted })
        }
      />

      <DuplicateDayDialog
        open={duplicateDayOpen}
        sourceDate={dateKey}
        formattedDate={formattedTitle}
        blocks={allBlocks}
        firstDayOfWeek={firstDayOfWeek}
        locale={locale}
        use24h={use24h}
        submitting={duplicateDayMutation.isPending}
        onClose={() => setDuplicateDayOpen(false)}
        onSubmit={(payload) =>
          duplicateDayMutation.mutate({
            sourceDate: dateKey,
            sourceStartAt: bounds.startAt,
            sourceEndAt: bounds.endAt,
            targetDates: payload.targetDates,
            blockIds: payload.blockIds,
            cloneTask: true,
            onConflict: payload.onConflict,
            timezone,
          })
        }
      />

      <RoutineTemplatesDialog
        open={templatesOpen}
        blocks={allBlocks}
        applying={applyTemplateMutation.isPending}
        onClose={() => setTemplatesOpen(false)}
        onApply={(tpl) => applyTemplateMutation.mutate(tpl)}
        onNotify={(msg) => showToast({ message: msg, variant: 'success', durationMs: 2500 })}
      />

      <CompleteProgressDialog
        block={completingBlock}
        saving={toggleTaskMutation.isPending}
        onClose={() => setCompletingBlock(null)}
        onSaveProgress={(block, percent, markDone) => {
          const nextStatus = markDone
            ? 'COMPLETED'
            : percent >= 100
              ? 'COMPLETED'
              : percent > 0
                ? 'IN_PROGRESS'
                : 'PENDING';
          toggleTaskMutation.mutate(
            {
              id: block.taskId,
              data: {
                version: block.task.version,
                status: nextStatus,
                progressPercent: percent,
              },
            },
            {
              onSuccess: () => setCompletingBlock(null),
            },
          );
        }}
      />
    </div>
  );
}
