import type { TimeBlockResponse } from '../../types/generated/api.types';
import { buildTimelineSpine, formatDurationLabel, getWeekStrip, shiftDateKey } from './timeline-utils';

function makeBlock(id: string, startLocal: string, endLocal: string): TimeBlockResponse {
  return {
    id,
    taskId: `t-${id}`,
    kind: 'TIMED',
    startAt: new Date(startLocal).toISOString(),
    endAt: new Date(endLocal).toISOString(),
    localDate: null,
    timezone: 'UTC',
    version: 1,
    hasOverlap: false,
    task: {
      id: `t-${id}`,
      title: `Task ${id}`,
      status: 'PENDING',
      priority: 'MEDIUM',
      categoryId: null,
      color: '#6366f1',
      iconType: null,
      iconValue: null,
      version: 1,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

describe('timeline-utils', () => {
  it('shifts date keys cleanly across month boundaries', () => {
    expect(shiftDateKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDateKey('2026-12-01', -1)).toBe('2026-11-30');
  });

  it('builds a 7-day week strip containing the selected date', () => {
    const strip = getWeekStrip('2026-12-26', 1, 'en-US');
    expect(strip).toHaveLength(7);
    expect(strip.some((d) => d.dateKey === '2026-12-26')).toBe(true);
  });

  it('inserts free-time gap items between blocks >= 30m apart', () => {
    const spine = buildTimelineSpine([
      makeBlock('a', '2026-12-26T09:00:00', '2026-12-26T10:00:00'),
      makeBlock('b', '2026-12-26T11:30:00', '2026-12-26T12:00:00'),
    ]);
    expect(spine).toHaveLength(3);
    expect(spine[1].kind).toBe('gap');
    if (spine[1].kind === 'gap') {
      expect(spine[1].durationMinutes).toBe(90);
      expect(spine[1].startHHMM).toBe('10:00');
    }
    expect(formatDurationLabel(90)).toBe('1h 30m');
  });
});
