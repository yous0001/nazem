export interface PushSubscriptionTarget {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

export interface NotificationProvider {
  readonly name: string;
  isConfigured(): boolean;
  getPublicKey(): string | null;
  sendPush(target: PushSubscriptionTarget, payload: PushNotificationPayload): Promise<'sent' | 'expired'>;
}

export const NOTIFICATION_PROVIDER = Symbol('NOTIFICATION_PROVIDER');
