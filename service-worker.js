const CACHE_NAME = 'italiano-v30';

const CORE_ASSETS = [
  './index.html',
  './manifest.json',
  './favicon.svg',

  './css/style.css',

  './js/app.js',
  './js/pwa.js',

  './data/course.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    (async function () {
      const cache = await caches.open(CACHE_NAME);

      await Promise.allSettled(
        CORE_ASSETS.map(function (url) {
          return cache.add(new Request(url, { cache: 'reload' }));
        })
      );

      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    (async function () {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(function (key) {
            return key !== CACHE_NAME;
          })
          .map(function (key) {
            return caches.delete(key);
          })
      );

      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', function (event) {
  const request = event.request;

  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    (async function () {
      const cache = await caches.open(CACHE_NAME);
      const isNavigate = request.mode === 'navigate';
      const cacheKey = isNavigate ? './index.html' : request;

      try {
        const response = await fetch(request.url, { cache: 'no-cache' });

        if (response && response.ok) {
          cache.put(cacheKey, response.clone());
        }

        return response;
      } catch (error) {
        const cached = await cache.match(cacheKey);

        if (cached) {
          return cached;
        }

        if (isNavigate) {
          return new Response('Нет соединения. Открой приложение один раз онлайн, чтобы сохранить его в память.', {
            status: 503,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8'
            }
          });
        }

        throw error;
      }
    })()
  );
});
