/* Permite abrir la página sin señal (en el gimnasio pasa).
   Primero intenta la red, así nunca se queda pegada una versión vieja;
   si no hay conexión, usa la última copia guardada. Las llamadas a la
   hoja (script.google.com) no pasan por acá. */
const CACHE = 'gym-v2';
const ARCHIVOS = ['/matias/gym/', '/matias/gym/ejercicios.js', '/matias/gym/rutinas.js', '/matias/gym/tecnica.js', '/matias/gym/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })
        .then(r => r || caches.match('/matias/gym/')))
  );
});
