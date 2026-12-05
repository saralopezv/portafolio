const CACHE_PREFIX = 'fresi-pwa-';
const SHELL_CACHE = `${CACHE_PREFIX}shell-v1`;
const ASSET_CACHE = `${CACHE_PREFIX}assets-v1`;
const STATIC_CDN_ORIGINS = new Set([
  'https://cdn.jsdelivr.net',
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com'
]);

const APP_SHELL = [
  './',
  './index.html',
  './sobre-mi.html',
  './servicios.html',
  './proyectos.html',
  './cuenta.html',
  './privacidad.html',
  './offline.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/main.js',
  './js/account.js',
  './js/supabase-config.js',
  './assets/logo.png',
  './assets/pwa-icon-192.png',
  './assets/pwa-icon-512.png',
  './assets/pwa-maskable-512.png',
  './assets/ILUSTRACIONES/KOI.jpeg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter((name) => name.startsWith(CACHE_PREFIX) && ![SHELL_CACHE, ASSET_CACHE].includes(name))
        .map((name) => caches.delete(name))
    );
    await self.clients.claim();
  })());
});

async function networkFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) {
      try { await cache.put(request, response.clone()); } catch { /* No bloquear la página si el almacenamiento está lleno. */ }
    }
    return response;
  } catch {
    const cached = await caches.match(request, { ignoreSearch: true });
    return cached || caches.match('./offline.html');
  }
}

async function cacheFirstAsset(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      try {
        const cache = await caches.open(ASSET_CACHE);
        await cache.put(request, response.clone());
      } catch { /* La carga en línea sigue funcionando aunque falle la caché. */ }
    }
    return response;
  } catch {
    return Response.error();
  }
}

async function staleWhileRevalidate(request) {
  const cached = await caches.match(request);
  const update = fetch(request).then(async (response) => {
    if (response.ok) {
      try {
        const cache = await caches.open(SHELL_CACHE);
        await cache.put(request, response.clone());
      } catch { /* No bloquear CSS/JS de red si no se puede actualizar caché. */ }
    }
    return response;
  }).catch(() => null);

  return cached || await update || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    // Solo guarda recursos estáticos del diseño; nunca intercepta ni cachea Supabase.
    if (STATIC_CDN_ORIGINS.has(url.origin) && ['style', 'script', 'font'].includes(request.destination)) {
      event.respondWith(staleWhileRevalidate(request));
    }
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }

  if (request.destination === 'image') {
    event.respondWith(cacheFirstAsset(request));
    return;
  }

  if (['style', 'script', 'font'].includes(request.destination) || url.pathname.endsWith('.webmanifest')) {
    event.respondWith(staleWhileRevalidate(request));
  }
});
