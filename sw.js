const CACHE_VERSION = '0.3.2'; // Este valor será reemplazado automáticamente
const CACHE_NAME = `linkhub-cache-${CACHE_VERSION}`;

self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key.startsWith('linkhub-cache-') && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
  // Informar versión tras activar
  self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then(clients => {
    clients.forEach(c => c.postMessage({ type: 'SW_VERSION', version: CACHE_VERSION }));
  });
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  // No interceptar peticiones cross-origin (p. ej., Dropbox APIs)
  if (url.origin !== self.location.origin) {
    return; // dejar que el navegador gestione la solicitud
  }
  // No guardar en caché el retorno de OAuth (la URL contiene el código de autorización)
  if (url.searchParams.has('code')) {
    return;
  }
  event.respondWith(
    caches.open(CACHE_NAME).then(cache => {
      return cache.match(event.request).then(response => {
        return response || fetch(event.request).then(networkResponse => {
          if (event.request.method === 'GET' && networkResponse.ok) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        });
      });
    })
  );
});

// Canal de mensajes para consultar la versión del SW
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data && data.type === 'GET_SW_VERSION') {
    event.source && event.source.postMessage({ type: 'SW_VERSION', version: CACHE_VERSION });
  }
});
