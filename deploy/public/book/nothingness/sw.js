// Retired. The book was renamed and moved from /book/nothingness/ to /book/barefoot/.
// Readers who installed it at the old path still have a service worker on /book/nothingness/ that
// answers from its cache. solo-publication 301s every /book/nothingness path to /book/barefoot except
// this file, which it keeps rewriting here, so the browser's update check picks it up: it drops the old
// caches, unregisters itself and sends any open window to the new address.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window' })) {
      client.navigate('https://publication.solo.engineer/book/barefoot/').catch(() => {});
    }
  })());
});
