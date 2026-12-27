import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Lock, Pause, Play, Square, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { EmptyState, PageHeader, TaskIcon } from '../../components/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CustomSelect,
  Skeleton,
} from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { cn } from '../../lib/cn';
import { useAuthStore } from '../../stores/auth.store';
import { useToastStore } from '../../stores/toast.store';
import type { FocusSessionResponse, TaskResponse } from '../../types/generated/api.types';
import { FocusFlipClock } from './focus-flip-clock';
import { FocusTimerRing } from './focus-timer-ring';

type TimerStyle = 'ring' | 'flip';
const STYLE_STORAGE_KEY = 'nazem.focus-style';

function readTimerStyle(): TimerStyle {
  try {
    return localStorage.getItem(STYLE_STORAGE_KEY) === 'flip' ? 'flip' : 'ring';
  } catch {
    return 'ring';
  }
}

const PRESETS = [15, 25, 45, 60] as const;

function playChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.1);
  } catch {
    // Ignore audio errors when autoplay is blocked.
  }
}

export function FocusPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const initialized = useAuthStore((state) => state.initialized);
  const showToast = useToastStore((state) => state.showToast);

  const [duration, setDuration] = useState<number>(25);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [timerStyle, setTimerStyle] = useState<TimerStyle>(() => readTimerStyle());
  const [elapsed, setElapsed] = useState(0);
  const completedRef = useRef<string | null>(null);

  const changeTimerStyle = (next: TimerStyle): void => {
    setTimerStyle(next);
    try {
      localStorage.setItem(STYLE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors cleanly.
    }
  };

  const activeQuery = useQuery({
    queryKey: ['focus', 'active'],
    queryFn: () => apiRequest<FocusSessionResponse | null>('/focus/active', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const historyQuery = useQuery({
    queryKey: ['focus', 'history'],
    queryFn: () => apiRequest<FocusSessionResponse[]>('/focus/history', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const tasksQuery = useQuery({
    queryKey: ['tasks', 'focus-pool'],
    queryFn: () => apiRequest<TaskResponse[]>('/tasks?status=PENDING', { accessToken }),
    enabled: Boolean(accessToken),
  });

  const active = activeQuery.data ?? null;

  useEffect(() => {
    if (!active) {
      setElapsed(0);
      return;
    }
    setElapsed(active.elapsedSeconds);
  }, [active?.id, active?.elapsedSeconds]); // eslint-disable-line react-hooks/exhaustive-deps

  const invalidate = (): void => {
    void queryClient.invalidateQueries({ queryKey: ['focus'] });
  };

  const startMutation = useMutation({
    mutationFn: () =>
      apiRequest<FocusSessionResponse>('/focus/start', {
        method: 'POST',
        accessToken,
        body: JSON.stringify({
          durationMinutes: duration,
          ...(selectedTaskId ? { taskId: selectedTaskId } : {}),
        }),
      }),
    onSuccess: invalidate,
  });

  const pauseMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<FocusSessionResponse>(`/focus/${id}/pause`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({ elapsedSeconds: elapsed }),
      }),
    onSuccess: invalidate,
  });

  const resumeMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<FocusSessionResponse>(`/focus/${id}/resume`, {
        method: 'PATCH',
        accessToken,
      }),
    onSuccess: invalidate,
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<FocusSessionResponse>(`/focus/${id}/complete`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({ elapsedSeconds: elapsed }),
      }),
    onSuccess: () => {
      if (soundEnabled) playChime();
      showToast({ message: t('focus.completedToast'), variant: 'success' });
      invalidate();
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<FocusSessionResponse>(`/focus/${id}/cancel`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({ elapsedSeconds: elapsed }),
      }),
    onSuccess: invalidate,
  });

  useEffect(() => {
    if (!active || active.status !== 'ACTIVE') return;
    const total = active.durationMinutes * 60;
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= total && completedRef.current !== active.id) {
          completedRef.current = active.id;
          completeMutation.mutate(active.id);
        }
        return Math.min(total, next);
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, completeMutation]);

  if (!initialized) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-48 rounded-2xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('focus.title')} description={t('focus.description')} />
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={t('focus.title')}
          description={t('focus.signInPrompt')}
          action={
            <Link to="/login">
              <Button>{t('auth.signIn')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const totalSeconds = (active?.durationMinutes ?? duration) * 60;
  const remainingSeconds = Math.max(0, totalSeconds - elapsed);
  const statusLabel = active
    ? active.status === 'ACTIVE'
      ? t('focus.statusActive')
      : t('focus.statusPaused')
    : t('focus.statusReady');

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('focus.title')}
        description={t('focus.description')}
        actions={
          <Button
            variant="outline"
            size="icon"
            aria-label={soundEnabled ? t('focus.mute') : t('focus.unmute')}
            onClick={() => setSoundEnabled((v) => !v)}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="surface-glass lg:col-span-7">
          <CardContent className="flex flex-col items-center gap-6 p-6 sm:p-8">
            {/* Timer Style Switch: Ring | Flip Clock */}
            <div className="grid w-full max-w-[240px] grid-cols-2 gap-1 rounded-xl bg-[var(--surface-subtle)] p-1">
              <button
                type="button"
                onClick={() => changeTimerStyle('ring')}
                className={cn(
                  'cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-all',
                  timerStyle === 'ring'
                    ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--text)]',
                )}
              >
                {t('focus.styleRing')}
              </button>
              <button
                type="button"
                onClick={() => changeTimerStyle('flip')}
                className={cn(
                  'cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-all',
                  timerStyle === 'flip'
                    ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--text)]',
                )}
              >
                {t('focus.styleFlip')}
              </button>
            </div>

            {timerStyle === 'flip' ? (
              <FocusFlipClock
                remainingSeconds={remainingSeconds}
                statusLabel={statusLabel}
                active={active?.status === 'ACTIVE'}
                hasActiveSession={Boolean(active)}
                taskTitle={active?.task?.title ?? null}
                taskIcon={active?.task?.iconValue ?? null}
                syncKey={active ? `${active.id}-${active.status}-${active.elapsedSeconds}` : `idle-${duration}`}
                onStartOrResume={() =>
                  active ? resumeMutation.mutate(active.id) : startMutation.mutate()
                }
                onPause={() => active && pauseMutation.mutate(active.id)}
                onComplete={() => active && completeMutation.mutate(active.id)}
              />
            ) : (
              <FocusTimerRing
                remainingSeconds={remainingSeconds}
                totalSeconds={totalSeconds}
                statusLabel={statusLabel}
                active={active?.status === 'ACTIVE'}
              />
            )}

            {active?.task && (
              <div className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--text)]">
                <TaskIcon name={active.task.iconValue} className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{active.task.title}</span>
              </div>
            )}

            {!active && (
              <div className="w-full max-w-sm space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  {PRESETS.map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setDuration(min)}
                      className={cn(
                        'cursor-pointer rounded-xl border py-2 text-xs font-semibold tabular-nums transition-all',
                        duration === min
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
                      )}
                    >
                      {min}m
                    </button>
                  ))}
                </div>

                <CustomSelect
                  value={selectedTaskId}
                  ariaLabel={t('focus.linkTask')}
                  placeholder={t('focus.noTask')}
                  onChange={setSelectedTaskId}
                  options={[
                    { value: '', label: t('focus.noTask') },
                    ...(tasksQuery.data ?? []).map((task) => ({
                      value: task.id,
                      label: task.title,
                      color: task.color || '#6366f1',
                      icon: <TaskIcon name={task.iconValue} className="h-3.5 w-3.5" />,
                    })),
                  ]}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {!active ? (
                <Button size="lg" loading={startMutation.isPending} onClick={() => startMutation.mutate()}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{t('focus.start')}</span>
                </Button>
              ) : (
                <>
                  {active.status === 'ACTIVE' ? (
                    <Button variant="secondary" size="lg" onClick={() => pauseMutation.mutate(active.id)}>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      <span>{t('focus.pause')}</span>
                    </Button>
                  ) : (
                    <Button size="lg" onClick={() => resumeMutation.mutate(active.id)}>
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>{t('focus.resume')}</span>
                    </Button>
                  )}
                  <Button variant="primary" size="lg" onClick={() => completeMutation.mutate(active.id)}>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{t('focus.complete')}</span>
                  </Button>
                  <Button variant="outline" size="lg" onClick={() => cancelMutation.mutate(active.id)}>
                    <Square className="h-4 w-4" aria-hidden="true" />
                    <span>{t('focus.cancel')}</span>
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>{t('focus.historyTitle')}</CardTitle>
            <CardDescription>{t('focus.historyDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {(historyQuery.data ?? []).length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--muted)]">{t('focus.historyEmpty')}</p>
            ) : (
              (historyQuery.data ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text)]">
                      {item.task?.title ?? t('focus.unlinkedSession')}
                    </p>
                    <p className="text-[11px] text-[var(--muted)] tabular-nums">
                      {Math.round(item.elapsedSeconds / 60)}m / {item.durationMinutes}m
                    </p>
                  </div>
                  <Badge variant={item.status === 'COMPLETED' ? 'success' : 'neutral'}>
                    {item.status === 'COMPLETED' ? t('focus.done') : t('focus.cancelled')}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
