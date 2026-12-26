/* 1206 Command Center service worker (v7.2).
   - The page shell (this site's own files) opens from the cache at once and is
     refreshed in the background, so the Home Screen app starts fast and offline.
   - A new VERSION re-downloads every shell file and replaces the old cache.
   - Data calls (Apps Script) and sign-in calls (Google / Firebase) are never cached.
   - push / notificationclick show the alerts the server sends (FCM data messages).
   Keep VERSION equal to PAGE_VERSION in index.html (the CSS check workflow tests it). */
const VERSION = '8.0.0';
// BUILD changes with every page change inside one version, so installed apps re-download the page (keep equal to PAGE_BUILD in index.html)
const BUILD = '2026-12-26a';
const CACHE = 'p1206-cmd-v' + VERSION + '-' + BUILD;
const SHELL = [
  './', './index.html', './manifest.json', './styles.css',
  './vendor/icons.js', './vendor/xlsx-lite.js', './vendor/firebase-app-compat.js', './vendor/firebase-auth-compat.js', './vendor/firebase-messaging-compat.js', './vendor/chart.umd.js',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-32.png', './icons/favicon-16.png'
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

/* Phase 3: push alerts. FCM sends { data: { title, body, url, tag } }. Only this site's own pages open on tap. */
function safeTarget(u) {
  try { const x = new URL(u || './', self.registration.scope); return x.origin === self.location.origin ? x.href : self.registration.scope; }
  catch (err) { return self.registration.scope; }
}
self.addEventListener('push', e => {
  let raw = {};
  try { raw = e.data ? e.data.json() : {}; } catch (err) { raw = { body: e.data ? e.data.text() : '' }; }
  const d = raw.data || raw.notification || raw;
  e.waitUntil(self.registration.showNotification(String(d.title || '1206 Command Center').slice(0, 80), {
    body: String(d.body || '').slice(0, 200), icon: './icons/icon-192.png', badge: './icons/icon-192.png',
    tag: d.tag ? String(d.tag).slice(0, 40) : undefined, data: { url: safeTarget(d.url) }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = safeTarget(e.notification.data && e.notification.data.url);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    // v7.16: an open app gets the link (tab or item) and opens it itself
    for (const c of list) if (c.url.startsWith(self.registration.scope)) { try { c.postMessage({ type: 'open', url: target }); } catch (err) {} return c.focus(); }
    return self.clients.openWindow(target);
  }));
});
