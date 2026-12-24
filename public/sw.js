const CACHE_NAME = 'opensid-hub-v1';
const PRECACHE_URLS = ['/offline.html', '/icons/icon-192.png', '/favicon.png'];
const BYPASS_PREFIXES = ['/admin', '/login', '/logout', '/layanan-mandiri', '/pesan-wa'];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then((cache) => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE_NAME)
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    // Jangan pernah cache request Inertia XHR atau rute autentikasi/dinamis
    if (request.headers.get('X-Inertia')) return;
    if (BYPASS_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return;

    // Cache-first khusus untuk aset statis ber-hash dan ikon PWA
    if (url.pathname.startsWith('/build/assets/') || url.pathname.startsWith('/icons/')) {
        event.respondWith(
            caches.match(request).then(
                (cached) =>
                    cached ||
                    fetch(request).then((response) => {
                        if (response.ok && response.type === 'basic') {
                            const copy = response.clone();
                            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                        }
                        return response;
                    }),
            ),
        );
        return;
    }

    // Navigasi HTML selalu lewat jaringan agar token CSRF & sesi tetap segar
    if (request.mode === 'navigate') {
        event.respondWith(fetch(request).catch(() => caches.match('/offline.html')));
    }
});
