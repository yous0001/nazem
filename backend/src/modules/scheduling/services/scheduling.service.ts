import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { TimeBlockKind } from '@prisma/client';
import type {
  CreateTimeBlockDto,
  DuplicateDayDto,
  DuplicateDayResponseDto,
  DuplicateTimeBlockDto,
  QueryTimeBlocksDto,
  TimeBlockResponseDto,
  UpdateTimeBlockDto,
  WidgetTodayResponseDto,
} from '../dto/time-block.dto';
import {
  type BulkDuplicateEntry,
  SchedulingRepository,
  type TimeBlockWithTask,
} from '../repositories/scheduling.repository';
import { shiftInstantToLocalDate } from '../utils/date-shift.util';

function computeOverlapIds(blocks: TimeBlockWithTask[]): Set<string> {
  const timed = blocks.filter(
    (b): b is TimeBlockWithTask & { startAt: Date; endAt: Date } =>
      b.kind === 'TIMED' && b.startAt !== null && b.endAt !== null,
  );
  const overlapping = new Set<string>();

  for (let i = 0; i < timed.length; i += 1) {
    for (let j = i + 1; j < timed.length; j += 1) {
      const a = timed[i];
      const b = timed[j];
      if (a.startAt < b.endAt && a.endAt > b.startAt) {
        overlapping.add(a.id);
        overlapping.add(b.id);
      }
    }
  }

  return overlapping;
}

function toResponse(block: TimeBlockWithTask, overlappingIds: Set<string>): TimeBlockResponseDto {
  return {
    id: block.id,
    taskId: block.taskId,
    kind: block.kind,
    startAt: block.startAt ? block.startAt.toISOString() : null,
    endAt: block.endAt ? block.endAt.toISOString() : null,
    localDate: block.localDate ? block.localDate.toISOString().slice(0, 10) : null,
    timezone: block.timezone,
    version: block.version,
    hasOverlap: overlappingIds.has(block.id),
    task: block.task,
    createdAt: block.createdAt.toISOString(),
    updatedAt: block.updatedAt.toISOString(),
  };
}

@Injectable()
export class SchedulingService {
  constructor(private readonly repository: SchedulingRepository) {}

  public async listBlocks(
    userId: string,
    query: QueryTimeBlocksDto,
  ): Promise<TimeBlockResponseDto[]> {
    const blocks = await this.repository.listBlocks(userId, query);
    const overlappingIds = computeOverlapIds(blocks);
    return blocks.map((b) => toResponse(b, overlappingIds));
  }

  public async getWidgetToday(
    userId: string,
    query: QueryTimeBlocksDto,
  ): Promise<WidgetTodayResponseDto> {
    const date = query.localDate ?? new Date().toISOString().slice(0, 10);
    const startAt = query.startAt ?? `${date}T00:00:00.000Z`;
    const endAt = query.endAt ?? `${date}T23:59:59.999Z`;
    const blocks = await this.repository.listBlocks(userId, { startAt, endAt, localDate: date });

    const totalCount = blocks.length;
    const completedCount = blocks.filter((b) => b.task.status === 'COMPLETED').length;
    const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const plannedMinutes = blocks.reduce((sum, b) => {
      if (b.kind !== 'TIMED' || !b.startAt || !b.endAt) return sum;
      return sum + Math.max(0, Math.round((b.endAt.getTime() - b.startAt.getTime()) / 60_000));
    }, 0);

    const nextBlocks = blocks.slice(0, 4).map((b) => ({
      id: b.id,
      title: b.task.title,
      status: b.task.status,
      kind: b.kind,
      startAt: b.startAt ? b.startAt.toISOString() : null,
      endAt: b.endAt ? b.endAt.toISOString() : null,
      color: b.task.color,
      iconValue: b.task.iconValue,
    }));

    return { date, totalCount, completedCount, progressPct, plannedMinutes, nextBlocks };
  }

