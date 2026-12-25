// يخلي التطبيق يفتح بدون نت: ياخذ النسخة الجديدة إذا فيه نت، وإلا المحفوظة
const CACHE = 'mahami-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('mahami-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), page = e.request.mode === 'navigate', key = page ? './' : e.request;
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(key, r.clone()); return r; });
    const slow = new Promise((_, no) => setTimeout(no, 4000));
    try { return await Promise.race([net, slow]); }
    catch { net.catch(() => {}); return (await cache.match(key)) || net; }
  })());
});
