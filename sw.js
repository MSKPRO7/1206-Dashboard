/* 1206 Command Center service worker (v7.1).
   - The page shell (this site's own files) opens from the cache at once and is
     refreshed in the background, so the Home Screen app starts fast and offline.
   - A new VERSION re-downloads every shell file and replaces the old cache.
   - Data calls (Apps Script) and sign-in calls (Google / Firebase) are never cached.
   - push / notificationclick are ready for Phase 3 (nothing subscribes yet).
   Keep VERSION equal to PAGE_VERSION in index.html (the CSS check workflow tests it). */
const VERSION = '7.1.0';
const CACHE = 'p1206-cmd-v' + VERSION;
const SHELL = [
  './', './index.html', './manifest.json', './styles.css',
  './vendor/icons.js', './vendor/firebase-app-compat.js', './vendor/firebase-auth-compat.js', './vendor/chart.umd.js',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('p1206-cmd-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;     // Apps Script, Google sign-in: straight to the network
  if (url.pathname.endsWith('/sw.js')) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(key, { ignoreSearch: req.mode === 'navigate' });
    const update = fetch(req).then(res => {
      if (res.ok) cache.put(key, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(update); return hit; }
    const res = await update;
    return res || new Response('Offline and not cached yet. Open the page once while online.', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }));
});

/* Phase 3: push alerts. */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || '1206 Command Center', {
    body: d.body || '', icon: './icons/icon-192.png', badge: './icons/icon-192.png', data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.startsWith(self.registration.scope)) { c.focus(); return; }
    return self.clients.openWindow(target);
  }));
});
