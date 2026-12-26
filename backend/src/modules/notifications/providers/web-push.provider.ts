import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import * as webpush from 'web-push';
import type {
  NotificationProvider,
  PushNotificationPayload,
  PushSubscriptionTarget,
} from '../interfaces/notification-provider.interface';
import type { NotificationsModuleOptions } from '../notifications.options';

@Injectable()
export class WebPushProvider implements NotificationProvider {
  public readonly name = 'web-push';
  private initialized = false;

  constructor(private readonly options: NotificationsModuleOptions) {}

  public isConfigured(): boolean {
    return Boolean(this.options.vapidPublicKey && this.options.vapidPrivateKey);
  }

  public getPublicKey(): string | null {
    return this.options.vapidPublicKey ?? null;
  }

  public async sendPush(
    target: PushSubscriptionTarget,
    payload: PushNotificationPayload,
  ): Promise<'sent' | 'expired'> {
    this.ensureConfigured();

    try {
      await webpush.sendNotification(
        {
          endpoint: target.endpoint,
          keys: {
            p256dh: target.p256dh,
            auth: target.auth,
          },
        },
        JSON.stringify({
          title: payload.title,
          body: payload.body,
          url: payload.url ?? '/today',
          tag: payload.tag,
          requireInteraction: payload.requireInteraction ?? false,
          actions: payload.actions ?? [],
        }),
      );
      return 'sent';
    } catch (error) {
      const statusCode =
        typeof error === 'object' && error !== null && 'statusCode' in error
          ? Number((error as { statusCode?: unknown }).statusCode)
          : 0;
      if (statusCode === 404 || statusCode === 410) {
        return 'expired';
      }
      throw error;
    }
  }

  private ensureConfigured(): void {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException(
        'Web Push is not configured. Set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY.',
      );
    }

    if (!this.initialized) {
      webpush.setVapidDetails(
        this.options.vapidSubject,
        this.options.vapidPublicKey as string,
        this.options.vapidPrivateKey as string,
      );
      this.initialized = true;
    }
  }
}
