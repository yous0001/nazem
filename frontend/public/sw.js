/* global self, caches, fetch, URL, clients */
const CACHE_VERSION = 'nazem-v6';
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const ASSET_CACHE = `${CACHE_VERSION}-assets`;

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE_URLS)),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== ASSET_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never intercept cross-origin requests or authenticated API calls.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Navigation requests: network-first, fall back to cached app shell or offline page.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches.open(SHELL_CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(async () => {
          const cachedShell = await caches.match('/index.html');
          if (cachedShell) return cachedShell;
          return caches.match('/offline.html');
        }),
    );
    return;
  }

  // Static assets: stale-while-revalidate.
  const isStaticAsset =
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/') ||
    /\.(?:js|css|png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname);

  if (isStaticAsset) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response.ok) {
              void cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkPromise;
      }),
    );
  }
});

self.addEventListener('push', (event) => {
  let payload = { title: 'Nazem — نظم', body: 'You have an upcoming task.', url: '/today' };
  try {
    if (event.data) {
      payload = { ...payload, ...event.data.json() };
    }
  } catch {
    if (event.data) {
      payload.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: payload.tag || 'nazem-reminder',
      renotify: true,
      requireInteraction: Boolean(payload.requireInteraction),
      vibrate: [120, 60, 120],
      actions: Array.isArray(payload.actions) ? payload.actions : [],
      data: { url: payload.url || '/today' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;
  const targetUrl = (event.notification.data && event.notification.data.url) || '/today';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) {
          void client.focus();
          if ('navigate' in client) {
            return client.navigate(targetUrl);
          }
          return undefined;
        }
      }
      return clients.openWindow(targetUrl);
    }),
  );
});

// Background sync & periodic sync readiness (PWABuilder capabilities check).
self.addEventListener('sync', (event) => {
  if (event.tag === 'nazem-sync') {
    event.waitUntil(Promise.resolve());
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'nazem-refresh') {
    event.waitUntil(
      caches.open(SHELL_CACHE).then((cache) => cache.add('/manifest.webmanifest')).catch(() => undefined),
    );
  }
});

// Windows 11 / Edge PWA Widgets handlers (manifest "widgets").
async function refreshTodayWidget() {
  if (!self.widgets || !self.widgets.getByTag) return;
  try {
    const widget = await self.widgets.getByTag('nazem-today');
    if (!widget) return;
    const [templateRes, dataRes] = await Promise.all([
      fetch('/widgets/today-template.json'),
      fetch('/widgets/today-data.json'),
    ]);
    if (templateRes.ok && dataRes.ok) {
      await self.widgets.updateByTag('nazem-today', {
        template: await templateRes.text(),
        data: await dataRes.text(),
      });
    }
  } catch {
    // Ignore unsupported widget environments cleanly.
  }
}

self.addEventListener('widgetinstall', (event) => {
  event.waitUntil(refreshTodayWidget());
});

self.addEventListener('widgetclick', (event) => {
  const verbToUrl = {
    'open-today': '/today',
    'open-focus': '/focus',
    'open-inbox': '/inbox',
  };
  const targetUrl = verbToUrl[event.action] || '/today';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) {
          void client.focus();
          if ('navigate' in client) {
            return client.navigate(targetUrl);
          }
          return undefined;
        }
      }
      return clients.openWindow(targetUrl);
    }),
  );
});