  public async createBlock(
    userId: string,
    dto: CreateTimeBlockDto,
  ): Promise<TimeBlockResponseDto> {
    const task = await this.repository.findOwnedTask(userId, dto.taskId);
    if (!task) {
      throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found.' });
    }

    this.validateKindPayload(dto.kind, dto.startAt, dto.endAt, dto.localDate);

    const created = await this.repository.createBlock({
      userId,
      taskId: dto.taskId,
      kind: dto.kind,
      startAt: dto.kind === 'TIMED' && dto.startAt ? new Date(dto.startAt) : null,
      endAt: dto.kind === 'TIMED' && dto.endAt ? new Date(dto.endAt) : null,
      localDate:
        dto.kind === 'ALL_DAY' && dto.localDate ? new Date(`${dto.localDate}T00:00:00.000Z`) : null,
      timezone: dto.timezone,
    });

    return toResponse(created, new Set());
  }

  public async updateBlock(
    userId: string,
    blockId: string,
    dto: UpdateTimeBlockDto,
  ): Promise<TimeBlockResponseDto> {
    const existing = await this.repository.findOwnedBlock(userId, blockId);
    if (!existing) {
      throw new NotFoundException({
        code: 'TIME_BLOCK_NOT_FOUND',
        message: 'Time block not found.',
      });
    }

    const nextKind = dto.kind ?? existing.kind;
    const nextStart =
      dto.startAt !== undefined
        ? dto.startAt
        : existing.startAt
          ? existing.startAt.toISOString()
          : undefined;
    const nextEnd =
      dto.endAt !== undefined ? dto.endAt : existing.endAt ? existing.endAt.toISOString() : undefined;
    const nextLocalDate =
      dto.localDate !== undefined
        ? dto.localDate
        : existing.localDate
          ? existing.localDate.toISOString().slice(0, 10)
          : undefined;

    this.validateKindPayload(nextKind, nextStart, nextEnd, nextLocalDate);

    const outcome = await this.repository.updateBlockWithVersion(userId, blockId, dto.version, {
      kind: nextKind,
      startAt: nextKind === 'TIMED' && nextStart ? new Date(nextStart) : null,
      endAt: nextKind === 'TIMED' && nextEnd ? new Date(nextEnd) : null,
      localDate:
        nextKind === 'ALL_DAY' && nextLocalDate
          ? new Date(`${nextLocalDate}T00:00:00.000Z`)
          : null,
      timezone: dto.timezone ?? existing.timezone,
    });

    if (outcome === 'not_found') {
      throw new NotFoundException({
        code: 'TIME_BLOCK_NOT_FOUND',
        message: 'Time block not found.',
      });
    }
    if (outcome === 'conflict') {
      throw new ConflictException({
        code: 'TIME_BLOCK_VERSION_CONFLICT',
        message: 'Time block was modified elsewhere. Please refresh and retry.',
      });
    }

    const updated = await this.repository.findOwnedBlock(userId, blockId);
    if (!updated) {
      throw new NotFoundException({
        code: 'TIME_BLOCK_NOT_FOUND',
        message: 'Time block not found.',
      });
    }

    return toResponse(updated, new Set());
  }

  public async deleteBlock(userId: string, blockId: string): Promise<{ status: string }> {
    const deleted = await this.repository.deleteBlock(userId, blockId);
    if (!deleted) {
      throw new NotFoundException({
        code: 'TIME_BLOCK_NOT_FOUND',
        message: 'Time block not found.',
      });
    }
    return { status: 'ok' };
  }

  public async duplicateBlock(
    userId: string,
    blockId: string,
    dto: DuplicateTimeBlockDto,
  ): Promise<TimeBlockResponseDto> {
    const existing = await this.repository.findOwnedBlock(userId, blockId);
    if (!existing) {
      throw new NotFoundException({
        code: 'TIME_BLOCK_NOT_FOUND',
        message: 'Time block not found.',
      });
    }

    const nextKind = dto.kind ?? existing.kind;
    let startAt = dto.startAt ?? (existing.startAt ? existing.startAt.toISOString() : undefined);
    let endAt = dto.endAt ?? (existing.endAt ? existing.endAt.toISOString() : undefined);
    const localDate =
      nextKind === 'ALL_DAY'
        ? (dto.localDate ??
          (existing.localDate ? existing.localDate.toISOString().slice(0, 10) : undefined))
        : undefined;

    // Default same-day duplicate placement: immediately after the source block
    if (nextKind === 'TIMED' && !dto.startAt && !dto.endAt && existing.startAt && existing.endAt) {
      const durationMs = existing.endAt.getTime() - existing.startAt.getTime();
      startAt = existing.endAt.toISOString();
      endAt = new Date(existing.endAt.getTime() + durationMs).toISOString();
    }

    this.validateKindPayload(nextKind, startAt, endAt, localDate);

    const created = await this.repository.duplicateBlockWithOptionalTask(
      userId,
      existing.taskId,
      dto.cloneTask !== false,
      {
        kind: nextKind,
        startAt: nextKind === 'TIMED' && startAt ? new Date(startAt) : null,
        endAt: nextKind === 'TIMED' && endAt ? new Date(endAt) : null,
        localDate: nextKind === 'ALL_DAY' && localDate ? new Date(`${localDate}T00:00:00.000Z`) : null,
        timezone: existing.timezone,
      },
    );

    return toResponse(created, new Set());
  }

