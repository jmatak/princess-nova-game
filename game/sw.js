// Princess Nova lightweight PWA service worker.
// Enables mobile app installation and offline play while keeping code updates fresh.

const CACHE_NAME = 'princess-nova-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './story.js',
  './art.js',
  './game.js',
  './audio.js',
  './ui.js',
  './manifest.webmanifest',
  './favicon.svg',
  './icon-192.png',
  './icon-512.png',
  './nova.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isCacheable = res => res && res.ok && res.type === 'basic';

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigations & code/manifest: network-first so updates arrive immediately, offline fallback to cache.
  if (req.mode === 'navigate' || /\.(?:html|js|css|webmanifest)$/i.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (isCacheable(res)) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req.mode === 'navigate' ? './' : req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req.mode === 'navigate' ? './' : req).then(hit => hit || caches.match('./index.html') || Response.error()))
    );
    return;
  }

  // Static art & icons: cache-first, populating cache on miss for offline play.
  if (/\.(?:jpg|jpeg|webp|png|svg|ico)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (isCacheable(res)) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
        }
        return res;
      }))
    );
  }
});
