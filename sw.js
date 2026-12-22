// Verhoog het nummer bij elke nieuwe versie van een ander bestand dan index.html.
const C = 'kh-1';
const FILES = ['./', 'zxing.min.js', 'outfit.woff2', 'figtree.woff2', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-mask.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
// Alleen eigen oude caches wissen: andere apps op hetzelfde adres blijven intact.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kh-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const page = async req => {
  const c = await caches.open(C), old = await c.match('./');
  const net = fetch(req, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put('./', r.clone()); return r; });
  if (!old) return net;
  net.catch(() => {});
  // Traag of geen internet: na 2,5 seconde de bewaarde versie.
  return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), new Promise(ok => setTimeout(() => ok(old), 2500))]);
};
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') return e.respondWith(page(e.request));
  e.respondWith(caches.open(C).then(c => c.match(e.request)).then(m => m || fetch(e.request)));
});
