// Service worker: deja usar la app sin señal durante el viaje.
const CACHE = 'trujillo-v2';
const FUENTES = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/album/'])));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

self.addEventListener('push', (e) => {
  e.waitUntil(
    fetch('/api/push/ultimo')
      .then((r) => r.json())
      .catch(() => null)
      .then((m) =>
        self.registration.showNotification(m?.titulo ?? 'Trujillo 2026', {
          body: m?.cuerpo ?? 'Hay novedades del viaje',
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          data: m?.url ?? '/',
          tag: 'viaje',
        }),
      ),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data || '/'));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  const inmutable =
    url.pathname.startsWith('/_astro/') ||
    url.pathname.startsWith('/lugares/') ||
    /^\/api\/photos\/.+/.test(url.pathname) ||
    FUENTES.includes(url.host);

  if (inmutable) {
    // caché primero: assets y fotos no cambian
    e.respondWith(
      caches.match(e.request).then(
        (hit) =>
          hit ||
          fetch(e.request).then((r) => {
            const copia = r.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copia));
            return r;
          }),
      ),
    );
    return;
  }

  if (url.origin !== location.origin) return;

  // resto: red primero, caché de respaldo para cuando no haya señal
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copia = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request)),
  );
});
