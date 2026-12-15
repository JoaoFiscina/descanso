const CACHE = 'descanso-v4';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return res; }).catch(() => caches.match(e.request)));
});

// Reserva: se a página for suspensa, o service worker tenta avisar no fim do tempo.
let timer = null;
self.addEventListener('message', e => {
  const d = e.data || {};
  clearTimeout(timer);
  if (d.type === 'schedule' && d.ms > 0) {
    timer = setTimeout(() => {
      self.registration.showNotification('⏱ Acabou!', {
        body: 'Descanso acabou. Bora pra próxima série! 💪',
        tag: 'descanso', renotify: true, requireInteraction: true, silent: false,
        vibrate: [300, 120, 300, 120, 500], icon: 'icon-192.png', badge: 'icon-192.png'
      });
    }, d.ms);
    e.waitUntil && e.waitUntil(new Promise(r => setTimeout(r, Math.min(d.ms + 500, 25000))));
  }
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs =>
    cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
