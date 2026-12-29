import type { TimeBlockResponse } from '../../types/generated/api.types';

export const STRUCTURED_COLORS = [
  '#0284c7', // Ocean
  '#06b6d4', // Cyan
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#ec4899', // Rose
  '#f97316', // Tangerine
  '#f59e0b', // Amber
  '#10b981', // Emerald
] as const;

export interface WeekDayItem {
  dateKey: string;
  dayNumber: number;
  weekdayShort: string;
}

export interface TimelineEntryGap {
  kind: 'gap';
  id: string;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  startHHMM: string;
}

export interface TimelineEntryBlock {
  kind: 'block';
  block: TimeBlockResponse;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
}

export type TimelineSpineItem = TimelineEntryGap | TimelineEntryBlock;

export function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  date.setDate(date.getDate() + deltaDays);
  return formatLocalDateKey(date);
}

export function getWeekStrip(dateKey: string, firstDayOfWeek: number, locale: string): WeekDayItem[] {
  const [y, m, d] = dateKey.split('-').map(Number);
  const current = new Date(y, (m || 1) - 1, d || 1);
  const diff = (current.getDay() - firstDayOfWeek + 7) % 7;
  const start = new Date(current);
  start.setDate(current.getDate() - diff);

  const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(start);
    dt.setDate(start.getDate() + i);
    return {
      dateKey: formatLocalDateKey(dt),
      dayNumber: dt.getDate(),
      weekdayShort: fmt.format(dt),
    };
  });
}

export function parseHourFromHHMM(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const [h] = value.split(':').map(Number);
  return Number.isFinite(h) && h >= 0 && h <= 23 ? h : fallback;
}

export function minutesToHHMM(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatDurationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function getDayBoundsIso(dateKey: string): { startAt: string; endAt: string } {
  const [y, m, d] = dateKey.split('-').map(Number);
  const start = new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
  const end = new Date(y, (m || 1) - 1, d || 1, 23, 59, 59, 999);
  return { startAt: start.toISOString(), endAt: end.toISOString() };
}

export function buildIsoForLocalDateTime(dateKey: string, hhmm: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const [h, min] = hhmm.split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, h || 0, min || 0, 0, 0).toISOString();
}

export function formatTimeLabel(date: Date, use24h: boolean, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: !use24h,
  }).format(date);
}

/**
 * Builds Structured-style vertical timeline spine items including
 * free-time gaps (>= 30m) between scheduled blocks.
 */
export interface PositionedTimeBlock {
  block: TimeBlockResponse;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  column: number;
  totalColumns: number;
}

export function layoutTimedBlocks(
  blocks: TimeBlockResponse[],
  dayStartHour: number,
  dayEndHour: number,
): PositionedTimeBlock[] {
  const minBound = dayStartHour * 60;
  const maxBound = dayEndHour * 60;

  const items = blocks
    .filter((b) => b.kind === 'TIMED' && b.startAt && b.endAt)
    .map((block) => {
      const start = new Date(block.startAt as string);
      const end = new Date(block.endAt as string);
      const rawStart = start.getHours() * 60 + start.getMinutes();
      const rawEnd = Math.max(rawStart + 15, end.getHours() * 60 + end.getMinutes());
      return {
        block,
        startMinutes: Math.max(minBound, rawStart),
        endMinutes: Math.min(maxBound, rawEnd),
        durationMinutes: Math.max(15, rawEnd - rawStart),
        column: 0,
        totalColumns: 1,
      };
    })
    .filter((item) => item.endMinutes > item.startMinutes)
    .sort((a, b) => a.startMinutes - b.startMinutes || a.endMinutes - b.endMinutes);

  let cluster: PositionedTimeBlock[] = [];
  let clusterEnd = -1;

  const flushCluster = (): void => {
    if (cluster.length === 0) return;
    const colEnds: number[] = [];
    for (const item of cluster) {
      let colIndex = colEnds.findIndex((endTime) => endTime <= item.startMinutes);
      if (colIndex === -1) {
        colIndex = colEnds.length;
        colEnds.push(item.endMinutes);
      } else {
        colEnds[colIndex] = item.endMinutes;
      }
      item.column = colIndex;
    }
    const cols = Math.max(1, colEnds.length);
    for (const item of cluster) {
      item.totalColumns = cols;
    }
    cluster = [];
  };

  for (const item of items) {
    if (cluster.length > 0 && item.startMinutes >= clusterEnd) {
      flushCluster();
      clusterEnd = -1;
    }
    cluster.push(item);
    clusterEnd = Math.max(clusterEnd, item.endMinutes);
  }
  flushCluster();

  return items;
}

export function buildTimelineSpine(blocks: TimeBlockResponse[]): TimelineSpineItem[] {
  const timed = blocks
    .filter((b) => b.kind === 'TIMED' && b.startAt && b.endAt)
    .map((block) => {
      const start = new Date(block.startAt as string);
      const end = new Date(block.endAt as string);
      const startMinutes = start.getHours() * 60 + start.getMinutes();
      const endMinutes = Math.max(startMinutes + 15, end.getHours() * 60 + end.getMinutes());
      return {
        kind: 'block' as const,
        block,
        startMinutes,
        endMinutes,
        durationMinutes: endMinutes - startMinutes,
      };
    })
    .sort((a, b) => a.startMinutes - b.startMinutes || a.endMinutes - b.endMinutes);

  const items: TimelineSpineItem[] = [];
  let cursorEnd = -1;

  for (const item of timed) {
    if (cursorEnd !== -1 && item.startMinutes - cursorEnd >= 30) {
      items.push({
        kind: 'gap',
        id: `gap-${cursorEnd}-${item.startMinutes}`,
        startMinutes: cursorEnd,
        endMinutes: item.startMinutes,
        durationMinutes: item.startMinutes - cursorEnd,
        startHHMM: minutesToHHMM(cursorEnd),
      });
    }
    items.push(item);
    cursorEnd = Math.max(cursorEnd, item.endMinutes);
  }

  return items;
}
