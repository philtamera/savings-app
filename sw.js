// Offline support. Pages load from the network when online, so updates show right away,
// and fall back to the cached copy when there's no signal.
const CACHE = 'savings-v5';
const FILES = ['./', './index.html', './manifest.webmanifest', './manifest.webmanifest?v=4',
  './icons/v2/icon-192.png', './icons/v2/icon-512.png', './icons/v2/maskable-512.png',
  './icons/v2/apple-touch-icon.png', './icons/v2/favicon-64.png', './icons/v2/logo.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })
      .then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
