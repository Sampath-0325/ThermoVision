/* ============================================
   ThermoVision — Service Worker
   Offline caching for PWA support
   ============================================ */

const CACHE_NAME = "thermovision-v1";

const ASSETS = [
    "/index.html",
    "/css/style.css",
    "/css/animations.css",
    "/css/themes.css",
    "/js/app.js",
    "/js/converter.js",
    "/js/thermometer.js",
    "/js/insights.js",
    "/js/themeEngine.js",
    "/js/history.js",
    "/js/chart.js",
    "/js/speech.js",
    "/manifest.json"
];

// Install — cache assets
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS);
        })
    );
    self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            );
        })
    );
    self.clients.claim();
});

// Fetch — network-first strategy with cache fallback
self.addEventListener("fetch", (event) => {
    // Skip non-GET requests and CDN resources
    if (event.request.method !== "GET") return;

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // Clone and cache fresh response
                const clone = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, clone);
                });
                return response;
            })
            .catch(() => {
                // Fallback to cache
                return caches.match(event.request);
            })
    );
});
