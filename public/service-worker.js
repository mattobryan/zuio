// public/service-worker.js
// ─────────────────────────────────────────────────────────────────────────────
// Service Worker for ZUIO PWA
// Enables offline functionality and app instalability
// ─────────────────────────────────────────────────────────────────────────────

const CACHE_NAME = 'zuio-v1'

// Assets to cache immediately
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
]

// Install: cache static assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('📦 Caching static assets...')
        return cache.addAll(STATIC_ASSETS).catch(() => {
          // Some assets might not exist yet, that's okay
          console.log('⚠️ Some assets not found, continuing...')
        })
      })
      .then(() => self.skipWaiting())
  )
})

// Activate: clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Deleting old cache:', cacheName)
            return caches.delete(cacheName)
          }
        })
      )
    }).then(() => self.clients.claim())
  )
})

// Fetch: serve from cache, fallback to network
self.addEventListener('fetch', event => {
  // Skip cross-origin and non-GET requests
  if (!event.request.url.startsWith(self.location.origin) || event.request.method !== 'GET') {
    return
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached response if available
        if (response) {
          return response
        }

        // Otherwise fetch from network
        return fetch(event.request)
          .then(response => {
            // Don't cache non-successful responses
            if (!response || response.status !== 200 || response.type === 'error') {
              return response
            }

            // Cache successful responses for future use
            const responseToCache = response.clone()
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache)
              })

            return response
          })
          .catch(() => {
            // Offline fallback: return a friendly message
            if (event.request.destination === 'document') {
              return new Response(
                '📴 You are offline. Some features may not work. Try again when reconnected.',
                { status: 200, statusText: 'OK', headers: new Headers({ 'Content-Type': 'text/plain' }) }
              )
            }
          })
      })
  )
})
