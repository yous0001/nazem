import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { OrganizationService } from '../../organization/organization.service';
import type {
  ChecklistItemResponseDto,
  CreateChecklistItemDto,
  CreateTaskDto,
  QueryTasksDto,
  TaskResponseDto,
  UpdateChecklistItemDto,
  UpdateTaskDto,
} from '../dto/task.dto';
import type {
  CleanupOldTasksDto,
  CleanupOldTasksResponseDto,
  CreateTaskNoteDto,
  TaskNoteResponseDto,
  UpdateTaskNoteDto,
} from '../dto/task-note.dto';
import { toTaskResponse } from '../mappers/task.mapper';
import { TasksRepository } from '../repositories/tasks.repository';

@Injectable()
export class TasksService {
  constructor(
    private readonly repository: TasksRepository,
    private readonly organizationService: OrganizationService,
  ) {}

  public async listTasks(userId: string, query: QueryTasksDto): Promise<TaskResponseDto[]> {
    const tasks = await this.repository.listTasks(userId, query);
    return tasks.map(toTaskResponse);
  }

  public async getTask(userId: string, taskId: string): Promise<TaskResponseDto> {
    const task = await this.repository.findOwnedTask(userId, taskId);
    if (!task) {
      throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found.' });
    }
    return toTaskResponse(task);
  }

  public async createTask(userId: string, dto: CreateTaskDto): Promise<TaskResponseDto> {
    const spaceId = dto.spaceId ?? (await this.organizationService.ensureDefaultSpace(userId));
    const task = await this.repository.createTask(
      userId,
      {
        userId,
        spaceId,
        projectId: dto.projectId ?? null,
        categoryId: dto.categoryId ?? null,
        title: dto.title,
        description: dto.description ?? null,
        priority: dto.priority ?? 'MEDIUM',
        estimatedDurationMinutes: dto.estimatedDurationMinutes ?? null,
        deadlineKind: dto.deadlineKind ?? null,
        deadlineDate: dto.deadlineDate ? new Date(`${dto.deadlineDate}T00:00:00.000Z`) : null,
        dueAt: dto.dueAt ? new Date(dto.dueAt) : null,
        color: dto.color ?? null,
        iconType: dto.iconType ?? (dto.iconValue ? 'lucide' : null),
        iconValue: dto.iconValue ?? null,
        showInTasks: dto.showInTasks ?? true,
      },
      dto.tagIds ?? [],
    );
    return toTaskResponse(task);
  }

  public async updateTask(
    userId: string,
    taskId: string,
    dto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    const derivedProgress =
      dto.progressPercent !== undefined
        ? Math.max(0, Math.min(100, Math.round(dto.progressPercent)))
        : dto.status === 'COMPLETED'
          ? 100
          : dto.status === 'PENDING'
            ? 0
            : undefined;
    const effectiveStatus =
      dto.status !== undefined
        ? dto.status
        : dto.progressPercent !== undefined
          ? dto.progressPercent >= 1
            ? 'COMPLETED'
            : 'PENDING'
          : undefined;
    const completedAt = this.repository.resolveCompletedAt(effectiveStatus);
    const outcome = await this.repository.updateTaskWithVersion(
      userId,
      taskId,
      dto.version,
      {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(effectiveStatus !== undefined ? { status: effectiveStatus } : {}),
        ...(derivedProgress !== undefined ? { progressPercent: derivedProgress } : {}),
        ...(completedAt !== undefined ? { completedAt } : {}),
        ...(dto.priority !== undefined ? { priority: dto.priority } : {}),
        ...(dto.projectId !== undefined ? { projectId: dto.projectId } : {}),
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        ...(dto.estimatedDurationMinutes !== undefined
          ? { estimatedDurationMinutes: dto.estimatedDurationMinutes }
          : {}),
        ...(dto.deadlineKind !== undefined ? { deadlineKind: dto.deadlineKind } : {}),
        ...(dto.deadlineDate !== undefined
          ? { deadlineDate: dto.deadlineDate ? new Date(`${dto.deadlineDate}T00:00:00.000Z`) : null }
          : {}),
        ...(dto.dueAt !== undefined ? { dueAt: dto.dueAt ? new Date(dto.dueAt) : null } : {}),
        ...(dto.color !== undefined ? { color: dto.color } : {}),
        ...(dto.iconType !== undefined ? { iconType: dto.iconType } : {}),
        ...(dto.iconValue !== undefined ? { iconValue: dto.iconValue } : {}),
        ...(dto.showInTasks !== undefined ? { showInTasks: dto.showInTasks } : {}),
      },
      dto.tagIds,
    );

    if (outcome === 'not_found') {
      throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found.' });
    }
    if (outcome === 'conflict') {
      throw new ConflictException({
        code: 'TASK_VERSION_CONFLICT',
        message: 'Task was modified by another request. Please refresh and retry.',
      });
    }

    return this.getTask(userId, taskId);
  }

