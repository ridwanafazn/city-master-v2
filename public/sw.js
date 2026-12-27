// Opens the app without a connection. API and auth responses are never cached.
const CACHE = 'jymz-v1'
const SHELL = '/'
const MAX_ENTRIES = 150

const isStatic = (url) => /^\/(assets|fonts|icons)\//.test(url.pathname)
// A missing file comes back as index.html with status 200, so check the type too.
const isFile = (response) =>
  response.ok && !(response.headers.get('content-type') ?? '').includes('text/html')

async function fetchStatic(request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (isFile(response)) {
    await cache.put(request, response.clone())
    const keys = await cache.keys()
    const old = keys.filter((key) => isStatic(new URL(key.url)))
    await Promise.all(old.slice(0, Math.max(0, old.length - MAX_ENTRIES)).map((key) => cache.delete(key)))
  }
  return response
}

// Every page shares one cached shell. Page URLs can hold reset and share tokens, so they are never stored.
async function fetchPage(request) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) await cache.put(SHELL, response.clone())
    return response
  } catch (error) {
    const shell = await cache.match(SHELL)
    if (shell) return shell
    throw error
  }
}

async function install() {
  const cache = await caches.open(CACHE)
  const response = await fetch(SHELL, { cache: 'no-store' })
  if (!response.ok) throw new Error(`Shell ${response.status}`)
  const html = await response.clone().text()
  await cache.put(SHELL, response)
  const files = [...html.matchAll(/(?:src|href)="(\/(?:assets|fonts)\/[^"]+)"/g)].map((match) => match[1])
  await Promise.all([...new Set(files)].map((file) => fetchStatic(new Request(file))))
  await self.skipWaiting()
}

async function activate() {
  const names = await caches.keys()
  await Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)))
  await self.clients.claim()
}

self.addEventListener('install', (event) => event.waitUntil(install()))
self.addEventListener('activate', (event) => event.waitUntil(activate()))
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return
  if (event.request.mode === 'navigate') event.respondWith(fetchPage(event.request))
  else if (isStatic(url)) event.respondWith(fetchStatic(event.request))
})
