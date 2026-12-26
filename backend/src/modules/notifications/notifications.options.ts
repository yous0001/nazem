import type { ConfigService } from '@nestjs/config';

export interface NotificationsModuleOptions {
  vapidPublicKey?: string;
  vapidPrivateKey?: string;
  vapidSubject: string;
  cronSecret?: string;
  dispatchBatchSize: number;
}

export const NOTIFICATIONS_MODULE_OPTIONS = Symbol('NOTIFICATIONS_MODULE_OPTIONS');

export function createNotificationsOptions(
  configService: ConfigService,
): NotificationsModuleOptions {
  return {
    vapidPublicKey: configService.get<string>('VAPID_PUBLIC_KEY')?.trim() || undefined,
    vapidPrivateKey: configService.get<string>('VAPID_PRIVATE_KEY')?.trim() || undefined,
    vapidSubject:
      configService.get<string>('VAPID_SUBJECT')?.trim() || 'mailto:support@nazem.app',
    cronSecret: configService.get<string>('CRON_SECRET')?.trim() || undefined,
    dispatchBatchSize: 50,
  };
}
