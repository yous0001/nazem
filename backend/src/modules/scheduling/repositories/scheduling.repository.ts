import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../../core/database/prisma.service';
import type { QueryTimeBlocksDto } from '../dto/time-block.dto';

export const TIME_BLOCK_INCLUDE = {
  task: {
    select: {
      id: true,
      title: true,
      status: true,
      priority: true,
      color: true,
      iconType: true,
      iconValue: true,
      version: true,
    },
  },
} as const satisfies Prisma.TimeBlockInclude;

export type TimeBlockWithTask = Prisma.TimeBlockGetPayload<{
  include: typeof TIME_BLOCK_INCLUDE;
}>;

@Injectable()
export class SchedulingRepository {
  constructor(private readonly prisma: PrismaService) {}

  public findOwnedTask(userId: string, taskId: string): Promise<{ id: string } | null> {
    return this.prisma.task.findFirst({
      where: { id: taskId, userId },
      select: { id: true },
    });
  }

  public findOwnedBlock(userId: string, blockId: string): Promise<TimeBlockWithTask | null> {
    return this.prisma.timeBlock.findFirst({
      where: { id: blockId, userId },
      include: TIME_BLOCK_INCLUDE,
    });
  }

  public listBlocks(userId: string, query: QueryTimeBlocksDto): Promise<TimeBlockWithTask[]> {
    const orConditions: Prisma.TimeBlockWhereInput[] = [];

    if (query.startAt && query.endAt) {
      orConditions.push({
        kind: 'TIMED',
        startAt: { lt: new Date(query.endAt) },
        endAt: { gt: new Date(query.startAt) },
      });
    }

    if (query.localDate) {
      orConditions.push({
        kind: 'ALL_DAY',
        localDate: new Date(`${query.localDate}T00:00:00.000Z`),
      });
    }

    return this.prisma.timeBlock.findMany({
      where: {
        userId,
        ...(orConditions.length > 0 ? { OR: orConditions } : {}),
      },
      include: TIME_BLOCK_INCLUDE,
      orderBy: [{ kind: 'asc' }, { startAt: 'asc' }, { createdAt: 'asc' }],
    });
  }

  public createBlock(data: Prisma.TimeBlockUncheckedCreateInput): Promise<TimeBlockWithTask> {
    return this.prisma.timeBlock.create({
      data,
      include: TIME_BLOCK_INCLUDE,
    });
  }

  public async duplicateBlockWithOptionalTask(
    userId: string,
    sourceTaskId: string,
    cloneTask: boolean,
    blockData: Omit<Prisma.TimeBlockUncheckedCreateInput, 'userId' | 'taskId'>,
  ): Promise<TimeBlockWithTask> {
    return this.prisma.$transaction(async (tx) => {
      let targetTaskId = sourceTaskId;

      if (cloneTask) {
        const sourceTask = await tx.task.findFirstOrThrow({
          where: { id: sourceTaskId, userId },
        });
        const cloned = await tx.task.create({
          data: {
            userId,
            spaceId: sourceTask.spaceId,
            projectId: sourceTask.projectId,
            categoryId: sourceTask.categoryId,
            title: sourceTask.title,
            description: sourceTask.description,
            priority: sourceTask.priority,
            status: 'PENDING',
            estimatedDurationMinutes: sourceTask.estimatedDurationMinutes,
            color: sourceTask.color,
            iconType: sourceTask.iconType,
            iconValue: sourceTask.iconValue,
          },
          select: { id: true },
        });
        targetTaskId = cloned.id;
      }

      return tx.timeBlock.create({
        data: {
          ...blockData,
          userId,
          taskId: targetTaskId,
        },
        include: TIME_BLOCK_INCLUDE,
      });
    });
  }

  public async updateBlockWithVersion(
    userId: string,
    blockId: string,
    expectedVersion: number,
    data: Prisma.TimeBlockUncheckedUpdateManyInput,
  ): Promise<'updated' | 'conflict' | 'not_found'> {
    const result = await this.prisma.timeBlock.updateMany({
      where: { id: blockId, userId, version: expectedVersion },
      data: { ...data, version: { increment: 1 } },
    });

    if (result.count !== 1) {
      const exists = await this.prisma.timeBlock.findFirst({
        where: { id: blockId, userId },
        select: { id: true },
      });
      return exists ? 'conflict' : 'not_found';
    }

    return 'updated';
  }

  public async deleteBlock(userId: string, blockId: string): Promise<boolean> {
    const res = await this.prisma.timeBlock.deleteMany({
      where: { id: blockId, userId },
    });
    return res.count === 1;
  }
}