  public async duplicateDay(
    userId: string,
    dto: DuplicateDayDto,
  ): Promise<DuplicateDayResponseDto> {
    const sourceBlocks = await this.repository.listBlocks(userId, {
      startAt: dto.sourceStartAt,
      endAt: dto.sourceEndAt,
      localDate: dto.sourceDate,
    });

    const filterIds = dto.blockIds && dto.blockIds.length > 0 ? new Set(dto.blockIds) : null;
    const selectedBlocks = filterIds
      ? sourceBlocks.filter((b) => filterIds.has(b.id))
      : sourceBlocks;

    const uniqueTargets = Array.from(new Set(dto.targetDates)).filter(
      (date) => date !== dto.sourceDate,
    );

    if (selectedBlocks.length === 0 || uniqueTargets.length === 0) {
      return {
        createdCount: 0,
        skippedCount: 0,
        replacedCount: 0,
        targetDatesCount: uniqueTargets.length,
      };
    }

    const entries: BulkDuplicateEntry[] = [];
    for (const targetDate of uniqueTargets) {
      for (const block of selectedBlocks) {
        const tz = dto.timezone ?? block.timezone;
        if (block.kind === 'ALL_DAY') {
          entries.push({
            sourceTaskId: block.taskId,
            title: block.task.title,
            kind: 'ALL_DAY',
            startAt: null,
            endAt: null,
            localDate: new Date(`${targetDate}T00:00:00.000Z`),
            timezone: tz,
          });
          continue;
        }
        if (!block.startAt || !block.endAt) continue;
        const durationMs = block.endAt.getTime() - block.startAt.getTime();
        const shiftedStart = shiftInstantToLocalDate(block.startAt, targetDate, tz);
        const shiftedEnd = new Date(shiftedStart.getTime() + durationMs);
        entries.push({
          sourceTaskId: block.taskId,
          title: block.task.title,
          kind: 'TIMED',
          startAt: shiftedStart,
          endAt: shiftedEnd,
          localDate: null,
          timezone: tz,
        });
      }
    }

    const onConflict: 'skip' | 'replace' =
      dto.onConflict ?? (dto.skipExisting === false ? 'replace' : 'skip');

    const result = await this.repository.duplicateEntriesBatch(
      userId,
      entries,
      dto.cloneTask !== false,
      onConflict,
    );

    return {
      createdCount: result.createdCount,
      skippedCount: result.skippedCount,
      replacedCount: result.replacedCount,
      targetDatesCount: uniqueTargets.length,
    };
  }

  private validateKindPayload(
    kind: TimeBlockKind,
    startAt?: string | null,
    endAt?: string | null,
    localDate?: string | null,
  ): void {
    if (kind === 'TIMED') {
      if (!startAt || !endAt || localDate) {
        throw new BadRequestException({
          code: 'INVALID_TIMED_BLOCK',
          message: 'Timed blocks require startAt and endAt, and must not include localDate.',
        });
      }
      if (new Date(endAt).getTime() <= new Date(startAt).getTime()) {
        throw new BadRequestException({
          code: 'INVALID_TIME_RANGE',
          message: 'endAt must be after startAt.',
        });
      }
      return;
    }

    if (!localDate || startAt || endAt) {
      throw new BadRequestException({
        code: 'INVALID_ALL_DAY_BLOCK',
        message: 'All-day blocks require localDate and must not include startAt or endAt.',
      });
    }
  }
}
