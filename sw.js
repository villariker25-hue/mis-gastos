// La app abre sin conexión. Red primero: con internet siempre se usa la versión nueva.
// Las apps de este dominio comparten las cachés: aquí solo se tocan las propias.
const PREFIJO = 'mis-gastos-';
const CACHE = PREFIJO + 'v1';
const ASSETS = ['.', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin && url.host !== 'www.gstatic.com') return;   // los datos nunca se cachean
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(m => m || c.match('index.html'))))
  );
});
