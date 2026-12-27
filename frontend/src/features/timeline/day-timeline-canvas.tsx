import {
  AlertTriangle,
  CalendarArrowUp,
  Check,
  Copy,
  GripVertical,
  ListChecks,
  Moon,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TaskIcon } from '../../components/shared';
import { Badge, Button, TimePicker } from '../../components/ui';
import { cn } from '../../lib/cn';
import type { TimeBlockResponse } from '../../types/generated/api.types';
import {
  formatDurationLabel,
  formatTimeLabel,
  layoutTimedBlocks,
  minutesToHHMM,
} from './timeline-utils';

const HOUR_HEIGHT = 80;
const SNAP_MINUTES = 15;
const SLEEP_PRESETS = [
  { labelKey: 'timeline.earlyBird', wake: '06:00', bed: '22:00' },
  { labelKey: 'timeline.standard', wake: '07:00', bed: '23:00' },
  { labelKey: 'timeline.nightOwl', wake: '09:00', bed: '23:59' },
  { labelKey: 'timeline.fullDay', wake: '00:00', bed: '23:59' },
] as const;

interface DragState {
  blockId: string;
  mode: 'move' | 'resize';
  originY: number;
  initialStartMin: number;
  initialEndMin: number;
  currentStartMin: number;
  currentEndMin: number;
}

interface DayTimelineCanvasProps {
  dateKey: string;
  isToday: boolean;
  dayStartHour: number;
  dayEndHour: number;
  wakeUpTime: string;
  bedtime: string;
  use24h: boolean;
  locale: string;
  blocks: TimeBlockResponse[];
  checklistCounts?: Record<string, { done: number; total: number }>;
  selectedStart: string;
  onSelectSlot: (hhmm: string) => void;
  onSaveSleepWindow: (wakeUpTime: string, bedtime: string) => void;
  onToggleComplete: (block: TimeBlockResponse) => void;
  onEditBlock: (block: TimeBlockResponse) => void;
  onMoveOrResize: (block: TimeBlockResponse, nextStartMin: number, nextEndMin: number) => void;
  onDuplicateToday: (block: TimeBlockResponse) => void;
  onCopyTomorrow: (block: TimeBlockResponse) => void;
  onUnschedule: (blockId: string) => void;
}

function snapTo(minutes: number, step: number): number {
  return Math.round(minutes / step) * step;
}

