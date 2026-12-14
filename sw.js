// Guarda la app para que funcione sin internet. No toca tus datos.
const CACHE = 'alexhs-v3';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'exercises.js', 'figures.js', 'fit.js', 'manifest.json', 'img/icon-180.png', 'img/icon-192.png', 'img/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Red primero (para recibir actualizaciones), caché si no hay internet
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
