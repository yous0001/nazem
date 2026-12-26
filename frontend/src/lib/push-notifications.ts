import { apiRequest } from './api-client';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  const output = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

export function isPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export async function subscribeToPush(
  accessToken: string,
): Promise<{ ok: boolean; reason?: 'unsupported' | 'unconfigured' | 'denied' }> {
  if (!isPushSupported()) {
    return { ok: false, reason: 'unsupported' };
  }

  const keyInfo = await apiRequest<{ publicKey: string | null; configured: boolean }>(
    '/notifications/public-key',
  );
  if (!keyInfo.configured || !keyInfo.publicKey) {
    return { ok: false, reason: 'unconfigured' };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return { ok: false, reason: 'denied' };
  }

  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyInfo.publicKey),
    });
  }

  const json = subscription.toJSON();
  await apiRequest<{ status: string }>('/notifications/subscriptions', {
    method: 'POST',
    accessToken,
    body: JSON.stringify({
      endpoint: json.endpoint,
      keys: {
        p256dh: json.keys?.p256dh ?? '',
        auth: json.keys?.auth ?? '',
      },
    }),
  });

  return { ok: true };
}

export async function sendTestPush(accessToken: string): Promise<{ sent: number }> {
  return apiRequest<{ sent: number }>('/notifications/test', {
    method: 'POST',
    accessToken,
  });
}
