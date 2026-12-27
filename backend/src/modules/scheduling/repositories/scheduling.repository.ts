import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../../core/database/prisma.service';
import type { QueryTimeBlocksDto } from '../dto/time-block.dto';

export const TIME_BLOCK_INCLUDE = {
  task: {
    select: {
      id: true,
      title: true,
      status: true,
      priority: true,
      categoryId: true,
      color: true,
      iconType: true,
      iconValue: true,
      progressPercent: true,
      version: true,
    },
  },
} as const satisfies Prisma.TimeBlockInclude;

export type TimeBlockWithTask = Prisma.TimeBlockGetPayload<{
  include: typeof TIME_BLOCK_INCLUDE;
}>;

export interface BulkDuplicateEntry {
  sourceTaskId: string;
  title: string;
  kind: 'TIMED' | 'ALL_DAY';
  startAt: Date | null;
  endAt: Date | null;
  localDate: Date | null;
  timezone: string;
}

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
            showInTasks: sourceTask.showInTasks,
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

  public async duplicateEntriesBatch(
    userId: string,
    entries: BulkDuplicateEntry[],
    cloneTask: boolean,
    onConflict: 'skip' | 'replace',
  ): Promise<{ createdCount: number; skippedCount: number; replacedCount: number }> {
    if (entries.length === 0) {
      return { createdCount: 0, skippedCount: 0, replacedCount: 0 };
    }

    return this.prisma.$transaction(
      async (tx) => {
        const timedStarts = entries
          .map((e) => e.startAt)
          .filter((d): d is Date => d !== null);
        const allDayDates = entries
          .map((e) => e.localDate)
          .filter((d): d is Date => d !== null);

        const existingOr: Prisma.TimeBlockWhereInput[] = [];
        if (timedStarts.length > 0) {
          existingOr.push({ kind: 'TIMED', startAt: { in: timedStarts } });
        }
        if (allDayDates.length > 0) {
          existingOr.push({ kind: 'ALL_DAY', localDate: { in: allDayDates } });
        }

        const existingKeys = new Set<string>();
        let replacedCount = 0;

        if (existingOr.length > 0) {
          const existing = await tx.timeBlock.findMany({
            where: { userId, OR: existingOr },
            select: {
              id: true,
              kind: true,
              startAt: true,
              localDate: true,
              task: { select: { title: true } },
            },
          });

          if (onConflict === 'replace' && existing.length > 0) {
            // Remove existing blocks at the exact same slot (preventing 2 tasks at the same time).
            // For ALL_DAY blocks, only replace matching title so unrelated all-day notes stay intact.
            const targetAllDayKeys = new Set(
              entries
                .filter((e) => e.kind === 'ALL_DAY')
                .map((e) => `${e.localDate?.toISOString().slice(0, 10) ?? ''}|${e.title.toLowerCase()}`),
            );
            const idsToDelete = existing
              .filter((row) => {
                if (row.kind === 'TIMED') return true;
                const key = `${row.localDate?.toISOString().slice(0, 10) ?? ''}|${row.task.title.toLowerCase()}`;
                return targetAllDayKeys.has(key);
              })
              .map((row) => row.id);

            if (idsToDelete.length > 0) {
              const deleted = await tx.timeBlock.deleteMany({
                where: { userId, id: { in: idsToDelete } },
              });
              replacedCount = deleted.count;
            }
          } else {
            for (const row of existing) {
              const stamp =
                row.kind === 'TIMED'
                  ? row.startAt?.toISOString() ?? ''
                  : `${row.localDate?.toISOString().slice(0, 10) ?? ''}|${row.task.title.toLowerCase()}`;
              existingKeys.add(`${row.kind}|${stamp}`);
            }
          }
        }

        const uniqueTaskIds = Array.from(new Set(entries.map((e) => e.sourceTaskId)));
        const sourceTasks = cloneTask
          ? await tx.task.findMany({ where: { userId, id: { in: uniqueTaskIds } } })
          : [];
        const sourceTaskMap = new Map(sourceTasks.map((t) => [t.id, t]));

        const tasksToCreate: Prisma.TaskCreateManyInput[] = [];
        const blocksToCreate: Prisma.TimeBlockCreateManyInput[] = [];
        let skippedCount = 0;

        for (const entry of entries) {
          const stamp =
            entry.kind === 'TIMED'
              ? entry.startAt?.toISOString() ?? ''
              : `${entry.localDate?.toISOString().slice(0, 10) ?? ''}|${entry.title.toLowerCase()}`;
          const dedupeKey = `${entry.kind}|${stamp}`;

          if (existingKeys.has(dedupeKey)) {
            skippedCount += 1;
            continue;
          }

          let targetTaskId = entry.sourceTaskId;
          if (cloneTask) {
            const sourceTask = sourceTaskMap.get(entry.sourceTaskId);
            if (!sourceTask) {
              skippedCount += 1;
              continue;
            }
            targetTaskId = randomUUID();
            tasksToCreate.push({
              id: targetTaskId,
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
              showInTasks: sourceTask.showInTasks,
            });
          }

          blocksToCreate.push({
            userId,
            taskId: targetTaskId,
            kind: entry.kind,
            startAt: entry.startAt,
            endAt: entry.endAt,
            localDate: entry.localDate,
            timezone: entry.timezone,
          });
          existingKeys.add(dedupeKey);
        }

        if (tasksToCreate.length > 0) {
          await tx.task.createMany({ data: tasksToCreate });
        }
        if (blocksToCreate.length > 0) {
          await tx.timeBlock.createMany({ data: blocksToCreate });
        }

        return { createdCount: blocksToCreate.length, skippedCount, replacedCount };
      },
      { maxWait: 5_000, timeout: 15_000 },
    );
  }
}