export function DayTimelineCanvas({
  dateKey,
  isToday,
  dayStartHour,
  dayEndHour,
  wakeUpTime,
  bedtime,
  use24h,
  locale,
  blocks,
  checklistCounts = {},
  selectedStart,
  onSelectSlot,
  onSaveSleepWindow,
  onToggleComplete,
  onEditBlock,
  onMoveOrResize,
  onDuplicateToday,
  onCopyTomorrow,
  onUnschedule,
}: DayTimelineCanvasProps) {
  const { t } = useTranslation();
  const [y, m, d] = dateKey.split('-').map(Number);
  const minBound = dayStartHour * 60;
  const maxBound = dayEndHour * 60;
  const hours = Array.from(
    { length: Math.max(1, dayEndHour - dayStartHour) },
    (_, i) => dayStartHour + i,
  );
  const positioned = layoutTimedBlocks(blocks, dayStartHour, dayEndHour);

  const [drag, setDrag] = useState<DragState | null>(null);
  const [sleepOpen, setSleepOpen] = useState(false);
  const [draftWake, setDraftWake] = useState(wakeUpTime);
  const [draftBed, setDraftBed] = useState(bedtime);
  const dragRef = useRef<DragState | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const nowLineRef = useRef<HTMLDivElement | null>(null);
  const scrolledRef = useRef(false);

  useEffect(() => {
    if (!isToday || scrolledRef.current || !nowLineRef.current) return;
    scrolledRef.current = true;
    if (typeof nowLineRef.current.scrollIntoView === 'function') {
      nowLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isToday, dateKey]);

  const clearLongPress = (): void => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const triggerHaptic = (): void => {
    try {
      navigator.vibrate?.(12);
    } catch {
      // Ignore unsupported vibrate APIs.
    }
  };

  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!isToday) return;
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, [isToday]);

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine = isToday && nowMinutes >= minBound && nowMinutes <= maxBound;
  const nowLabel = formatTimeLabel(now, use24h, locale);

  const totalBlocks = blocks.length;
  const completedBlocks = blocks.filter(
    (b) => b.task.status === 'COMPLETED' || (b.task.progressPercent ?? 0) > 0,
  ).length;
  const progressPct = totalBlocks > 0 ? Math.round((completedBlocks / totalBlocks) * 100) : 0;

  const startDrag = (
    event: ReactPointerEvent<HTMLElement>,
    block: TimeBlockResponse,
    mode: 'move' | 'resize',
    startMinutes: number,
    endMinutes: number,
  ): void => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const target = event.target as HTMLElement;
    if (target.closest('button')) return;

    const currentTarget = event.currentTarget;
    const pointerId = event.pointerId;
    const originY = event.clientY;

    const engage = (): void => {
      try {
        currentTarget.setPointerCapture(pointerId);
      } catch {
        // Pointer may have already ended.
      }
      const next: DragState = {
        blockId: block.id,
        mode,
        originY,
        initialStartMin: startMinutes,
        initialEndMin: endMinutes,
        currentStartMin: startMinutes,
        currentEndMin: endMinutes,
      };
      dragRef.current = next;
      setDrag(next);
      triggerHaptic();
    };

    if (event.pointerType === 'touch' && mode === 'move') {
      clearLongPress();
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTimerRef.current = null;
        engage();
      }, 240);
      return;
    }

    event.stopPropagation();
    engage();
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>): void => {
    const active = dragRef.current;
    if (!active) return;

    const deltaMinutes = snapTo(
      ((event.clientY - active.originY) / HOUR_HEIGHT) * 60,
      SNAP_MINUTES,
    );
    const duration = active.initialEndMin - active.initialStartMin;

    let currentStartMin = active.initialStartMin;
    let currentEndMin = active.initialEndMin;

    if (active.mode === 'move') {
      currentStartMin = Math.max(
        minBound,
        Math.min(maxBound - duration, active.initialStartMin + deltaMinutes),
      );
      currentEndMin = currentStartMin + duration;
    } else {
      currentEndMin = Math.max(
        active.initialStartMin + SNAP_MINUTES,
        Math.min(maxBound, active.initialEndMin + deltaMinutes),
      );
    }

    if (currentStartMin !== active.currentStartMin || currentEndMin !== active.currentEndMin) {
      const updated: DragState = { ...active, currentStartMin, currentEndMin };
      dragRef.current = updated;
      setDrag(updated);
      triggerHaptic();
    }
  };

  const handlePointerUp = (
    event: ReactPointerEvent<HTMLElement>,
    block: TimeBlockResponse,
  ): void => {
    clearLongPress();
    const active = dragRef.current;
    if (!active || active.blockId !== block.id) return;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    dragRef.current = null;
    setDrag(null);

    if (
      active.currentStartMin !== active.initialStartMin ||
      active.currentEndMin !== active.initialEndMin
    ) {
      onMoveOrResize(block, active.currentStartMin, active.currentEndMin);
    }
  };

  const applyPreset = (wake: string, bed: string): void => {
    setDraftWake(wake);
    setDraftBed(bed);
    onSaveSleepWindow(wake, bed);
    setSleepOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Floating Progress & Sleep Window Strip — no heavy outer box trapping the timeline */}
      <div className="surface-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] px-4 py-2.5 shadow-[var(--shadow-sm)]">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span className="tabular-nums">
            {totalBlocks === 0
              ? t('timeline.dayEmptyTitle')
              : `${completedBlocks} / ${totalBlocks} · ${progressPct}%`}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setDraftWake(wakeUpTime);
              setDraftBed(bedtime);
              setSleepOpen((prev) => !prev);
            }}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium tabular-nums transition-colors',
              sleepOpen
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]',
            )}
          >
            <Moon className="h-3 w-3" aria-hidden="true" />
            <span>{t('timeline.activeWindow', { wake: wakeUpTime, bed: bedtime })}</span>
          </button>

          <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[var(--border)] sm:block">
            <div
              className="btn-accent-gradient h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Inline Sleep Hours Customizer (hides sleeping hours directly!) */}
      {sleepOpen && (
        <div className="surface-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/30 px-4 py-3 shadow-[var(--shadow-sm)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
              <Moon className="h-3.5 w-3.5 text-[var(--accent)]" />
              {t('timeline.sleepHours')}
            </span>
            <div className="w-24">
              <TimePicker
                size="sm"
                minuteStep={15}
                ariaLabel={t('settings.wakeUpTime')}
                value={draftWake}
                onChange={setDraftWake}
              />
            </div>
            <span className="text-xs text-[var(--muted)]">–</span>
            <div className="w-24">
              <TimePicker
                size="sm"
                minuteStep={15}
                ariaLabel={t('settings.bedtime')}
                value={draftBed}
                onChange={setDraftBed}
              />
            </div>
            <Button
              size="sm"
              className="h-8"
              onClick={() => {
                onSaveSleepWindow(draftWake, draftBed);
                setSleepOpen(false);
              }}
            >
              {t('settings.save')}
            </Button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SLEEP_PRESETS.map((preset) => (
              <button
                key={preset.labelKey}
                type="button"
                onClick={() => applyPreset(preset.wake, preset.bed)}
                className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {t(preset.labelKey)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Scrollable Timeline Canvas with Central Flowing Axis Spine */}
      <div className="relative select-none" style={{ height: hours.length * HOUR_HEIGHT }}>
        {/* Signature central timeline line — all times & events anchor here */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 start-[76px] top-0 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[var(--accent)]/60 via-[var(--border-strong)] to-[var(--accent-2)]/50 rtl:translate-x-1/2"
        />

        {/* Clickable Hour Rows */}
        {hours.map((hour, idx) => {
          const hhmm = minutesToHHMM(hour * 60);
          const label = formatTimeLabel(new Date(y, (m || 1) - 1, d || 1, hour, 0), use24h, locale);
          const isTargetHour = !drag && selectedStart.startsWith(`${String(hour).padStart(2, '0')}:`);

          return (
            <button
              key={hour}
              type="button"
              onClick={() => onSelectSlot(hhmm)}
              title={t('timeline.clickSlotHint', { time: hhmm })}
              style={{ top: idx * HOUR_HEIGHT, height: HOUR_HEIGHT }}
              className={cn(
                'group absolute inset-x-0 flex cursor-pointer items-stretch text-start transition-colors',
                isTargetHour ? 'bg-[var(--accent-soft)]/35' : 'hover:bg-[var(--surface-subtle)]/45',
              )}
            >
              {/* Time label */}
              <span
                className={cn(
                  'w-[66px] shrink-0 whitespace-nowrap px-1.5 pt-1.5 text-end text-[10px] font-semibold tabular-nums transition-colors sm:px-2 sm:text-[11px]',
                  isTargetHour ? 'text-[var(--accent)]' : 'text-[var(--muted)]',
                )}
              >
                {label}
              </span>

              {/* Hour node directly on the central line */}
              <span className="relative flex w-[24px] shrink-0 justify-center pt-2.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-2 w-2 rounded-full transition-all',
                    isTargetHour
                      ? 'scale-125 bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]'
                      : 'bg-[var(--border-strong)] group-hover:scale-125 group-hover:bg-[var(--accent)]',
                  )}
                />
              </span>

              {/* Slot Guide Line */}
              <div className="relative flex-1 border-t border-[var(--border)]/70">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dotted border-[var(--border)]/65"
                />
                <span
                  className={cn(
                    'ms-3 mt-1.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-opacity',
                    isTargetHour
                      ? 'border-dashed border-[var(--accent)]/60 bg-[var(--accent)]/12 text-[var(--accent)] opacity-100'
                      : 'border-transparent text-[var(--muted)] opacity-0 group-hover:opacity-100',
                  )}
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  <span>{t('timeline.clickSlotHint', { time: hhmm })}</span>
                </span>
              </div>
            </button>
          );
        })}

        {/* Live current-time indicator anchored on the central line */}
        {showNowLine && (
          <div
            ref={nowLineRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 z-20 flex -translate-y-1/2 items-center"
            style={{ top: ((nowMinutes - minBound) / 60) * HOUR_HEIGHT }}
          >
            <span className="flex w-[66px] shrink-0 justify-end pe-1.5 sm:pe-2">
              <span className="rounded-md bg-[var(--danger)] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-[0_0_10px_var(--danger)] tabular-nums">
                {nowLabel}
              </span>
            </span>
            <span className="ms-[5px] h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--danger)] shadow-[0_0_12px_var(--danger)]" />
            <span className="h-[2px] flex-1 bg-gradient-to-r from-[var(--danger)] via-[var(--danger)]/55 to-transparent" />
          </div>
        )}

        {/* Spine-Anchored Draggable & Resizable Event Cards */}
        <div className="pointer-events-none absolute inset-y-0 start-[76px] end-3">
          {positioned.map(({ block, startMinutes, endMinutes, column, totalColumns }) => {
            const isDragging = drag?.blockId === block.id;
            const liveStart = isDragging ? drag.currentStartMin : startMinutes;
            const liveEnd = isDragging ? drag.currentEndMin : endMinutes;
            const liveDuration = Math.max(SNAP_MINUTES, liveEnd - liveStart);

            const top = ((liveStart - minBound) / 60) * HOUR_HEIGHT + 3;
            const height = Math.max(40, (liveDuration / 60) * HOUR_HEIGHT - 6);
            const widthPct = 100 / totalColumns;
            const done = block.task.status === 'COMPLETED' || (block.task.progressPercent ?? 0) > 0;
            const progressPct = block.task.progressPercent ?? (done ? 100 : 0);
            const showPartialProgress = progressPct > 0 && progressPct < 100;
            const accent = block.task.color || '#6366f1';
            const compact = height < 58;
            const isTall = height >= 100;

            const startDateObj = new Date(
              y,
              (m || 1) - 1,
              d || 1,
              Math.floor(liveStart / 60),
              liveStart % 60,
            );
            const endDateObj = new Date(
              y,
              (m || 1) - 1,
              d || 1,
              Math.floor(liveEnd / 60),
              liveEnd % 60,
            );
            const startLabel = formatTimeLabel(startDateObj, use24h, locale);
            const endLabel = formatTimeLabel(endDateObj, use24h, locale);

            return (
              <div
                key={block.id}
                style={{
                  top,
                  height,
                  width: `calc(${widthPct}% - 4px)`,
                  insetInlineStart: `calc(${column * widthPct}%)`,
                }}
                className={cn(
                  'pointer-events-none absolute flex',
                  isTall ? 'items-start' : 'items-center',
                )}
              >
                {/* Node + short connector anchored right on the central line (first column) */}
                {column === 0 && (
                  <div
                    className={cn(
                      'pointer-events-auto relative z-20 -ms-3.5 flex items-center',
                      isTall && 'mt-3',
                    )}
                  >
                    <button
                      type="button"
                      aria-label={block.task.title}
                      onClick={() => onToggleComplete(block)}
                      style={{
                        backgroundColor: done ? accent : 'var(--surface)',
                        borderColor: accent,
                        color: done ? '#ffffff' : accent,
                        boxShadow: done ? `0 0 14px ${accent}77` : `0 0 0 4px var(--bg)`,
                      }}
                      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-transform hover:scale-110"
                    >
                      {done ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <TaskIcon name={block.task.iconValue} className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: accent }}
                      className="h-[2px] w-3 opacity-60"
                    />
                  </div>
                )}

                {/* Live floating time pill while dragging/resizing */}
                {isDragging && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-7 start-8 z-40 rounded-full border border-[var(--accent)]/60 bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)] shadow-[var(--shadow-md)] tabular-nums"
                  >
                    {startLabel} – {endLabel} ({formatDurationLabel(liveDuration)})
                  </div>
                )}

                {/* Glassmorphic Event Card */}
                <div
                  onPointerDown={(e) => startDrag(e, block, 'move', startMinutes, endMinutes)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={(e) => handlePointerUp(e, block)}
                  onPointerCancel={(e) => handlePointerUp(e, block)}
                  style={{
                    height: '100%',
                    touchAction: isDragging ? 'none' : 'pan-y',
                    background: isTall
                      ? `linear-gradient(155deg, ${accent}28 0%, ${accent}0d 32%, var(--surface) 78%)`
                      : `linear-gradient(125deg, ${accent}24 0%, var(--surface) 70%)`,
                    borderInlineStartColor: accent,
                    boxShadow: isDragging
                      ? `0 14px 32px -8px ${accent}55, inset 0 1px 0 rgb(255 255 255 / 0.14)`
                      : '0 2px 10px -4px rgb(0 0 0 / 0.22), inset 0 1px 0 rgb(255 255 255 / 0.08)',
                  }}
                  className={cn(
                    'group pointer-events-auto relative flex min-w-0 flex-1 cursor-grab flex-col overflow-hidden rounded-2xl border border-s-[3px] px-3.5 backdrop-blur-md transition-shadow active:cursor-grabbing',
                    isTall ? 'justify-start py-3' : 'justify-center py-2 sm:pb-1.5 sm:pt-1',
                    column > 0 && 'ms-2',
                    isDragging
                      ? 'z-30 scale-[1.015] border-[var(--accent)] ring-1 ring-[var(--accent)]/40'
                      : block.hasOverlap
                        ? 'z-10 border-[var(--warning)]/80'
                        : 'z-10 border-[var(--border-strong)] hover:border-white/20',
                  )}
                >
                  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <GripVertical
                        className="hidden h-3.5 w-3.5 shrink-0 text-[var(--muted)]/45 group-hover:text-[var(--muted)] sm:block"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-1.5">
                          <p
                            className={cn(
                              'truncate text-[13px] font-semibold tracking-tight text-[var(--text)]',
                              done && 'text-[var(--muted)] line-through',
                            )}
                          >
                            {block.task.title}
                          </p>
                          <span
                            style={{ backgroundColor: `${accent}26`, color: accent }}
                            className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums"
                          >
                            {formatDurationLabel(liveDuration)}
                          </span>
                          {showPartialProgress && (
                            <span
                              style={{ backgroundColor: `${accent}1f`, color: accent }}
                              className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums"
                            >
                              {progressPct}%
                            </span>
                          )}
                          {block.hasOverlap && !isDragging && (
                            <Badge variant="warning" className="hidden px-1.5 py-0 text-[10px] sm:inline-flex">
                              <AlertTriangle className="h-2.5 w-2.5" />
                              {t('timeline.overlapBadge')}
                            </Badge>
                          )}
                        </div>
                        {(!compact || isDragging) && (
                          <div className="mt-0.5 flex items-center gap-2">
                            <p className="whitespace-nowrap text-[11px] font-medium text-[var(--muted)] tabular-nums">
                              {startLabel} – {endLabel}
                            </p>
                            {checklistCounts[block.taskId] &&
                              checklistCounts[block.taskId].total > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--muted)] tabular-nums">
                                  <ListChecks className="h-2.5 w-2.5" aria-hidden="true" />
                                  {checklistCounts[block.taskId].done}/
                                  {checklistCounts[block.taskId].total}
                                </span>
                              )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      className={cn(
                        'flex w-fit shrink-0 items-center gap-0.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/90 p-0.5 shadow-sm backdrop-blur-sm transition-opacity',
                        isDragging
                          ? 'opacity-0'
                          : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100',
                      )}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-lg text-[var(--muted)] hover:text-[var(--accent)]"
                        title={t('timeline.editTask')}
                        aria-label={t('timeline.editTask')}
                        onClick={() => onEditBlock(block)}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-lg text-[var(--muted)] hover:text-[var(--accent)]"
                        title={t('timeline.duplicateToday')}
                        aria-label={t('timeline.duplicateToday')}
                        onClick={() => onDuplicateToday(block)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-lg text-[var(--muted)] hover:text-[var(--accent)]"
                        title={t('timeline.duplicateTomorrow')}
                        aria-label={t('timeline.duplicateTomorrow')}
                        onClick={() => onCopyTomorrow(block)}
                      >
                        <CalendarArrowUp className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-lg text-[var(--muted)] hover:text-[var(--danger)]"
                        title={t('timeline.unschedule')}
                        aria-label={t('timeline.unschedule')}
                        onClick={() => onUnschedule(block.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {/* Partial completion progress bar */}
                  {showPartialProgress && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-[var(--border)]/40"
                    >
                      <div
                        style={{ width: `${progressPct}%`, backgroundColor: accent }}
                        className="h-full rounded-e-full transition-all duration-300"
                      />
                    </div>
                  )}

                  {/* Drag-to-resize bottom handle */}
                  <div
                    role="separator"
                    aria-label="Resize duration"
                    onPointerDown={(e) => startDrag(e, block, 'resize', startMinutes, endMinutes)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={(e) => handlePointerUp(e, block)}
                    onPointerCancel={(e) => handlePointerUp(e, block)}
                    className="absolute inset-x-0 bottom-0 flex h-5 cursor-ns-resize touch-none items-center justify-center sm:h-2.5"
                  >
                    <span className="h-1 w-12 rounded-full bg-[var(--muted)]/0 transition-colors group-hover:bg-[var(--muted)]/50" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
