/* Keeps a full copy of the app on the device, so it opens without signal. A newer version is fetched in the background and used next time. */
const NAME = 'app-2bda538616', FILES = ['./', 'icon.png'], LIBS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('app-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  const own = u.origin === location.origin; if (!own && !LIBS.includes(u.hostname)) return;
  e.respondWith((async () => {
    const c = await caches.open(own ? NAME : 'libs'), key = r.mode === 'navigate' ? './' : r, had = await c.match(key);
    const net = fetch(r).then(a => { if (a.ok || a.type === 'opaque') c.put(key, a.clone()); return a; });
    if (had) { if (own) e.waitUntil(net.catch(() => { })); else net.catch(() => { }); return had; }
    return net;
  })());
});
