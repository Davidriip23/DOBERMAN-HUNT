const CACHE_NAME = 'doberman-hunt-v3.1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './favicon.ico',
  './favicon.png',
  './assets/logo_circular.webp',
  './assets/portada.webp',
  './assets/audio/atlas-bark.mp3',
  './assets/audio/atlas-happy.mp3',
  './assets/audio/duck-fall.mp3',
  './assets/audio/heartbeat.mp3',
  './assets/audio/minigun-loop.mp3',
  './assets/audio/minigun-spinup.mp3',
  './assets/audio/minigun-stop.mp3',
  './assets/audio/rpg-explosion.mp3',
  './assets/audio/rpg-flight.mp3',
  './assets/audio/rpg-launch.mp3'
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
