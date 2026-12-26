import { Injectable } from '@nestjs/common';
import type { PushSubscription } from '@prisma/client';
import { PrismaService } from '../../../core/database/prisma.service';

export interface DueTimeBlockRecord {
  id: string;
  userId: string;
  startAt: Date;
  taskTitle: string;
  notificationsEnabled: boolean;
  reminderMinutesBefore: number;
}

@Injectable()
export class NotificationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  public upsertSubscription(input: {
    userId: string;
    endpoint: string;
    p256dh: string;
    auth: string;
    userAgent: string | null;
  }): Promise<PushSubscription> {
    return this.prisma.pushSubscription.upsert({
      where: { endpoint: input.endpoint },
      update: {
        userId: input.userId,
        p256dh: input.p256dh,
        auth: input.auth,
        userAgent: input.userAgent,
      },
      create: input,
    });
  }

  public async deleteSubscription(userId: string, endpoint: string): Promise<void> {
    await this.prisma.pushSubscription.deleteMany({
      where: { userId, endpoint },
    });
  }

  public async deleteByEndpoint(endpoint: string): Promise<void> {
    await this.prisma.pushSubscription.deleteMany({
      where: { endpoint },
    });
  }

  public listUserSubscriptions(userId: string): Promise<PushSubscription[]> {
    return this.prisma.pushSubscription.findMany({
      where: { userId },
    });
  }

  public async listDueBlocks(now: Date, lookAheadMinutes: number, limit: number): Promise<DueTimeBlockRecord[]> {
    const windowEnd = new Date(now.getTime() + lookAheadMinutes * 60_000);
    const blocks = await this.prisma.timeBlock.findMany({
      where: {
        kind: 'TIMED',
        notifiedAt: null,
        startAt: {
          gte: new Date(now.getTime() - 2 * 60_000),
          lte: windowEnd,
        },
        task: { status: { in: ['PENDING', 'IN_PROGRESS'] } },
      },
      take: limit,
      orderBy: { startAt: 'asc' },
      select: {
        id: true,
        userId: true,
        startAt: true,
        task: { select: { title: true } },
        user: {
          select: {
            preferences: {
              select: {
                notificationsEnabled: true,
                reminderMinutesBefore: true,
              },
            },
          },
        },
      },
    });

    return blocks
      .filter((b): b is typeof b & { startAt: Date } => b.startAt !== null)
      .map((b) => ({
        id: b.id,
        userId: b.userId,
        startAt: b.startAt,
        taskTitle: b.task.title,
        notificationsEnabled: b.user.preferences?.notificationsEnabled ?? true,
        reminderMinutesBefore: b.user.preferences?.reminderMinutesBefore ?? 10,
      }));
  }

  public async markBlockNotified(blockId: string): Promise<void> {
    await this.prisma.timeBlock.update({
      where: { id: blockId },
      data: { notifiedAt: new Date() },
    });
  }
}
