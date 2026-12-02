
const CACHE_PREFIX = 'treadmillpro-';
const CACHE_NAME = `${CACHE_PREFIX}v2`;

const BASE_URL = self.registration.scope;
const INDEX_URL = new URL('index.html', BASE_URL).href;

const APP_SHELL = [
  BASE_URL,
  INDEX_URL,
  new URL('manifest.webmanifest', BASE_URL).href,
  new URL('icon.svg', BASE_URL).href,
];

// 1. Instalação
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      await cache.addAll(APP_SHELL);

      // Identifica os bundles gerados pelo Vite.
      const response = await cache.match(INDEX_URL);
      const html = await response.text();

      const assets = [
        ...html.matchAll(
          /(?:src|href)=["']([^"']+)["']/g
        ),
      ]
        .map((match) => new URL(match[1], INDEX_URL))
        .filter((url) =>
          url.href.startsWith(BASE_URL) &&
          /\.(js|css)$/.test(url.pathname)
        )
        .map((url) => url.href);

      await cache.addAll([...new Set(assets)]);

      await self.skipWaiting();
    })()
  );
});

// 2. Ativação
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith(CACHE_PREFIX) &&
              key !== CACHE_NAME
          )
          .map((key) => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

// 3. Interceptação das requisições
self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;
  if (!url.href.startsWith(BASE_URL)) return;

  // Navegação: Network First.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);

        try {
          return await fetch(request);
        } catch {
          return (
            (await cache.match(INDEX_URL)) ||
            Response.error()
          );
        }
      })()
    );

    return;
  }

  // Recursos estáticos: Cache First.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      const cached = await cache.match(request);

      if (cached) return cached;

      try {
        const response = await fetch(request);

        if (response.ok) {
          await cache.put(request, response.clone());
        }

        return response;
      } catch {
        return Response.error();
      }
    })()
  );
});
