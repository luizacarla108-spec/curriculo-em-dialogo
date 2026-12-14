/* Currículo em diálogo: cache restrito a esta instalação. */
const ROOT = new URL('./', self.location.href);
const PREFIX = 'curriculo-em-dialogo:' + ROOT.pathname + ':';
const VERSION = PREFIX + '08e5cfa34fa8a0';
const files = ["index.html", "manifest.webmanifest", "assets/caderno.pdf", "assets/Curriculo_em_Dialogo_Offline.html", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon.svg", "icons/maskable-192.png", "icons/maskable-512.png"].map(path => new URL(path, ROOT).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== ROOT.origin) return;
  url.search = ''; url.hash = '';
  const key = url.href === ROOT.href ? new URL('index.html', ROOT).href : url.href;
  if (!files.includes(key)) return;
  event.respondWith((async () => {
    const store = await caches.open(VERSION);
    if (key === files[0]) {
      try {
        const response = await fetch(req);
        if (response.ok && response.headers.get('content-type')?.includes('text/html')) return response;
      } catch {}
    }
    return (await store.match(key)) || fetch(req);
  })());
});
