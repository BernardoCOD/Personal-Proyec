// Service worker de Nutri.
// - Archivos de Next (_next/static): primero caché (su nombre cambia en cada versión).
// - Íconos: primero internet, caché solo sin conexión.
// - Páginas: siempre de la red (los datos son personales y cambian);
//   sin conexión se muestra /offline.html.
const VERSION = 'nutri-v6'
const OFFLINE = '/offline.html'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll([OFFLINE, '/icons/nutri-v2-192.png'])))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k)))),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.match(OFFLINE)))
    return
  }

  // Íconos: primero internet (pueden cambiar con el mismo nombre); la copia solo sin conexión.
  if (url.pathname.startsWith('/icons/')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copia = res.clone()
            caches.open(VERSION).then((c) => c.put(req, copia))
          }
          return res
        })
        .catch(() => caches.match(req)),
    )
    return
  }

  // Archivos de Next con nombre único por versión: primero la copia guardada.
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(req).then(
        (enCache) =>
          enCache ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copia = res.clone()
              caches.open(VERSION).then((c) => c.put(req, copia))
            }
            return res
          }),
      ),
    )
  }
})
