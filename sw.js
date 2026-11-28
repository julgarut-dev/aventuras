// Guarda el juego para que abra sin conexión. Sube el número de versión si cambias el HTML y no se actualiza.
const CACHE = 'aventuras-v2';
const FILES = ['aventuras_julia_alex.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Primero la red (para recibir versiones nuevas); si no hay conexión, lo guardado. Las fuentes también se guardan.
  const own = new URL(e.request.url).origin === location.origin;
  // En los archivos del juego se pide siempre la versión más nueva al servidor, sin usar la copia del navegador.
  e.respondWith(fetch(own ? new Request(e.request.url, { cache: 'no-cache' }) : e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
