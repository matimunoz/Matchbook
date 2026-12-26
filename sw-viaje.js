/* Permite abrir el viaje sin señal, y el hub (/alyn/) para poder llegar a él.
   Está en la raíz porque así un mismo archivo sirve para las dos carpetas.
   Primero intenta la red, así no queda pegada una versión vieja. Si no
   contesta en 3 segundos o no hay conexión, usa la última copia guardada.
   Solo toca los archivos de esta lista: lo demás, incluidas las llamadas a
   la hoja, sigue directo a la red. Si se agrega un archivo o se saca, hay
   que cambiar también el número de CACHE. */
const CACHE = 'viaje-v1';
const ESPERA = 3000;
const ARCHIVOS = ['/viaje/', '/viaje/itinerario.js', '/viaje/listas.js',
                  '/alyn/', '/alyn/volver.js', '/alyn/manifest.json', '/alyn/icons/icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

// Solo borra copias viejas propias: matias/gym guarda las suyas en el mismo sitio
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('viaje-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const ruta = url.pathname.replace(/index\.html$/, '');
  if (e.request.method !== 'GET' || url.origin !== location.origin || !ARCHIVOS.includes(ruta)) return;

  const red = fetch(e.request).then(async r => {
    if (r.ok && !r.redirected) {
      const copia = r.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(ruta, copia)).catch(() => {}));
    }
    return r;
  });
  e.waitUntil(red.catch(() => {}));
  const guardada = () => caches.open(CACHE).then(c => c.match(ruta));

  e.respondWith(new Promise(resolve => {
    const corte = setTimeout(() => guardada().then(r => { if (r) resolve(r); }), ESPERA);
    red.then(r => { clearTimeout(corte); resolve(r); })
       .catch(() => { clearTimeout(corte); guardada().then(r => resolve(r || Response.error())); });
  }));
});
