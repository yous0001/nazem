import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { SchedulingRepository } from '../repositories/scheduling.repository';
import { SchedulingService } from '../services/scheduling.service';

describe('SchedulingService', () => {
  const createService = (): {
    service: SchedulingService;
    repository: jest.Mocked<SchedulingRepository>;
  } => {
    const repository = {
      findOwnedTask: jest.fn(),
      findOwnedBlock: jest.fn(),
      listBlocks: jest.fn(),
      createBlock: jest.fn(),
      duplicateBlockWithOptionalTask: jest.fn(),
      duplicateEntriesBatch: jest.fn(),
      updateBlockWithVersion: jest.fn(),
      deleteBlock: jest.fn(),
    } as unknown as jest.Mocked<SchedulingRepository>;

    return { service: new SchedulingService(repository), repository };
  };

  it('flags overlapping timed blocks without rejecting them', async () => {
    const { service, repository } = createService();
    const base = {
      userId: 'u1',
      taskId: 't1',
      kind: 'TIMED' as const,
      localDate: null,
      timezone: 'UTC',
      notifiedAt: null,
      version: 1,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      updatedAt: new Date('2026-12-26T00:00:00.000Z'),
      task: {
        id: 't1',
        title: 'Task',
        status: 'PENDING' as const,
        priority: 'MEDIUM' as const,
        categoryId: null,
        color: null,
        iconType: null,
        iconValue: null,
        progressPercent: 0,
        version: 1,
      },
    };
    repository.listBlocks.mockResolvedValue([
      { ...base, id: 'b1', startAt: new Date('2026-12-26T09:00:00Z'), endAt: new Date('2026-12-26T10:30:00Z') },
      { ...base, id: 'b2', startAt: new Date('2026-12-26T10:00:00Z'), endAt: new Date('2026-12-26T11:00:00Z') },
      { ...base, id: 'b3', startAt: new Date('2026-12-26T12:00:00Z'), endAt: new Date('2026-12-26T13:00:00Z') },
    ]);

    const result = await service.listBlocks('u1', {});
    expect(result.find((b) => b.id === 'b1')?.hasOverlap).toBe(true);
    expect(result.find((b) => b.id === 'b2')?.hasOverlap).toBe(true);
    expect(result.find((b) => b.id === 'b3')?.hasOverlap).toBe(false);
  });

  it('rejects TIMED block when endAt is not after startAt', async () => {
    const { service, repository } = createService();
    repository.findOwnedTask.mockResolvedValue({ id: 't1' });

    await expect(
      service.createBlock('u1', {
        taskId: 't1',
        kind: 'TIMED',
        startAt: '2026-12-26T10:00:00Z',
        endAt: '2026-12-26T09:00:00Z',
        timezone: 'UTC',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('throws ConflictException (409) when block version is stale', async () => {
    const { service, repository } = createService();
    repository.findOwnedBlock.mockResolvedValue({
      id: 'b1',
      userId: 'u1',
      taskId: 't1',
      kind: 'ALL_DAY',
      startAt: null,
      endAt: null,
      localDate: new Date('2026-12-26T00:00:00Z'),
      timezone: 'UTC',
      notifiedAt: null,
      version: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
      task: {
        id: 't1',
        title: 'Task',
        status: 'PENDING',
        priority: 'LOW',
        categoryId: null,
        color: null,
        iconType: null,
        iconValue: null,
        progressPercent: 0,
        version: 1,
      },
    });
    repository.updateBlockWithVersion.mockResolvedValue('conflict');

    await expect(
      service.updateBlock('u1', 'b1', { version: 1, localDate: '2026-12-27' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws NotFoundException when scheduling another user or missing task', async () => {
    const { service, repository } = createService();
    repository.findOwnedTask.mockResolvedValue(null);

    await expect(
      service.createBlock('u1', {
        taskId: 'missing',
        kind: 'ALL_DAY',
        localDate: '2026-12-26',
        timezone: 'UTC',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('duplicates a TIMED block immediately after its endAt by default', async () => {
    const { service, repository } = createService();
    const start = new Date('2026-12-26T09:00:00.000Z');
    const end = new Date('2026-12-26T10:00:00.000Z');
    repository.findOwnedBlock.mockResolvedValue({
      id: 'b1',
      userId: 'u1',
      taskId: 't1',
      kind: 'TIMED',
      startAt: start,
      endAt: end,
      localDate: null,
      timezone: 'UTC',
      notifiedAt: null,
      version: 1,
      createdAt: start,
      updatedAt: start,
      task: {
        id: 't1',
        title: 'Deep work',
        status: 'PENDING',
        priority: 'HIGH',
        categoryId: null,
        color: '#6366f1',
        iconType: null,
        iconValue: null,
        progressPercent: 0,
        version: 1,
      },
    });
    repository.duplicateBlockWithOptionalTask.mockResolvedValue({
      id: 'b2',
      userId: 'u1',
      taskId: 't2',
      kind: 'TIMED',
      startAt: end,
      endAt: new Date('2026-12-26T11:00:00.000Z'),
      localDate: null,
      timezone: 'UTC',
      notifiedAt: null,
      version: 1,
      createdAt: end,
      updatedAt: end,
      task: {
        id: 't2',
        title: 'Deep work',
        status: 'PENDING',
        priority: 'HIGH',
        categoryId: null,
        color: '#6366f1',
        iconType: null,
        iconValue: null,
        progressPercent: 0,
        version: 1,
      },
    });

    const dup = await service.duplicateBlock('u1', 'b1', {});
    expect(dup.id).toBe('b2');
    expect(repository.duplicateBlockWithOptionalTask).toHaveBeenCalledWith(
      'u1',
      't1',
      true,
      expect.objectContaining({
        startAt: end,
        endAt: new Date('2026-12-26T11:00:00.000Z'),
      }),
    );
  });

  it('duplicates a day’s selected blocks to multiple target dates while skipping sourceDate', async () => {
    const { service, repository } = createService();
    const base = {
      userId: 'u1',
      localDate: null,
      timezone: 'UTC',
      notifiedAt: null,
      version: 1,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      updatedAt: new Date('2026-12-26T00:00:00.000Z'),
    };
    repository.listBlocks.mockResolvedValue([
      {
        ...base,
        id: 'b1',
        taskId: 't1',
        kind: 'TIMED',
        startAt: new Date('2026-12-26T09:00:00.000Z'),
        endAt: new Date('2026-12-26T10:00:00.000Z'),
        task: {
          id: 't1',
          title: 'Morning workout',
          status: 'PENDING',
          priority: 'HIGH',
          categoryId: null,
          color: '#10b981',
          iconType: 'lucide',
          iconValue: 'Dumbbell',
          progressPercent: 0,
          version: 1,
        },
      },
      {
        ...base,
        id: 'b2',
        taskId: 't2',
        kind: 'TIMED',
        startAt: new Date('2026-12-26T11:00:00.000Z'),
        endAt: new Date('2026-12-26T12:00:00.000Z'),
        task: {
          id: 't2',
          title: 'Standup',
          status: 'PENDING',
          priority: 'MEDIUM',
          categoryId: null,
          color: '#6366f1',
          iconType: null,
          iconValue: null,
          progressPercent: 0,
          version: 1,
        },
      },
    ]);
    repository.duplicateEntriesBatch.mockResolvedValue({
      createdCount: 2,
      skippedCount: 0,
      replacedCount: 0,
    });

    const res = await service.duplicateDay('u1', {
      sourceDate: '2026-12-26',
      sourceStartAt: '2026-12-26T00:00:00.000Z',
      sourceEndAt: '2026-12-26T23:59:59.999Z',
      targetDates: ['2026-12-26', '2026-12-28', '2026-12-30'],
      blockIds: ['b1'],
      cloneTask: true,
      skipExisting: true,
      timezone: 'UTC',
    });

    expect(res).toEqual({
      createdCount: 2,
      skippedCount: 0,
      replacedCount: 0,
      targetDatesCount: 2,
    });
    expect(repository.duplicateEntriesBatch).toHaveBeenCalledWith(
      'u1',
      [
        expect.objectContaining({
          sourceTaskId: 't1',
          title: 'Morning workout',
          startAt: new Date('2026-12-28T09:00:00.000Z'),
          endAt: new Date('2026-12-28T10:00:00.000Z'),
        }),
        expect.objectContaining({
          sourceTaskId: 't1',
          title: 'Morning workout',
          startAt: new Date('2026-12-30T09:00:00.000Z'),
          endAt: new Date('2026-12-30T10:00:00.000Z'),
        }),
      ],
      true,
      'skip',
    );
  });
});
