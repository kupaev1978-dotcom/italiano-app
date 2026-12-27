const CACHE_NAME = 'italiano-v30';

const CORE_ASSETS = [
  './index.html',
  './manifest.json',
  './favicon.svg',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',

  './css/style.css',

  './js/app.js',
  './js/pwa.js',

  './data/course.js'
];

async function cacheAssets(cache, urls) {
  await Promise.allSettled(
    urls.map(function (url) {
      return cache.add(new Request(url, { cache: 'reload' }));
    })
  );
}

async function getLessonUrls() {
  try {
    const courseUrl = new URL('./data/course.js', self.location.href).href;
    const response = await fetch(courseUrl, { cache: 'reload' });

    if (!response || !response.ok) return [];

    const text = await response.text();
    const ids = new Set();
    const pattern = /\{\s*id:\s*["']([a-z0-9-]+)["']/g;
    let match;

    while ((match = pattern.exec(text))) {
      ids.add(match[1]);
    }

    return Array.from(ids).map(function (id) {
      return './data/lessons/' + encodeURIComponent(id) + '.js';
    });
  } catch (error) {
    return [];
  }
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    (async function () {
      const cache = await caches.open(CACHE_NAME);

      await cacheAssets(cache, CORE_ASSETS);

      const lessonUrls = await getLessonUrls();

      if (lessonUrls.length) {
        await cacheAssets(cache, lessonUrls);
      }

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
