// Service worker Sailin'glish : cache des fichiers pour l'usage hors ligne.
// Stratégie réseau d'abord : les mises à jour arrivent sans changer CACHE_VERSION.
// L'incrémenter seulement pour purger l'ancien cache (fichiers renommés ou supprimés).
const CACHE_VERSION = 'sailinglish-v3';
const FONT_CACHE = 'sailinglish-fonts';
const APP_SHELL = [
  './',
  'index.html',
  'style.css',
  'js/utils.js',
  'js/data.js',
  'js/progress-merge.js',
  'js/storage.js',
  'js/speech.js',
  'js/coach.js',
  'js/dashboard.js',
  'js/lexicon.js',
  'js/app.js',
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
      // Ne jamais mettre en cache une réponse redirigée (ex. page de connexion d'un proxy)
      if (res.ok && !res.redirected) {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html')))
  );
});
