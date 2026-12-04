// Service worker de limpeza: a 1.x instalava um service worker com cache offline.
// Este arquivo o substitui, apaga os caches antigos e se desregistra, para que ninguém fique preso numa versão velha.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll())
      .then((clients) => clients.forEach((c) => c.navigate(c.url))),
  );
});
