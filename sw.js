/* ============================================================================
   OCHE LIGHT — Offline PWA Service Worker (sw.js)
   - Network-first for HTML navigations (always fresh when online, offline boot when offline)
   - Cache-first + runtime caching for ES modules, WebP cast/rivals, CSS, MP3 voice clips & Three.js
   - Automatically purges stale oche-light-v* caches on release updates
   ============================================================================ */

const CACHE_VERSION = 'v79';
const CACHE_TAG = 'v=79';
const CACHE_NAME = `oche-light-${CACHE_VERSION}`;

const CORE_PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  `./assets/oche.css?${CACHE_TAG}`,
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/hand_cradle.png',
  './assets/trev_voice/manifest.json',
  `./src/main.mjs?${CACHE_TAG}`,
  `./src/engine.mjs?${CACHE_TAG}`,
  `./src/pro-routes.mjs?${CACHE_TAG}`,
  `./src/bots.mjs?${CACHE_TAG}`,
  `./src/game/config.mjs?${CACHE_TAG}`,
  `./src/game/mastery.mjs?${CACHE_TAG}`,
  `./src/audio/mix.mjs?${CACHE_TAG}`,
  `./src/audio/voices.mjs?${CACHE_TAG}`,
  `./src/ui/cast.mjs?${CACHE_TAG}`,
  `./src/ui/trev-portrait.mjs?${CACHE_TAG}`,
  `./src/ui/real-oche.mjs?${CACHE_TAG}`,
  `./src/ui/daily.mjs?${CACHE_TAG}`,
  `./src/ui/chalker.mjs?${CACHE_TAG}`,
  `./src/ui/chalkpad.mjs?${CACHE_TAG}`,
  `./src/ui/golden44.mjs?${CACHE_TAG}`,
  `./src/ui/pub-modes.mjs?${CACHE_TAG}`,
  `./src/render/textures.mjs?${CACHE_TAG}`,
  `./src/render/geometry.mjs?${CACHE_TAG}`,
  `./src/render/lighting.mjs?${CACHE_TAG}`,
  `./src/render/dart-rig.mjs?${CACHE_TAG}`,
  `./assets/cast/trev_neutral.webp?${CACHE_TAG}`,
  './assets/cast/trev_neutral.webp',
  './assets/cast/trev_proud.webp',
  './assets/cast/trev_tease.webp',
  './assets/cast/trev_hype.webp',
  './assets/cast/bev_neutral.webp',
  './assets/cast/bev_proud.webp',
  './assets/cast/bev_tease.webp',
  './assets/cast/bev_hype.webp',
  './assets/cast/kev_neutral.webp',
  './assets/cast/kev_proud.webp',
  './assets/cast/kev_tease.webp',
  './assets/cast/kev_hype.webp',
  `./assets/rivals/big_dave.webp?${CACHE_TAG}`,
  `./assets/rivals/steady_eddie.webp?${CACHE_TAG}`,
  `./assets/rivals/nervy_nigel.webp?${CACHE_TAG}`,
  `./assets/rivals/treble_hunter.webp?${CACHE_TAG}`,
  `./assets/rivals/pub_shark.webp?${CACHE_TAG}`,
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Pre-cache resiliently so one slow/blocked asset never aborts SW install
    await Promise.allSettled(
      CORE_PRECACHE_URLS.map((url) =>
        fetch(url, { cache: 'reload' }).then((resp) => {
          if (resp && resp.ok) return cache.put(url, resp);
        }).catch(() => {})
      )
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((k) => k.startsWith('oche-light-') && k !== CACHE_NAME)
        .map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isThreeCdn = url.origin === 'https://cdn.jsdelivr.net' && url.pathname.includes('/three@0.160.0/');
  if (!isSameOrigin && !isThreeCdn) return;

  // HTML / page navigations: Network-first so online visits always pull latest push; offline boots from cache
  if (req.mode === 'navigate' || (isSameOrigin && (url.pathname.endsWith('/') || url.pathname.endsWith('.html')))) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await fetch(req, { cache: 'no-cache' });
        if (fresh && fresh.ok) {
          cache.put(req, fresh.clone()).catch(() => {});
          cache.put('./index.html', fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch (_) {
        const cached = await cache.match(req) || await cache.match('./index.html') || await cache.match('./');
        if (cached) return cached;
        return new Response('OCHE LIGHT is offline — reconnect once to cache the pub!', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
    })());
    return;
  }

  // Static app shell, modules, WebP art, MP3 voice clips & Three.js CDN: Cache-first + progressive runtime cache
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req);
    if (cached) return cached;
    try {
      const resp = await fetch(req);
      if (resp && resp.ok) {
        cache.put(req, resp.clone()).catch(() => {});
      }
      return resp;
    } catch (_) {
      // Fallback without query string if offline (e.g. cast/voice assets)
      if (isSameOrigin && url.search) {
        const noQuery = await cache.match(url.origin + url.pathname);
        if (noQuery) return noQuery;
      }
      return new Response('', { status: 504 });
    }
  })());
});
