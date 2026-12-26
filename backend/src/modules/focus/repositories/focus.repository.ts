import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../../core/database/prisma.service';

export const FOCUS_SESSION_INCLUDE = {
  task: {
    select: {
      id: true,
      title: true,
      color: true,
      iconValue: true,
    },
  },
} as const satisfies Prisma.FocusSessionInclude;

export type FocusSessionWithTask = Prisma.FocusSessionGetPayload<{
  include: typeof FOCUS_SESSION_INCLUDE;
}>;

@Injectable()
export class FocusRepository {
  constructor(private readonly prisma: PrismaService) {}

  public findOwnedTask(userId: string, taskId: string): Promise<{ id: string } | null> {
    return this.prisma.task.findFirst({
      where: { id: taskId, userId },
      select: { id: true },
    });
  }

  public findActiveSession(userId: string): Promise<FocusSessionWithTask | null> {
    return this.prisma.focusSession.findFirst({
      where: { userId, status: { in: ['ACTIVE', 'PAUSED'] } },
      include: FOCUS_SESSION_INCLUDE,
      orderBy: { startedAt: 'desc' },
    });
  }

  public findOwnedById(userId: string, sessionId: string): Promise<FocusSessionWithTask | null> {
    return this.prisma.focusSession.findFirst({
      where: { id: sessionId, userId },
      include: FOCUS_SESSION_INCLUDE,
    });
  }

  public listHistory(userId: string, limit: number): Promise<FocusSessionWithTask[]> {
    return this.prisma.focusSession.findMany({
      where: { userId, status: { in: ['COMPLETED', 'CANCELLED'] } },
      include: FOCUS_SESSION_INCLUDE,
      orderBy: { startedAt: 'desc' },
      take: limit,
    });
  }

  public async createExclusiveSession(input: {
    userId: string;
    taskId: string | null;
    durationMinutes: number;
  }): Promise<FocusSessionWithTask> {
    return this.prisma.$transaction(async (tx) => {
      await tx.focusSession.updateMany({
        where: { userId: input.userId, status: { in: ['ACTIVE', 'PAUSED'] } },
        data: { status: 'CANCELLED', completedAt: new Date() },
      });
      return tx.focusSession.create({
        data: {
          userId: input.userId,
          taskId: input.taskId,
          durationMinutes: input.durationMinutes,
          status: 'ACTIVE',
        },
        include: FOCUS_SESSION_INCLUDE,
      });
    });
  }

  public updateSession(
    sessionId: string,
    data: Prisma.FocusSessionUpdateInput,
  ): Promise<FocusSessionWithTask> {
    return this.prisma.focusSession.update({
      where: { id: sessionId },
      data,
      include: FOCUS_SESSION_INCLUDE,
    });
  }
}
