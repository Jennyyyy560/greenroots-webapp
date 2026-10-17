// GreenRoots service worker (BR F.1 Offline support)
// A service worker sits between the page and the network. After the first visit it keeps
// copies of the app files and data, so pages still open when the volunteer has no signal.
// Bump the version whenever this file's caching rules change, so old caches are removed.
const CACHE = 'greenroots-v2'
// Servers may send "Vary: Origin". Our files are the same for every origin, so ignore it,
// otherwise a file saved during install wouldn't match the page's later request for it.
const MATCH = { ignoreVary: true }

// 1. Install: save the page shell AND the main JS/CSS it needs straight away.
// The first page load downloads those files before this worker is running, so they would
// otherwise never be cached and an offline refresh would show a blank page.
self.addEventListener('install', (event) => {
  event.waitUntil(precacheAppShell())
  self.skipWaiting() // activate the new version without waiting for old tabs to close
})

async function precacheAppShell() {
  const cache = await caches.open(CACHE)
  const response = await fetch('/index.html', { cache: 'no-cache' })
  const html = await response.clone().text()
  // Find the built files that index.html links to, e.g. /assets/index-Ab12Cd.js
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
  await cache.put('/index.html', response)
  await cache.addAll(['/favicon.ico', ...assets])
}

// 2. Activate: delete caches from older versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

// 3. Fetch: choose a strategy for each kind of request
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Only handle our own GET requests. Firebase, Mapbox etc. go straight to the network,
  // so logins, bookings and emails are never served from an old copy.
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    // Pages: try the network first so users get the latest version.
    // Offline -> fall back to the cached index.html and let Vue Router show the page.
    event.respondWith(networkFirst(request, '/index.html'))
  } else if (url.pathname.startsWith('/assets/')) {
    // Built JS/CSS files have a content hash in their name, so they never change: cache first
    event.respondWith(cacheFirst(request))
  } else if (url.pathname.startsWith('/data/')) {
    // JSON data: answer instantly from the cache, then refresh it in the background
    event.respondWith(staleWhileRevalidate(event, request))
  }
})

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(fallbackUrl, response.clone())
    return response
  } catch {
    return (await cache.match(fallbackUrl, MATCH)) || Response.error()
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request, MATCH)
  if (cached) return cached
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(request, response.clone())
    return response
  } catch {
    // Offline and this file was never cached (e.g. a page you haven't opened yet)
    return Response.error()
  }
}

async function staleWhileRevalidate(event, request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request, MATCH)
  const refresh = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone())
      return response
    })
    .catch(() => cached)
  // Keep the worker alive until the background refresh has finished
  event.waitUntil(refresh)
  return cached || refresh
}
