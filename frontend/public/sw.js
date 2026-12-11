// ============================================
// Service Worker - Burkina Ferme PWA
// ============================================

const CACHE_VERSION = 'v2';
const STATIC_CACHE = `burkina-ferme-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `burkina-ferme-runtime-${CACHE_VERSION}`;
const IMAGES_CACHE = `burkina-ferme-images-${CACHE_VERSION}`;

const PRECACHE_URLS = [
  '/',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/logo_ferme.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS.filter(Boolean)))
      .then(() => self.skipWaiting())
      .catch((err) => console.log('[SW] Precache failed:', err)),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((n) => n.startsWith('burkina-ferme-') && n !== STATIC_CACHE && n !== RUNTIME_CACHE && n !== IMAGES_CACHE)
            .map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // NE PAS intercepter les navigations (pages HTML) -> laisser le navigateur gerer
  // Cela evite le bug "Failed to convert value to Response"
  if (request.mode === 'navigate') return;

  // NE PAS intercepter l'API
  if (url.pathname.startsWith('/api/')) return;

  // NE PAS intercepter les requetes externes
  if (url.origin !== self.location.origin) return;

  // NE PAS intercepter les assets Next.js en dev
  if (url.pathname.startsWith('/_next/')) return;

  // IMAGES : cache-first avec fallback reseau
  if (request.destination === 'image') {
    event.respondWith(
      caches.open(IMAGES_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response.ok) cache.put(request, response.clone());
          return response;
        } catch {
          // Si echec reseau, retourner une reponse vide valide
          return new Response('', { status: 404, statusText: 'Not Found' });
        }
      }),
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data?.url || '/dashboard/notifications';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(urlToOpen) && 'focus' in client) return client.focus();
      }
      for (const client of clientList) {
        if ('focus' in client && 'navigate' in client) {
          client.focus();
          return client.navigate(urlToOpen);
        }
      }
      if (clients.openWindow) return clients.openWindow(urlToOpen);
    }),
  );
});

self.addEventListener('push', (event) => {
  if (!event.data) return;
  try {
    const data = event.data.json();
    const priority = data.priority || 'info';
    const config = {
      danger: { vibrate: [300, 150, 300, 150, 300], requireInteraction: true },
      warning: { vibrate: [200, 100, 200], requireInteraction: false },
      info: { vibrate: [100], requireInteraction: false },
    };
    const options = {
      body: data.message || 'Nouvelle alerte',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: data.tag || data.id || 'burkina-ferme',
      data: { url: data.link || '/dashboard/notifications' },
      ...config[priority],
    };
    event.waitUntil(
      self.registration.showNotification(data.title || 'Burkina Ferme', options),
    );
  } catch (err) {
    console.error('[SW] Push error:', err);
  }
});