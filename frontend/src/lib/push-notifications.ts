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

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    promise
      .then((value) => {
        window.clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

async function getActiveRegistration(): Promise<ServiceWorkerRegistration> {
  let reg = await navigator.serviceWorker.getRegistration('/');
  if (!reg) {
    reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  }
  if (reg.active) {
    return reg;
  }
  return withTimeout(navigator.serviceWorker.ready, 6000, 'Service worker activation');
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
): Promise<{ ok: boolean; reason?: 'unsupported' | 'unconfigured' | 'denied' | 'timeout' }> {
  if (!isPushSupported()) {
    return { ok: false, reason: 'unsupported' };
  }

  const keyInfo = await apiRequest<{ publicKey: string | null; configured: boolean }>(
    '/notifications/public-key',
  );
  if (!keyInfo.configured || !keyInfo.publicKey) {
    return { ok: false, reason: 'unconfigured' };
  }

  const permission =
    Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission();
  if (permission !== 'granted') {
    return { ok: false, reason: 'denied' };
  }

  let registration: ServiceWorkerRegistration;
  try {
    registration = await getActiveRegistration();
  } catch {
    return { ok: false, reason: 'timeout' };
  }

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    try {
      subscription = await withTimeout(
        registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(keyInfo.publicKey),
        }),
        10000,
        'Push subscription',
      );
    } catch {
      return { ok: false, reason: 'timeout' };
    }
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
