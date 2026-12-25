import { AlertTriangle, CalendarArrowUp, Check, Clock, Copy, Plus, Trash2 } from 'lucide-react';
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
  onResizeEnd: (block: TimeBlockResponse, deltaMinutes: number) => void;
  onDuplicateToday: (block: TimeBlockResponse) => void;
  onCopyTomorrow: (block: TimeBlockResponse) => void;
  onUnschedule: (blockId: string) => void;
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
  onResizeEnd,
  onDuplicateToday,
  onCopyTomorrow,
  onUnschedule,
}: DayTimelineCanvasProps) {
  const { t } = useTranslation();
  const [y, m, d] = dateKey.split('-').map(Number);
  const hours = Array.from({ length: Math.max(1, dayEndHour - dayStartHour) }, (_, i) => dayStartHour + i);
  const positioned = layoutTimedBlocks(blocks, dayStartHour, dayEndHour);

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine = isToday && nowMinutes >= dayStartHour * 60 && nowMinutes <= dayEndHour * 60;

  return (
    <Card className="overflow-hidden border-[var(--border)] bg-[var(--surface)]/90 shadow-[var(--shadow-sm)]">
      <div className="relative" style={{ height: hours.length * HOUR_HEIGHT }}>
        {/* Full clickable hour grid — visible even when the day is empty */}
        {hours.map((hour, idx) => {
          const hhmm = minutesToHHMM(hour * 60);
          const label = formatTimeLabel(new Date(y, (m || 1) - 1, d || 1, hour, 0), use24h, locale);
          const isTargetHour = selectedStart.startsWith(`${String(hour).padStart(2, '0')}:`);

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
                  ? 'bg-[var(--accent-soft)]/55'
                  : 'hover:bg-[var(--surface-subtle)]/65',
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
                {/* Half-hour dashed guide */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[var(--border)]"
                />
                {/* Hover / selected quick-insert pill */}
                <span
                  className={cn(
                    'ms-3 mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium transition-opacity',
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
            style={{ top: ((nowMinutes - dayStartHour * 60) / 60) * HOUR_HEIGHT }}
          >
            <span className="ms-[59px] h-2.5 w-2.5 rounded-full bg-[var(--danger)] shadow-[0_0_8px_var(--danger)]" />
            <span className="h-0.5 flex-1 bg-[var(--danger)]/85" />
          </div>
        )}

        {/* Positioned Time Block Cards */}
        <div className="pointer-events-none absolute inset-y-0 start-16 end-2">
          {positioned.map(({ block, startMinutes, endMinutes, durationMinutes, column, totalColumns }) => {
            const top = ((startMinutes - dayStartHour * 60) / 60) * HOUR_HEIGHT + 2;
            const height = Math.max(34, ((endMinutes - startMinutes) / 60) * HOUR_HEIGHT - 4);
            const widthPct = 100 / totalColumns;
            const done = block.task.status === 'COMPLETED';
            const accent = block.task.color || '#6366f1';
            const compact = height < 52;
            const startLabel = block.startAt
              ? formatTimeLabel(new Date(block.startAt), use24h, locale)
              : '';
            const endLabel = block.endAt
              ? formatTimeLabel(new Date(block.endAt), use24h, locale)
              : '';

            return (
              <div
                key={block.id}
                style={{
                  top,
                  height,
                  width: `calc(${widthPct}% - 6px)`,
                  insetInlineStart: `calc(${column * widthPct}% + 3px)`,
                  backgroundColor: 'var(--surface)',
                  borderInlineStartColor: accent,
                }}
                className={cn(
                  'pointer-events-auto absolute z-10 flex items-center justify-between gap-2 overflow-hidden rounded-xl border border-s-4 px-2.5 shadow-[var(--shadow-sm)] transition-shadow hover:shadow-[var(--shadow-md)]',
                  block.hasOverlap ? 'border-[var(--warning)]' : 'border-[var(--border-strong)]',
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    aria-label={block.task.title}
                    onClick={() => onToggleComplete(block)}
                    style={{
                      backgroundColor: done ? accent : `${accent}22`,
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
                        style={{ backgroundColor: `${accent}1f`, color: accent }}
                        className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums"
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
                    {!compact && (
                      <p className="text-[10px] text-[var(--muted)] tabular-nums">
                        {startLabel} – {endLabel}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  {block.startAt && block.endAt && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-1.5 text-[10px]"
                        onClick={() => onResizeEnd(block, -15)}
                      >
                        {t('timeline.shrink15')}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-1.5 text-[10px]"
                        onClick={() => onResizeEnd(block, 15)}
                      >
                        {t('timeline.extend15')}
                      </Button>
                    </>
                  )}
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
            );
          })}
        </div>
      </div>
    </Card>
  );
}