  public async deleteTask(userId: string, taskId: string): Promise<{ status: string }> {
    const deleted = await this.repository.deleteTask(userId, taskId);
    if (!deleted) {
      throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found.' });
    }
    return { status: 'ok' };
  }

  public async addChecklistItem(
    userId: string,
    taskId: string,
    dto: CreateChecklistItemDto,
  ): Promise<ChecklistItemResponseDto> {
    const task = await this.repository.findOwnedTask(userId, taskId);
    if (!task) {
      throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found.' });
    }
    const item = await this.repository.addChecklistItem(userId, taskId, dto);
    return {
      id: item.id,
      title: item.title,
      isCompleted: item.isCompleted,
      position: item.position,
      completedAt: item.completedAt ? item.completedAt.toISOString() : null,
    };
  }

  public async updateChecklistItem(
    userId: string,
    taskId: string,
    itemId: string,
    dto: UpdateChecklistItemDto,
  ): Promise<ChecklistItemResponseDto> {
    const item = await this.repository.updateChecklistItem(userId, taskId, itemId, dto);
    if (!item) {
      throw new NotFoundException({
        code: 'CHECKLIST_ITEM_NOT_FOUND',
        message: 'Checklist item not found.',
      });
    }
    return {
      id: item.id,
      title: item.title,
      isCompleted: item.isCompleted,
      position: item.position,
      completedAt: item.completedAt ? item.completedAt.toISOString() : null,
    };
  }

  public async deleteChecklistItem(
    userId: string,
    taskId: string,
    itemId: string,
  ): Promise<{ status: string }> {
    const deleted = await this.repository.deleteChecklistItem(userId, taskId, itemId);
    if (!deleted) {
      throw new NotFoundException({
        code: 'CHECKLIST_ITEM_NOT_FOUND',
        message: 'Checklist item not found.',
      });
    }
    return { status: 'ok' };
  }

  public async listNotes(userId: string, taskId: string): Promise<TaskNoteResponseDto[]> {
    const task = await this.repository.findOwnedTask(userId, taskId);
    if (!task) {
      throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found.' });
    }
    const notes = await this.repository.listNotes(userId, taskId);
    return notes.map((n) => ({
      id: n.id,
      taskId: n.taskId,
      content: n.content,
      isResolved: n.isResolved,
      resolvedAt: n.resolvedAt ? n.resolvedAt.toISOString() : null,
      createdAt: n.createdAt.toISOString(),
      updatedAt: n.updatedAt.toISOString(),
    }));
  }

  public async addNote(
    userId: string,
    taskId: string,
    dto: CreateTaskNoteDto,
  ): Promise<TaskNoteResponseDto> {
    const task = await this.repository.findOwnedTask(userId, taskId);
    if (!task) {
      throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found.' });
    }
    const note = await this.repository.addNote(userId, taskId, dto);
    return {
      id: note.id,
      taskId: note.taskId,
      content: note.content,
      isResolved: note.isResolved,
      resolvedAt: note.resolvedAt ? note.resolvedAt.toISOString() : null,
      createdAt: note.createdAt.toISOString(),
      updatedAt: note.updatedAt.toISOString(),
    };
  }

  public async updateNote(
    userId: string,
    taskId: string,
    noteId: string,
    dto: UpdateTaskNoteDto,
  ): Promise<TaskNoteResponseDto> {
    const note = await this.repository.updateNote(userId, taskId, noteId, dto);
    if (!note) {
      throw new NotFoundException({ code: 'NOTE_NOT_FOUND', message: 'Task note not found.' });
    }
    return {
      id: note.id,
      taskId: note.taskId,
      content: note.content,
      isResolved: note.isResolved,
      resolvedAt: note.resolvedAt ? note.resolvedAt.toISOString() : null,
      createdAt: note.createdAt.toISOString(),
      updatedAt: note.updatedAt.toISOString(),
    };
  }

  public async deleteNote(
    userId: string,
    taskId: string,
    noteId: string,
  ): Promise<{ status: string }> {
    const deleted = await this.repository.deleteNote(userId, taskId, noteId);
    if (!deleted) {
      throw new NotFoundException({ code: 'NOTE_NOT_FOUND', message: 'Task note not found.' });
    }
    return { status: 'ok' };
  }

  public async cleanupOldTasks(
    userId: string,
    dto: CleanupOldTasksDto,
  ): Promise<CleanupOldTasksResponseDto> {
    const cutoff = new Date(Date.now() - dto.olderThanDays * 86_400_000);
    const onlyCompleted = dto.onlyCompleted ?? true;
    const dryRun = dto.dryRun ?? false;
    const deletedCount = await this.repository.cleanupOldTasks(
      userId,
      cutoff,
      onlyCompleted,
      dryRun,
    );
    return {
      deletedCount,
      cutoffDate: cutoff.toISOString(),
      dryRun,
    };
  }
}
