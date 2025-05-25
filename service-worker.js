const CACHE_NAME = 'customtools-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/css/style.css',
    '/js/app.js',
    '/js/map.js',
    '/js/timer.js',
    '/js/forms.js',
    '/js/sw-register.js',
    '/images/logo-192.png',
    '/images/logo-512.png',
    '/manifest.json',
    'https://unpkg.com/leaflet@1.7.1/dist/leaflet.js',
    'https://unpkg.com/leaflet@1.7.1/dist/leaflet.css'
];

// Install service worker
self.addEventListener('install', event => {
    console.log('Service Worker installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Service Worker: Caching files');
                return cache.addAll(ASSETS_TO_CACHE);
            })
            .then(() => self.skipWaiting())
    );
});

// Activate service worker
self.addEventListener('activate', event => {
    console.log('Service Worker activating...');
    
    // Remove old caches
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Clearing old cache', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch event
self.addEventListener('fetch', event => {
    console.log('Service Worker: Fetching', event.request.url);
    
    // Network with cache fallback strategy
    event.respondWith(
        fetch(event.request)
            .then(response => {
                // Clone the response
                const responseClone = response.clone();
                
                // Open cache
                caches.open(CACHE_NAME)
                    .then(cache => {
                        // Add response to cache
                        cache.put(event.request, responseClone);
                    });
                
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});

// Background sync
self.addEventListener('sync', event => {
    if (event.tag === 'sync-data') {
        console.log('Service Worker: Syncing data...');
        // Implement sync logic here
        // For example, sending stored offline form submissions
    }
});

// Push notifications
self.addEventListener('push', event => {
    const title = 'CustomTools';
    const options = {
        body: event.data ? event.data.text() : 'Nouvelle notification',
        icon: '/images/logo-192.png',
        badge: '/images/logo-192.png'
    };
    
    event.waitUntil(self.registration.showNotification(title, options));
}); 