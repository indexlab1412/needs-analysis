// Service Worker for Financial Needs Analysis Pro (FNA Pro)
const CACHE_VERSION = "fna-pro-cache-v3";

const PRECACHE_RESOURCES = [
  "/",
  "/manifest.json",
  "/icon.svg"
];

// 1. Install: Precache core application shell and skip waiting immediately
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      return cache.addAll(PRECACHE_RESOURCES);
    })
  );
});

// 2. Activate: Clean up older cache versions and claim all clients immediately
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_VERSION) {
            return caches.delete(name);
          }
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// Allow clients to trigger skipWaiting on demand
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// 3. Fetch: Network-First for HTML/Navigation, Cache-First for static assets
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Skip non-GET requests and API routes (e.g. sync rooms)
  if (event.request.method !== "GET" || url.pathname.startsWith("/api/")) {
    return;
  }

  // HTML / Page Navigation & Next.js RSC / Data requests (Network-First with Cache Fallback)
  const isRscOrData =
    url.searchParams.has("_rsc") ||
    url.pathname.startsWith("/_next/data/") ||
    event.request.headers.get("rsc") === "1";

  if (
    event.request.mode === "navigate" ||
    isRscOrData ||
    event.request.headers.get("accept")?.includes("text/html")
  ) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_VERSION).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          const cachedResponse = await caches.match(event.request);
          if (cachedResponse) {
            return cachedResponse;
          }
          return caches.match("/");
        })
    );
    return;
  }

  // Next.js static chunks, stylesheets, images & icons (Stale-While-Revalidate)
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_VERSION).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
