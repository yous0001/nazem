import type { TimeBlockResponse } from '../../types/generated/api.types';

export interface PositionedTimeBlock {
  block: TimeBlockResponse;
  startMinutes: number;
  endMinutes: number;
  column: number;
  totalColumns: number;
}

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

export function parseHourFromHHMM(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const [h] = value.split(':').map(Number);
  return Number.isFinite(h) && h >= 0 && h <= 23 ? h : fallback;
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
        column: 0,
        totalColumns: 1,
      };
    })
    .filter((item) => item.endMinutes > item.startMinutes)
    .sort((a, b) => a.startMinutes - b.startMinutes || a.endMinutes - b.endMinutes);

  // Assign overlapping clusters to side-by-side columns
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
