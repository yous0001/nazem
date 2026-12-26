import { NotFoundException } from '@nestjs/common';
import { createFocusOptions } from '../focus.options';
import type { FocusRepository, FocusSessionWithTask } from '../repositories/focus.repository';
import { FocusService } from '../services/focus.service';

describe('FocusService', () => {
  const now = new Date('2026-12-26T14:00:00.000Z');
  const sampleSession: FocusSessionWithTask = {
    id: 'fs-1',
    userId: 'u-1',
    taskId: 't-1',
    durationMinutes: 25,
    elapsedSeconds: 0,
    status: 'ACTIVE',
    startedAt: now,
    pausedAt: null,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
    task: { id: 't-1', title: 'Deep work', color: '#7c3aed', iconValue: 'code' },
  };

  it('starts a new focus session linked to an owned task', async () => {
    const repo = {
      findOwnedTask: jest.fn().mockResolvedValue({ id: 't-1' }),
      createExclusiveSession: jest.fn().mockResolvedValue(sampleSession),
    } as unknown as FocusRepository;

    const service = new FocusService(repo, createFocusOptions());
    const res = await service.start('u-1', { taskId: 't-1', durationMinutes: 25 });

    expect(res.id).toBe('fs-1');
    expect(res.durationMinutes).toBe(25);
    expect(repo.createExclusiveSession).toHaveBeenCalledWith({
      userId: 'u-1',
      taskId: 't-1',
      durationMinutes: 25,
    });
  });

  it('throws NotFoundException when linking a missing or foreign task', async () => {
    const repo = {
      findOwnedTask: jest.fn().mockResolvedValue(null),
      createExclusiveSession: jest.fn(),
    } as unknown as FocusRepository;

    const service = new FocusService(repo, createFocusOptions());
    await expect(service.start('u-1', { taskId: 'missing', durationMinutes: 25 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('completes a focus session with final elapsedSeconds', async () => {
    const repo = {
      findOwnedById: jest.fn().mockResolvedValue(sampleSession),
      updateSession: jest.fn().mockResolvedValue({
        ...sampleSession,
        status: 'COMPLETED',
        elapsedSeconds: 1500,
        completedAt: now,
      }),
    } as unknown as FocusRepository;

    const service = new FocusService(repo, createFocusOptions());
    const res = await service.complete('u-1', 'fs-1', 1500);

    expect(res.status).toBe('COMPLETED');
    expect(res.elapsedSeconds).toBe(1500);
  });
});
