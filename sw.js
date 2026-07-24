/* Offline cache. Bump CACHE whenever index.html or items.js changes,
   otherwise the installed app keeps serving the old copy. */
const CACHE = 'ielts-drill-v4';
const FILES = ['./', './index.html', './manifest.webmanifest',
               './icon-192.png', './icon-512.png',
               './drills.js', './drills-listen.js',
               './content/passages.js', './content/ng.js', './content/fix.js',
               './content/para.js', './content/listen.js', './content/task1.js',
               './content/combine.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Network first so a redeploy is picked up, cache as the offline fallback. */
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
