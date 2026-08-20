const CACHE_NAME = "paynova-v1";

const STATIC_ASSETS = [
  "/",
  "/login",
  "/icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }),
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter(
            (cacheName) =>
              cacheName !== CACHE_NAME,
          )
          .map((cacheName) =>
            caches.delete(cacheName),
          ),
      );
    }),
  );

  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  const requestURL = new URL(
    event.request.url,
  );

  if (requestURL.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (
          response.ok &&
          response.type === "basic"
        ) {
          const responseClone =
            response.clone();

          caches.open(CACHE_NAME).then(
            (cache) => {
              cache.put(
                event.request,
                responseClone,
              );
            },
          );
        }

        return response;
      })
      .catch(() =>
        caches.match(event.request),
      ),
  );
});