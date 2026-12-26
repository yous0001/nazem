import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type {
  DispatchRemindersResponseDto,
  PublicKeyResponseDto,
  SubscribePushDto,
} from '../dto/notifications.dto';
import {
  NOTIFICATION_PROVIDER,
  type NotificationProvider,
} from '../interfaces/notification-provider.interface';
import {
  NOTIFICATIONS_MODULE_OPTIONS,
  type NotificationsModuleOptions,
} from '../notifications.options';
import { NotificationsRepository } from '../repositories/notifications.repository';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly repository: NotificationsRepository,
    @Inject(NOTIFICATION_PROVIDER) private readonly provider: NotificationProvider,
    @Inject(NOTIFICATIONS_MODULE_OPTIONS) private readonly options: NotificationsModuleOptions,
  ) {}

  public getPublicKey(): PublicKeyResponseDto {
    return {
      publicKey: this.provider.getPublicKey(),
      configured: this.provider.isConfigured(),
    };
  }

  public async subscribe(
    userId: string,
    dto: SubscribePushDto,
    userAgent: string | null,
  ): Promise<{ status: string }> {
    await this.repository.upsertSubscription({
      userId,
      endpoint: dto.endpoint,
      p256dh: dto.keys.p256dh,
      auth: dto.keys.auth,
      userAgent,
    });
    return { status: 'ok' };
  }

  public async unsubscribe(userId: string, endpoint: string): Promise<{ status: string }> {
    await this.repository.deleteSubscription(userId, endpoint);
    return { status: 'ok' };
  }

  public async sendTest(userId: string): Promise<{ sent: number }> {
    const subs = await this.repository.listUserSubscriptions(userId);
    let sent = 0;

    for (const sub of subs) {
      const result = await this.provider.sendPush(
        { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
        {
          title: 'Nazem — نظم',
          body: 'Task reminders are active and ready!',
          url: '/today',
          tag: 'nazem-test',
        },
      );
      if (result === 'sent') {
        sent += 1;
      } else {
        await this.repository.deleteByEndpoint(sub.endpoint);
      }
    }

    return { sent };
  }

  public async dispatchDueReminders(cronSecretHeader: string | undefined): Promise<DispatchRemindersResponseDto> {
    if (!this.options.cronSecret || cronSecretHeader !== this.options.cronSecret) {
      throw new UnauthorizedException('Invalid cron secret.');
    }

    if (!this.provider.isConfigured()) {
      return { checked: 0, sent: 0, expiredRemoved: 0 };
    }

    const now = new Date();
    const due = await this.repository.listDueBlocks(now, 30, this.options.dispatchBatchSize);
    let sent = 0;
    let expiredRemoved = 0;

    for (const block of due) {
      if (!block.notificationsEnabled) {
        await this.repository.markBlockNotified(block.id);
        continue;
      }

      const minutesUntilStart = (block.startAt.getTime() - now.getTime()) / 60_000;
      if (minutesUntilStart > block.reminderMinutesBefore) {
        continue;
      }

      const subs = await this.repository.listUserSubscriptions(block.userId);
      for (const sub of subs) {
        const res = await this.provider.sendPush(
          { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
          {
            title:
              minutesUntilStart <= 0.5
                ? 'Starting now · Nazem'
                : `In ${Math.ceil(minutesUntilStart)}m · Nazem`,
            body: block.taskTitle,
            url: '/today',
            tag: `block-${block.id}`,
          },
        );
        if (res === 'sent') {
          sent += 1;
        } else {
          await this.repository.deleteByEndpoint(sub.endpoint);
          expiredRemoved += 1;
        }
      }
      await this.repository.markBlockNotified(block.id);
    }

    return { checked: due.length, sent, expiredRemoved };
  }
}
