import type { TimeBlockResponse } from '../../types/generated/api.types';
import { layoutTimedBlocks, shiftDateKey } from './timeline-utils';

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
      color: null,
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

  it('places overlapping timed blocks side-by-side in separate columns', () => {
    const blocks = [
      makeBlock('a', '2026-12-26T09:00:00', '2026-12-26T10:30:00'),
      makeBlock('b', '2026-12-26T10:00:00', '2026-12-26T11:00:00'),
      makeBlock('c', '2026-12-26T13:00:00', '2026-12-26T14:00:00'),
    ];
    const laid = layoutTimedBlocks(blocks, 7, 23);
    expect(laid).toHaveLength(3);
    expect(laid[0].totalColumns).toBe(2);
    expect(laid[1].totalColumns).toBe(2);
    expect(laid[0].column).not.toBe(laid[1].column);
    expect(laid[2].totalColumns).toBe(1);
    expect(laid[2].column).toBe(0);
  });
});
