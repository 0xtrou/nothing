// Retired. The book moved from opensource.solo.engineer/nothing/ to publication.solo.engineer/book/nothingness/.
// Readers who installed the old app still have a service worker on /nothing/ that answers from its cache.
// The solo-opensource index keeps rewriting /nothing/sw.js here (every other /nothing path is a 301), so the
// browser's update check picks up this file: it drops the old caches, unregisters itself and sends any open
// window to the new address. Keep it until nobody is left on the old scope; it costs nothing.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window' })) {
      client.navigate('https://publication.solo.engineer/book/nothingness/').catch(() => {});
    }
  })());
});
