// Offline support. The page is fetched fresh when online, so a new deploy shows up on the next visit.
const CACHE = 'nonogram-app-2', FONTS = 'nonogram-fonts';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('nonogram-') && k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).then(async r => {
      if (r.ok) await (await caches.open(CACHE)).put('./', r.clone());
      return r;
    }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(request).then(hit => hit || fetch(request)));
});
