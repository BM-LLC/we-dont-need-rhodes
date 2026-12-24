// clipER moved to /cliper/. This retires the old copy's offline helper and its saved files.
// It only removes caches that start with "cliper-"; the new address uses "bm-cliper-".
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith("cliper-")).map(x => caches.delete(x))))
  .then(() => self.registration.unregister())));
