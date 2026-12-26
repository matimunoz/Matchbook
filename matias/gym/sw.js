/* Permite abrir la página sin señal (en el gimnasio pasa).
   Primero intenta la red, así nunca se queda pegada una versión vieja.
   Si la red no contesta en 3 segundos (señal débil: la petición no falla,
   se queda colgada) o no hay conexión, usa la última copia guardada, y la
   respuesta de la red, si llega, igual actualiza la copia para la próxima.
   Las llamadas a la hoja (script.google.com) no pasan por acá. */
const CACHE = 'gym-v4';
const ESPERA = 3000;
const ARCHIVOS = ['/matias/gym/', '/matias/gym/ejercicios.js', '/matias/gym/rutinas.js', '/matias/gym/tecnica.js',
                  '/matias/gym/suplementos.js', '/matias/gym/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('gym-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  const red = fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  });
  e.waitUntil(red.catch(() => {}));

  const guardada = () => caches.match(e.request, { ignoreSearch: true })
    .then(r => r || (e.request.mode === 'navigate' ? caches.match('/matias/gym/') : undefined));

  e.respondWith(new Promise(resolve => {
    let listo = false;
    const dar = r => { if (!listo && r) { listo = true; resolve(r); } };
    const corte = setTimeout(() => guardada().then(dar), ESPERA);
    red.then(r => { clearTimeout(corte); dar(r); })
       .catch(() => { clearTimeout(corte); guardada().then(r => dar(r || Response.error())); });
  }));
});
