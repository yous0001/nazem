import { UnauthorizedException } from '@nestjs/common';
import type { NotificationProvider } from '../interfaces/notification-provider.interface';
import type { NotificationsModuleOptions } from '../notifications.options';
import type { NotificationsRepository } from '../repositories/notifications.repository';
import { NotificationsService } from '../services/notifications.service';

describe('NotificationsService', () => {
  const options: NotificationsModuleOptions = {
    vapidPublicKey: 'pub-key',
    vapidPrivateKey: 'priv-key',
    vapidSubject: 'mailto:test@nazem.app',
    cronSecret: 'super-secret',
    dispatchBatchSize: 50,
  };

  it('rejects dispatch when cron secret is invalid', async () => {
    const repo = {} as NotificationsRepository;
    const provider = { isConfigured: () => true } as NotificationProvider;
    const service = new NotificationsService(repo, provider, options);

    await expect(service.dispatchDueReminders('wrong')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('dispatches due reminders and marks blocks notified', async () => {
    const repo = {
      listDueBlocks: jest.fn().mockResolvedValue([
        {
          id: 'b1',
          userId: 'u1',
          startAt: new Date(Date.now() + 5 * 60_000),
          endAt: new Date(Date.now() + 50 * 60_000),
          timezone: 'UTC',
          taskTitle: 'Deep work',
          taskPriority: 'HIGH',
          taskIconValue: 'laptop',
          categoryName: 'Work',
          language: 'en',
          notificationsEnabled: true,
          reminderMinutesBefore: 10,
          quietHoursEnabled: false,
          quietHoursStart: '22:00',
          quietHoursEnd: '07:00',
        },
        {
          id: 'b2',
          userId: 'u1',
          startAt: new Date(Date.now() + 25 * 60_000),
          endAt: null,
          timezone: 'UTC',
          taskTitle: 'Later task',
          taskPriority: 'MEDIUM',
          taskIconValue: null,
          categoryName: null,
          language: 'en',
          notificationsEnabled: true,
          reminderMinutesBefore: 10,
          quietHoursEnabled: false,
          quietHoursStart: '22:00',
          quietHoursEnd: '07:00',
        },
      ]),
      listUserSubscriptions: jest.fn().mockResolvedValue([
        { endpoint: 'https://push.example/1', p256dh: 'p', auth: 'a' },
      ]),
      markBlockNotified: jest.fn().mockResolvedValue(undefined),
      deleteByEndpoint: jest.fn().mockResolvedValue(undefined),
    } as unknown as NotificationsRepository;
    const provider = {
      isConfigured: () => true,
      getPublicKey: () => 'pub-key',
      sendPush: jest.fn().mockResolvedValue('sent'),
    } as unknown as NotificationProvider;

    const service = new NotificationsService(repo, provider, options);
    const res = await service.dispatchDueReminders('super-secret');

    expect(res).toEqual({ checked: 2, sent: 1, expiredRemoved: 0 });
    expect(provider.sendPush).toHaveBeenCalledTimes(1);
    expect(repo.markBlockNotified).toHaveBeenCalledWith('b1');
    expect(repo.markBlockNotified).not.toHaveBeenCalledWith('b2');
  });
});
