/* 1206 Command Center service worker (v7.0).
   Caches the page itself and the pinned library files only. Data calls
   (Apps Script) and sign-in calls (Google / Firebase) are never cached. */
const CACHE = 'p1206-cmd-v7.0.1';
const ASSETS = ['./', './index.html', './manifest.json'];
const LIB_HOSTS = ['cdn.tailwindcss.com', 'cdn.jsdelivr.net', 'unpkg.com'];
const LIB_PATHS = [/^https:\/\/www\.gstatic\.com\/firebasejs\//];

function cacheable(url) {
  if (url.origin === self.location.origin) return true;
  if (LIB_HOSTS.includes(url.hostname)) return true;
  return LIB_PATHS.some(re => re.test(url.href));
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (!cacheable(url)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => caches.match(e.request)));
});
