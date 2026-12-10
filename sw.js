/* Offline support: the app files are cached so the scanner works without signal.
   Change VERSION when you update any file, so phones pick up the new version. */
const VERSION = 'cc-scanner-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './xlsx.full.min.js', './zxing.min.js',
               './icon-192.png', './icon-512.png', './maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate'){
    // the page itself: newest from GitHub when online, cached copy when offline
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok){ const copy = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); }
      return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // libraries and icons: cache first
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request)));
});
