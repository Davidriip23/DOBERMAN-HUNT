const CACHE_NAME = 'doberman-hunt-v3.0';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './favicon.ico',
  './favicon.png',
  './assets/logo_circular.png',
  './assets/portada.png',
  './assets/audio/atlas-bark.wav',
  './assets/audio/atlas-happy.wav',
  './assets/audio/duck-fall.wav',
  './assets/audio/heartbeat.wav',
  './assets/audio/minigun-loop.wav',
  './assets/audio/minigun-spinup.wav',
  './assets/audio/minigun-stop.wav',
  './assets/audio/rpg-explosion.wav',
  './assets/audio/rpg-flight.wav',
  './assets/audio/rpg-launch.wav'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS_TO_CACHE).catch(err => console.warn('Cache warning:', err));
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url;

  // Network-first para HTML / navegación para recibir siempre la versión más reciente
  if (event.request.mode === 'navigate' || url.endsWith('index.html') || url === location.origin + '/') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.status === 200) {
            const respClone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, respClone));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first con fallback a red para assets estáticos
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request).then(response => {
        if (response && response.status === 200 && response.type === 'basic') {
          const respClone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, respClone));
        }
        return response;
      });
    })
  );
});
