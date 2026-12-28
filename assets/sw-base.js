self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => Promise.all(BASICOS.map(u => c.add(u).catch(() => 0)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    // páginas y cambio de moneda: primero la red (lo más nuevo), si no hay conexión, lo guardado
    if (r.mode === 'navigate' || u.pathname.startsWith('/datos/') || u.pathname === '/assets/herr.js') return e.respondWith(fetch(r, { cache: 'no-cache' }).then(x => { const c = x.clone(); caches.open(VERSION).then(k => k.put(r, c)); return x; }).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match('/404.html'))));
    // código y librerías: lo guardado al momento
    // los archivos llevan ?v=versión: si cambia la versión, se descarga el nuevo
    return e.respondWith(caches.match(r).then(x => x || fetch(r).then(y => { const c = y.clone(); caches.open(VERSION).then(k => k.put(r, c)); return y; }).catch(() => caches.match(r, { ignoreSearch: true }))));
  }
  // fotos de portada y letras: se guardan al verlas
  if (/images\.unsplash\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host)) e.respondWith(caches.match(r).then(x => x || fetch(r).then(y => { const c = y.clone(); caches.open(VERSION).then(k => k.put(r, c)); return y; })));
});
