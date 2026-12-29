/* Keeps a full copy of the app on the device, so it opens without signal. With signal it opens the newest version. */
const BUILT = 'Dec 29, 2026, 12:31 PM';
const NAME = 'v2-cd91534bdb', FILES = ['./', 'icon.png'], LIBS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => /^(app|v2)-/.test(k) && k !== NAME);
  await Promise.all(old.map(k => caches.delete(k))); await self.clients.claim();
  /* The first version always showed its stored copy. Reload once so the new one appears by itself. The ?new makes it a real reload, because the address may end in #... */
  if (old.some(k => k.startsWith('app-'))) for (const c of await self.clients.matchAll({ type: 'window' })) { const u = new URL(c.url); u.search = '?new'; c.navigate(u.href).catch(() => { }); }
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  const own = u.origin === location.origin; if (!own && !LIBS.includes(u.hostname)) return;
  e.respondWith((async () => {
    const page = r.mode === 'navigate', c = await caches.open(own ? NAME : 'libs'), key = page ? './' : r, had = await c.match(key);
    const net = fetch(page ? new Request('./', { cache: 'no-cache' }) : r).then(a => { if (a.ok || a.type === 'opaque') c.put(key, a.clone()); return a; });
    if (!had) return net;
    if (own) e.waitUntil(net.catch(() => { })); else net.catch(() => { });
    if (!page || navigator.onLine === false) return had;
    return Promise.race([net.then(a => a.ok ? a : had, () => had), new Promise(ok => setTimeout(ok, 1500, had))]);
  })());
});
