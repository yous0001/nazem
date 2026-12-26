import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type {
  DispatchRemindersResponseDto,
  PublicKeyResponseDto,
  SubscribePushDto,
} from '../dto/notifications.dto';
import {
  NOTIFICATION_PROVIDER,
  type NotificationProvider,
  type PushNotificationPayload,
} from '../interfaces/notification-provider.interface';
import {
  NOTIFICATIONS_MODULE_OPTIONS,
  type NotificationsModuleOptions,
} from '../notifications.options';
import {
  type DueTimeBlockRecord,
  NotificationsRepository,
} from '../repositories/notifications.repository';
import { getTaskIconEmoji } from '../utils/task-icon-emoji.util';

function toMinutesHHMM(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function isWithinQuietHours(now: Date, tz: string, startHHMM: string, endHHMM: string): boolean {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz || 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(now);
    const current = toMinutesHHMM(parts);
    const start = toMinutesHHMM(startHHMM);
    const end = toMinutesHHMM(endHHMM);
    if (start === end) return false;
    return start < end ? current >= start && current < end : current >= start || current < end;
  } catch {
    return false;
  }
}

function formatDurationShort(startAt: Date, endAt: Date | null, isArabic: boolean): string | null {
  if (!endAt) return null;
  const mins = Math.max(0, Math.round((endAt.getTime() - startAt.getTime()) / 60_000));
  if (mins === 0) return null;
  if (mins < 60) return isArabic ? `${mins} د` : `${mins}m`;
  const h = Math.floor(mins / 60);
  const r = mins % 60;
  if (r === 0) return isArabic ? `${h} س` : `${h}h`;
  return isArabic ? `${h} س ${r} د` : `${h}h ${r}m`;
}

function buildReminderPayload(block: DueTimeBlockRecord, minutesUntilStart: number): PushNotificationPayload {
  const isArabic = block.language === 'ar';
  const startingNow = minutesUntilStart <= 0.5;
  const lead = Math.max(1, Math.ceil(minutesUntilStart));
  const duration = formatDurationShort(block.startAt, block.endAt, isArabic);
  const isHighPriority = block.taskPriority === 'HIGH' || block.taskPriority === 'URGENT';
  const iconEmoji = getTaskIconEmoji(block.taskIconValue, startingNow ? '⏰' : '⏳');

  const timingLabel = isArabic
    ? startingNow
      ? 'يبدأ الآن'
      : `بعد ${lead} د`
    : startingNow
      ? 'Starting now'
      : `In ${lead}m`;

  const title = `${iconEmoji} ${block.taskTitle}`;
  const details: string[] = [timingLabel];
  if (duration) details.push(duration);
  if (block.categoryName) details.push(block.categoryName);
  if (block.taskPriority === 'URGENT') {
    details.push(isArabic ? 'عاجلة' : 'Urgent');
  } else if (block.taskPriority === 'HIGH') {
    details.push(isArabic ? 'أولوية عالية' : 'High priority');
  }

  return {
    title,
    body: details.join(' • '),
    url: '/today',
    tag: `block-${block.id}`,
    requireInteraction: isHighPriority,
    actions: [
      { action: 'open', title: isArabic ? 'فتح اليوم' : 'Open' },
      { action: 'dismiss', title: isArabic ? 'إغلاق' : 'Dismiss' },
    ],
  };
}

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
          actions: [{ action: 'open', title: 'Open' }],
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

      if (
        block.quietHoursEnabled &&
        isWithinQuietHours(now, block.timezone, block.quietHoursStart, block.quietHoursEnd)
      ) {
        await this.repository.markBlockNotified(block.id);
        continue;
      }

      const minutesUntilStart = (block.startAt.getTime() - now.getTime()) / 60_000;
      if (minutesUntilStart > block.reminderMinutesBefore) {
        continue;
      }

      const payload = buildReminderPayload(block, minutesUntilStart);
      const subs = await this.repository.listUserSubscriptions(block.userId);
      for (const sub of subs) {
        const res = await this.provider.sendPush(
          { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
          payload,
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
