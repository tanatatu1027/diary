const C = 'diary-v2';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(r => {
      if (r.ok && r.type === 'basic') {
        const cp = r.clone();
        e.waitUntil(caches.open(C).then(c => c.put(req, cp)).catch(() => {}));
      }
      return r;
    }).catch(() =>
      caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))
    )
  );
});
