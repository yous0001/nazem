import { Injectable } from '@nestjs/common';
import type { Prisma, TaskChecklistItem, TaskNote, TaskStatus } from '@prisma/client';
import { PrismaService } from '../../../core/database/prisma.service';
import type {
  CreateChecklistItemDto,
  QueryTasksDto,
  UpdateChecklistItemDto,
} from '../dto/task.dto';
import type { CreateTaskNoteDto, UpdateTaskNoteDto } from '../dto/task-note.dto';
import { TASK_INCLUDE, type TaskWithRelations } from '../mappers/task.mapper';

@Injectable()
export class TasksRepository {
  constructor(private readonly prisma: PrismaService) {}

  public listTasks(userId: string, query: QueryTasksDto): Promise<TaskWithRelations[]> {
    const where: Prisma.TaskWhereInput = {
      userId,
      ...(query.includeArchived ? {} : { archivedAt: null }),
      ...(query.includeTimelineOnly ? {} : { showInTasks: true }),
      ...(query.status ? { status: query.status } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
      ...(query.spaceId ? { spaceId: query.spaceId } : {}),
      ...(query.projectId ? { projectId: query.projectId } : {}),
      ...(query.uncategorized
        ? { categoryId: null }
        : query.categoryId
          ? { categoryId: query.categoryId }
          : {}),
      ...(query.tagId ? { taskTags: { some: { userId, tagId: query.tagId } } } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: 'insensitive' } },
              { description: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.prisma.task.findMany({
      where,
      include: TASK_INCLUDE,
      orderBy: [{ createdAt: 'desc' }],
    });
  }

  public findOwnedTask(userId: string, taskId: string): Promise<TaskWithRelations | null> {
    return this.prisma.task.findFirst({
      where: { id: taskId, userId },
      include: TASK_INCLUDE,
    });
  }

  public async createTask(
    userId: string,
    data: Prisma.TaskUncheckedCreateInput,
    tagIds: string[],
  ): Promise<TaskWithRelations> {
    return this.prisma.$transaction(async (tx) => {
      const created = await tx.task.create({ data });
      if (tagIds.length > 0) {
        await tx.taskTag.createMany({
          data: tagIds.map((tagId) => ({ userId, taskId: created.id, tagId })),
          skipDuplicates: true,
        });
      }
      return tx.task.findFirstOrThrow({
        where: { id: created.id, userId },
        include: TASK_INCLUDE,
      });
    });
  }

  public async updateTaskWithVersion(
    userId: string,
    taskId: string,
    expectedVersion: number,
    data: Prisma.TaskUncheckedUpdateManyInput,
    tagIds?: string[],
  ): Promise<'updated' | 'conflict' | 'not_found'> {
    return this.prisma.$transaction(async (tx) => {
      const result = await tx.task.updateMany({
        where: { id: taskId, userId, version: expectedVersion },
        data: { ...data, version: { increment: 1 } },
      });

      if (result.count !== 1) {
        const exists = await tx.task.findFirst({
          where: { id: taskId, userId },
          select: { id: true },
        });
        return exists ? 'conflict' : 'not_found';
      }

      if (tagIds !== undefined) {
        await tx.taskTag.deleteMany({ where: { userId, taskId } });
        if (tagIds.length > 0) {
          await tx.taskTag.createMany({
            data: tagIds.map((tagId) => ({ userId, taskId, tagId })),
            skipDuplicates: true,
          });
        }
      }

      return 'updated';
    });
  }

  public async deleteTask(userId: string, taskId: string): Promise<boolean> {
    const res = await this.prisma.task.deleteMany({ where: { id: taskId, userId } });
    return res.count === 1;
  }

  public addChecklistItem(
    userId: string,
    taskId: string,
    dto: CreateChecklistItemDto,
  ): Promise<TaskChecklistItem> {
    return this.prisma.taskChecklistItem.create({
      data: {
        userId,
        taskId,
        title: dto.title,
        position: dto.position ?? 0,
      },
    });
  }

  public async updateChecklistItem(
    userId: string,
    taskId: string,
    itemId: string,
    dto: UpdateChecklistItemDto,
  ): Promise<TaskChecklistItem | null> {
    const existing = await this.prisma.taskChecklistItem.findFirst({
      where: { id: itemId, taskId, userId },
    });
    if (!existing) {
      return null;
    }

    return this.prisma.taskChecklistItem.update({
      where: { id: itemId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.position !== undefined ? { position: dto.position } : {}),
        ...(dto.isCompleted !== undefined
          ? {
              isCompleted: dto.isCompleted,
              completedAt: dto.isCompleted ? new Date() : null,
            }
          : {}),
      },
    });
  }

  public async deleteChecklistItem(
    userId: string,
    taskId: string,
    itemId: string,
  ): Promise<boolean> {
    const res = await this.prisma.taskChecklistItem.deleteMany({
      where: { id: itemId, taskId, userId },
    });
    return res.count === 1;
  }

  public resolveCompletedAt(status: TaskStatus | undefined): Date | null | undefined {
    if (status === undefined) {
      return undefined;
    }
    return status === 'COMPLETED' ? new Date() : null;
  }

  public listNotes(userId: string, taskId: string): Promise<TaskNote[]> {
    return this.prisma.taskNote.findMany({
      where: { userId, taskId },
      orderBy: [{ isResolved: 'asc' }, { createdAt: 'desc' }],
    });
  }

  public addNote(userId: string, taskId: string, dto: CreateTaskNoteDto): Promise<TaskNote> {
    return this.prisma.taskNote.create({
      data: { userId, taskId, content: dto.content },
    });
  }

  public async updateNote(
    userId: string,
    taskId: string,
    noteId: string,
    dto: UpdateTaskNoteDto,
  ): Promise<TaskNote | null> {
    const existing = await this.prisma.taskNote.findFirst({
      where: { id: noteId, taskId, userId },
    });
    if (!existing) {
      return null;
    }
    return this.prisma.taskNote.update({
      where: { id: noteId },
      data: {
        ...(dto.content !== undefined ? { content: dto.content } : {}),
        ...(dto.isResolved !== undefined
          ? {
              isResolved: dto.isResolved,
              resolvedAt: dto.isResolved ? new Date() : null,
            }
          : {}),
      },
    });
  }

  public async deleteNote(userId: string, taskId: string, noteId: string): Promise<boolean> {
    const res = await this.prisma.taskNote.deleteMany({
      where: { id: noteId, taskId, userId },
    });
    return res.count === 1;
  }

  public async cleanupOldTasks(
    userId: string,
    cutoff: Date,
    onlyCompleted: boolean,
    dryRun: boolean,
  ): Promise<number> {
    const where: Prisma.TaskWhereInput = {
      userId,
      createdAt: { lt: cutoff },
      ...(onlyCompleted ? { status: 'COMPLETED' } : {}),
    };
    if (dryRun) {
      return this.prisma.task.count({ where });
    }
    const res = await this.prisma.task.deleteMany({ where });
    return res.count;
  }
}
