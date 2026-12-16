// Service worker Sailin'glish : cache des fichiers pour l'usage hors ligne.
// Incrémenter CACHE_VERSION à chaque modification des fichiers de l'appli.
const CACHE_VERSION = 'sailinglish-v2';
const FONT_CACHE = 'sailinglish-fonts';
const APP_SHELL = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'progress-merge.js',
  'manifest.webmanifest',
  'logo-sailinglish.png',
  'favicon.ico',
  'favicon-32x32.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE_VERSION && k !== FONT_CACHE).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Polices Google : cache d'abord (elles ne changent pas)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) => cache.match(req).then((hit) => hit || fetch(req).then((res) => {
        cache.put(req, res.clone());
        return res;
      })))
    );
    return;
  }

  if (url.origin !== self.location.origin) return;
  // L'API de synchro ne passe jamais par le cache
  if (url.pathname.includes('/api/')) return;

  // Fichiers de l'appli : réseau d'abord (mises à jour immédiates), cache si hors ligne
  event.respondWith(
    fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html')))
  );
});
