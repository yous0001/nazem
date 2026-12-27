import { ConflictException, NotFoundException } from '@nestjs/common';
import { OrganizationService } from '../../organization/organization.service';
import { TasksRepository } from '../repositories/tasks.repository';
import { TasksService } from '../services/tasks.service';

describe('TasksService', () => {
  const createService = (): {
    service: TasksService;
    repository: jest.Mocked<TasksRepository>;
    organization: jest.Mocked<OrganizationService>;
  } => {
    const repository = {
      listTasks: jest.fn(),
      findOwnedTask: jest.fn(),
      createTask: jest.fn(),
      updateTaskWithVersion: jest.fn(),
      deleteTask: jest.fn(),
      addChecklistItem: jest.fn(),
      updateChecklistItem: jest.fn(),
      deleteChecklistItem: jest.fn(),
      resolveCompletedAt: jest.fn(),
      listNotes: jest.fn(),
      addNote: jest.fn(),
      updateNote: jest.fn(),
      deleteNote: jest.fn(),
      cleanupOldTasks: jest.fn(),
    } as unknown as jest.Mocked<TasksRepository>;

    const organization = {
      ensureDefaultSpace: jest.fn().mockResolvedValue('space-default'),
    } as unknown as jest.Mocked<OrganizationService>;

    return {
      service: new TasksService(repository, organization),
      repository,
      organization,
    };
  };

  it('throws ConflictException (409) when task version is stale', async () => {
    const { service, repository } = createService();
    repository.updateTaskWithVersion.mockResolvedValue('conflict');

    await expect(
      service.updateTask('user-1', 'task-1', { version: 1, title: 'Updated' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws NotFoundException when updating another user or missing task', async () => {
    const { service, repository } = createService();
    repository.updateTaskWithVersion.mockResolvedValue('not_found');

    await expect(
      service.updateTask('user-1', 'missing-id', { version: 1, title: 'Updated' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('uses default space when creating a task without spaceId', async () => {
    const { service, repository, organization } = createService();
    const now = new Date('2026-12-25T10:00:00.000Z');
    repository.createTask.mockResolvedValue({
      id: 'task-1',
      userId: 'user-1',
      spaceId: 'space-default',
      projectId: null,
      categoryId: null,
      title: 'Test Task',
      description: null,
      status: 'PENDING',
      priority: 'MEDIUM',
      estimatedDurationMinutes: null,
      deadlineKind: null,
      deadlineDate: null,
      dueAt: null,
      color: null,
      iconType: null,
      iconValue: null,
      showInTasks: true,
      progressPercent: 0,
      completedAt: null,
      archivedAt: null,
      version: 1,
      createdAt: now,
      updatedAt: now,
      taskTags: [],
      checklistItems: [],
      notes: [],
      timeBlocks: [],
    });

    const result = await service.createTask('user-1', { title: 'Test Task' });
    expect(organization.ensureDefaultSpace).toHaveBeenCalledWith('user-1');
    expect(result.spaceId).toBe('space-default');
    expect(result.version).toBe(1);
    expect(result.notesCount).toBe(0);
    expect(result.openNotesCount).toBe(0);
  });

  it('toggles note resolved state and returns mapped note', async () => {
    const { service, repository } = createService();
    const now = new Date('2026-12-27T10:00:00.000Z');
    repository.updateNote.mockResolvedValue({
      id: 'note-1',
      userId: 'user-1',
      taskId: 'task-1',
      content: 'Check **PR**',
      isResolved: true,
      resolvedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    const result = await service.updateNote('user-1', 'task-1', 'note-1', { isResolved: true });
    expect(result.isResolved).toBe(true);
    expect(result.resolvedAt).toBe(now.toISOString());
  });

  it('previews and deletes old tasks scoped to userId', async () => {
    const { service, repository } = createService();
    repository.cleanupOldTasks.mockResolvedValue(12);

    const res = await service.cleanupOldTasks('user-1', {
      olderThanDays: 90,
      onlyCompleted: true,
      dryRun: true,
    });
    expect(res.deletedCount).toBe(12);
    expect(res.dryRun).toBe(true);
    expect(repository.cleanupOldTasks).toHaveBeenCalledWith(
      'user-1',
      expect.any(Date),
      true,
      true,
    );
  });
});
