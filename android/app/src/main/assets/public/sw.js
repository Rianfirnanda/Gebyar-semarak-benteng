const CACHE_NAME = 'umkm-benteng-v1';

// Core static shell assets. Additional Vite production bundle assets are
// automatically injected into PRECACHE_ASSETS during `vite build`.
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
];

const BUILD_ASSETS = ["/assets/index-CcuZu3Gs.css","/assets/index-DSu9g_LL.js"];

const PRECACHE_URLS = Array.from(new Set([...CORE_ASSETS, ...BUILD_ASSETS]));

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' }))
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // CRITICAL: Never intercept or cache POST / non-GET requests (e.g. Google Apps Script).
  // Let them go straight to the network so React handles offline queuing.
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  // Only cache same-origin requests; external requests bypass SW cache
  if (url.origin !== self.location.origin) {
    return;
  }

  // Skip Vite dev HMR websocket/ping endpoints if present
  if (url.pathname.startsWith('/@vite') || url.pathname.startsWith('/__vite')) {
    return;
  }

  // Navigation requests (HTML shell): Cache-First with network fallback & background update
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('/index.html').then((cachedHtml) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.status === 200 && response.type === 'basic') {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put('/index.html', clone);
                cache.put('/', response.clone());
              });
            }
            return response;
          })
          .catch(() => cachedHtml || caches.match('/'));

        return cachedHtml || networkFetch;
      })
    );
    return;
  }

  // Static assets (JS, CSS, icons, fonts): Strict Cache-First strategy for total blankspot reliability
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            (networkResponse.type === 'basic' || networkResponse.type === 'cors')
          ) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // If offline and asset not found, fall back to cached shell for document-like requests
          if (request.headers.get('accept')?.includes('text/html')) {
            return caches.match('/index.html');
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        });
    })
  );
});
