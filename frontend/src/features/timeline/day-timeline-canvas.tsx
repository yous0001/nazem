import {
  AlertTriangle,
  CalendarArrowUp,
  Check,
  Clock,
  Copy,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import { type PointerEvent as ReactPointerEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge, Button, Card } from '../../components/ui';
import { cn } from '../../lib/cn';
import type { TimeBlockResponse } from '../../types/generated/api.types';
import {
  formatDurationLabel,
  formatTimeLabel,
  layoutTimedBlocks,
  minutesToHHMM,
} from './timeline-utils';

const HOUR_HEIGHT = 76;
const SNAP_MINUTES = 15;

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
  use24h: boolean;
  locale: string;
  blocks: TimeBlockResponse[];
  selectedStart: string;
  onSelectSlot: (hhmm: string) => void;
  onToggleComplete: (block: TimeBlockResponse) => void;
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
  use24h,
  locale,
  blocks,
  selectedStart,
  onSelectSlot,
  onToggleComplete,
  onMoveOrResize,
  onDuplicateToday,
  onCopyTomorrow,
  onUnschedule,
}: DayTimelineCanvasProps) {
  const { t } = useTranslation();
  const [y, m, d] = dateKey.split('-').map(Number);
  const minBound = dayStartHour * 60;
  const maxBound = dayEndHour * 60;
  const hours = Array.from({ length: Math.max(1, dayEndHour - dayStartHour) }, (_, i) => dayStartHour + i);
  const positioned = layoutTimedBlocks(blocks, dayStartHour, dayEndHour);

  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine = isToday && nowMinutes >= minBound && nowMinutes <= maxBound;

  const startDrag = (
    event: ReactPointerEvent<HTMLElement>,
    block: TimeBlockResponse,
    mode: 'move' | 'resize',
    startMinutes: number,
    endMinutes: number,
  ): void => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('button')) return;

    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);

    const next: DragState = {
      blockId: block.id,
      mode,
      originY: event.clientY,
      initialStartMin: startMinutes,
      initialEndMin: endMinutes,
      currentStartMin: startMinutes,
      currentEndMin: endMinutes,
    };
    dragRef.current = next;
    setDrag(next);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>): void => {
    const active = dragRef.current;
    if (!active) return;

    const deltaMinutes = snapTo(((event.clientY - active.originY) / HOUR_HEIGHT) * 60, SNAP_MINUTES);
    const duration = active.initialEndMin - active.initialStartMin;

    let currentStartMin = active.initialStartMin;
    let currentEndMin = active.initialEndMin;

    if (active.mode === 'move') {
      currentStartMin = Math.max(minBound, Math.min(maxBound - duration, active.initialStartMin + deltaMinutes));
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
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLElement>, block: TimeBlockResponse): void => {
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

  return (
    <Card className="overflow-hidden border-[var(--border)] bg-[var(--surface)]/85 shadow-[var(--shadow-md)] backdrop-blur-sm">
      <div className="relative select-none" style={{ height: hours.length * HOUR_HEIGHT }}>
        {/* Full clickable hour grid — always drawn even when empty */}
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
                'group absolute inset-x-0 flex cursor-pointer items-stretch border-b border-[var(--border)] text-start transition-colors',
                isTargetHour
                  ? 'bg-[var(--accent-soft)]/50'
                  : 'hover:bg-[var(--surface-subtle)]/55',
              )}
            >
              <span
                className={cn(
                  'w-16 shrink-0 px-2.5 pt-2 text-end text-[11px] font-semibold tabular-nums transition-colors',
                  isTargetHour ? 'text-[var(--accent)]' : 'text-[var(--muted)]',
                )}
              >
                {label}
              </span>

              <div className="relative flex-1 border-s border-[var(--border)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[var(--border)]/80"
                />
                <span
                  className={cn(
                    'ms-3 mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-opacity',
                    isTargetHour
                      ? 'bg-[var(--accent)]/15 text-[var(--accent)] opacity-100'
                      : 'text-[var(--muted)] opacity-0 group-hover:opacity-100',
                  )}
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  <span>{t('timeline.clickSlotHint', { time: hhmm })}</span>
                </span>
              </div>
            </button>
          );
        })}

        {/* Live current-time indicator line */}
        {showNowLine && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
            style={{ top: ((nowMinutes - minBound) / 60) * HOUR_HEIGHT }}
          >
            <span className="ms-[59px] h-2.5 w-2.5 rounded-full bg-[var(--danger)] shadow-[0_0_10px_var(--danger)]" />
            <span className="h-[2px] flex-1 bg-gradient-to-r from-[var(--danger)] to-[var(--danger)]/20" />
          </div>
        )}

        {/* Draggable & Resizable Time Block Cards */}
        <div className="pointer-events-none absolute inset-y-0 start-16 end-2.5">
          {positioned.map(({ block, startMinutes, endMinutes, column, totalColumns }) => {
            const isDragging = drag?.blockId === block.id;
            const liveStart = isDragging ? drag.currentStartMin : startMinutes;
            const liveEnd = isDragging ? drag.currentEndMin : endMinutes;
            const liveDuration = Math.max(SNAP_MINUTES, liveEnd - liveStart);

            const top = ((liveStart - minBound) / 60) * HOUR_HEIGHT + 2;
            const height = Math.max(36, (liveDuration / 60) * HOUR_HEIGHT - 4);
            const widthPct = 100 / totalColumns;
            const done = block.task.status === 'COMPLETED';
            const accent = block.task.color || '#6366f1';
            const compact = height < 54;

            const startDateObj = new Date(y, (m || 1) - 1, d || 1, Math.floor(liveStart / 60), liveStart % 60);
            const endDateObj = new Date(y, (m || 1) - 1, d || 1, Math.floor(liveEnd / 60), liveEnd % 60);
            const startLabel = formatTimeLabel(startDateObj, use24h, locale);
            const endLabel = formatTimeLabel(endDateObj, use24h, locale);

            return (
              <div
                key={block.id}
                onPointerDown={(e) => startDrag(e, block, 'move', startMinutes, endMinutes)}
                onPointerMove={handlePointerMove}
                onPointerUp={(e) => handlePointerUp(e, block)}
                onPointerCancel={(e) => handlePointerUp(e, block)}
                style={{
                  top,
                  height,
                  width: `calc(${widthPct}% - 6px)`,
                  insetInlineStart: `calc(${column * widthPct}% + 3px)`,
                  background: `linear-gradient(135deg, ${accent}1c 0%, var(--surface) 65%)`,
                  borderInlineStartColor: accent,
                }}
                className={cn(
                  'group pointer-events-auto absolute flex cursor-grab flex-col justify-center overflow-hidden rounded-xl border border-s-4 px-2.5 pb-1.5 pt-1 backdrop-blur-sm transition-shadow active:cursor-grabbing',
                  isDragging
                    ? 'z-30 scale-[1.015] border-[var(--accent)] shadow-[var(--shadow-glow)] ring-1 ring-[var(--accent)]/40'
                    : block.hasOverlap
                      ? 'z-10 border-[var(--warning)] shadow-[var(--shadow-sm)]'
                      : 'z-10 border-[var(--border-strong)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)]',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <GripVertical
                      className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]/60 group-hover:text-[var(--muted)]"
                      aria-hidden="true"
                    />
                    <button
                      type="button"
                      aria-label={block.task.title}
                      onClick={() => onToggleComplete(block)}
                      style={{
                        backgroundColor: done ? accent : `${accent}24`,
                        borderColor: accent,
                        color: done ? '#ffffff' : accent,
                      }}
                      className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border-[1.5px] transition-transform hover:scale-105"
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : <Clock className="h-3 w-3" />}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p
                          className={cn(
                            'truncate text-xs font-semibold text-[var(--text)]',
                            done && 'text-[var(--muted)] line-through',
                          )}
                        >
                          {block.task.title}
                        </p>
                        <span
                          style={{ backgroundColor: `${accent}24`, color: accent }}
                          className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
                        >
                          {formatDurationLabel(liveDuration)}
                        </span>
                        {block.hasOverlap && !isDragging && (
                          <Badge variant="warning" className="px-1.5 py-0 text-[10px]">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            {t('timeline.overlapBadge')}
                          </Badge>
                        )}
                      </div>
                      {(!compact || isDragging) && (
                        <p className="text-[10px] font-medium text-[var(--muted)] tabular-nums">
                          {startLabel} – {endLabel}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quick actions fade in cleanly on hover */}
                  <div
                    className={cn(
                      'flex shrink-0 items-center gap-0.5 rounded-lg bg-[var(--surface)]/85 px-1 py-0.5 transition-opacity',
                      isDragging ? 'opacity-0' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100',
                    )}
                  >
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-[var(--muted)] hover:text-[var(--accent)]"
                      title={t('timeline.duplicateToday')}
                      aria-label={t('timeline.duplicateToday')}
                      onClick={() => onDuplicateToday(block)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-[var(--muted)] hover:text-[var(--accent)]"
                      title={t('timeline.duplicateTomorrow')}
                      aria-label={t('timeline.duplicateTomorrow')}
                      onClick={() => onCopyTomorrow(block)}
                    >
                      <CalendarArrowUp className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-[var(--muted)] hover:text-[var(--danger)]"
                      title={t('timeline.unschedule')}
                      aria-label={t('timeline.unschedule')}
                      onClick={() => onUnschedule(block.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Smooth bottom drag-to-resize handle */}
                <div
                  role="separator"
                  aria-label="Resize duration"
                  onPointerDown={(e) => startDrag(e, block, 'resize', startMinutes, endMinutes)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={(e) => handlePointerUp(e, block)}
                  onPointerCancel={(e) => handlePointerUp(e, block)}
                  className="absolute inset-x-0 bottom-0 flex h-2.5 cursor-ns-resize items-center justify-center"
                >
                  <span className="h-1 w-10 rounded-full bg-[var(--muted)]/0 transition-colors group-hover:bg-[var(--muted)]/45" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
