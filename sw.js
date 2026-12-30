// Daily logger - service worker: lets the app open with no signal.
// Page: newest from the network, saved copy if offline. Other files: saved copy first.
// It never sees your answers; those are in the page's own storage.
const CACHE_VERSION = 'v261230.001';   // keep in step with APP_VERSION in index.html
const CACHE_NAME = 'daily-logger-' + CACHE_VERSION;
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const ROOT = new URL('.', self.location).href;

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('daily-logger-') && k !== CACHE_NAME).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(ROOT)) return;
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request, { cache:'no-cache' }).catch(() => caches.match('./')));
  else e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
