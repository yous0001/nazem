import { Injectable } from '@nestjs/common';
import type { PushSubscription } from '@prisma/client';
import { PrismaService } from '../../../core/database/prisma.service';

export interface DueTimeBlockRecord {
  id: string;
  userId: string;
  startAt: Date;
  endAt: Date | null;
  timezone: string;
  taskTitle: string;
  taskPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  taskIconValue: string | null;
  categoryName: string | null;
  language: string;
  notificationsEnabled: boolean;
  reminderMinutesBefore: number;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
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
        endAt: true,
        timezone: true,
        task: {
          select: {
            title: true,
            priority: true,
            iconValue: true,
            category: { select: { name: true } },
          },
        },
        user: {
          select: {
            preferences: {
              select: {
                language: true,
                notificationsEnabled: true,
                reminderMinutesBefore: true,
                quietHoursEnabled: true,
                quietHoursStart: true,
                quietHoursEnd: true,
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
        endAt: b.endAt,
        timezone: b.timezone,
        taskTitle: b.task.title,
        taskPriority: b.task.priority,
        taskIconValue: b.task.iconValue,
        categoryName: b.task.category?.name ?? null,
        language: b.user.preferences?.language ?? 'en',
        notificationsEnabled: b.user.preferences?.notificationsEnabled ?? true,
        reminderMinutesBefore: b.user.preferences?.reminderMinutesBefore ?? 10,
        quietHoursEnabled: b.user.preferences?.quietHoursEnabled ?? false,
        quietHoursStart: b.user.preferences?.quietHoursStart ?? '22:00',
        quietHoursEnd: b.user.preferences?.quietHoursEnd ?? '07:00',
      }));
  }

  public async markBlockNotified(blockId: string): Promise<void> {
    await this.prisma.timeBlock.update({
      where: { id: blockId },
      data: { notifiedAt: new Date() },
    });
  }
}
