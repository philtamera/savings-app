// Offline support. Pages load from the network when online, so updates show right away,
// and fall back to the cached copy when there's no signal.
const CACHE = 'savings-v6';
const RCACHE = 'savings-reminders'; // bill reminders written by the app (kept across updates)
const FILES = ['./', './index.html', './manifest.webmanifest', './manifest.webmanifest?v=4',
  './icons/v2/icon-192.png', './icons/v2/icon-512.png', './icons/v2/maskable-512.png',
  './icons/v2/apple-touch-icon.png', './icons/v2/favicon-64.png', './icons/v2/logo.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== RCACHE).map(k => caches.delete(k))))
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

/* ---------- Bill reminders (best effort: Chrome decides when background checks run) ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
async function checkDues() {
  const c = await caches.open(RCACHE);
  const r = await c.match('./__reminders.json'); if (!r) return 0;
  const data = await r.json(); if (data.off) return 0;
  const sentRes = await c.match('./__sent.json'); const sent = sentRes ? await sentRes.json() : {};
  const now = new Date(), today = ymd(now), tomorrow = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  let n = 0;
  for (const it of data.items || []) {
    const when = it.date === today ? 'today' : it.date === tomorrow ? 'tomorrow' : null;
    if (!when) continue;
    const key = `${it.key}|${when}`; if (sent[key]) continue;
    await self.registration.showNotification(when === 'today' ? `📌 Due today: ${it.name}` : `⏰ Due tomorrow: ${it.name}`, {
      body: `${it.amountText} · tap to open your budget`, tag: key, icon: 'icons/v2/icon-192.png', data: { url: './' }
    });
    sent[key] = Date.now(); n++;
  }
  const cutoff = Date.now() - 45 * 864e5; // forget old ones
  for (const k of Object.keys(sent)) if (sent[k] < cutoff) delete sent[k];
  await c.put('./__sent.json', new Response(JSON.stringify(sent), { headers: { 'Content-Type': 'application/json' } }));
  return n;
}
self.addEventListener('periodicsync', e => { if (e.tag === 'dues-check') e.waitUntil(checkDues()); });
self.addEventListener('message', e => {
  if (e.data === 'check-dues') e.waitUntil(checkDues());
  if (e.data === 'test-notify') e.waitUntil(self.registration.showNotification('🔔 Savings Tracker', {
    body: 'Notifications are working. You’ll get bill reminders when your phone allows a background check.',
    tag: 'test', icon: 'icons/v2/icon-192.png', data: { url: './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow(e.notification.data?.url || './');
  }));
});
