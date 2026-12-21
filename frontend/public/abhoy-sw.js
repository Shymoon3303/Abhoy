/* ABHOY P2: only the reviewed offline notice and its reconnect script are cached. */
const CACHE_PREFIX = 'abhoy-offline-static-';
const CACHE_NAME = CACHE_PREFIX + 'v3';
const OFFLINE_URL = new URL('/pwa/offline-v2.html', self.location.origin).href;
const RECOVERY_URL = new URL('/pwa/offline-recovery-v2.js', self.location.origin).href;
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const PUBLIC_ROUTE = new RegExp('^/(?:hospitals(?:/'+UUID+')?|ambulances(?:/'+UUID+')?|hotlines)?/?$', 'i');

function isPublicNavigation(request) {
  const url = new URL(request.url);
  return request.method === 'GET' && request.mode === 'navigate' &&
    url.origin === self.location.origin && url.search === '' &&
    PUBLIC_ROUTE.test(url.pathname) && !url.pathname.includes('//') &&
    !request.headers.has('authorization');
}
function isRecoveryScript(request) {
  return request.method === 'GET' && request.url === RECOVERY_URL &&
    request.destination === 'script' && !request.headers.has('authorization');
}
async function loadReviewedAsset(url, contentType, marker) {
  const response = await fetch(url, {cache:'reload', credentials:'omit', redirect:'error'});
  if (!response.ok || !contentType.test(response.headers.get('content-type') || '') ||
      !(await response.clone().text()).includes(marker)) {
    throw new Error('Offline asset validation failed');
  }
  return response;
}
function unavailable() {
  return new Response('ABHOY: connection unavailable. No offline directory data is available. Seek nearby assistance if urgent.', {
    status:503, headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
  });
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // Validate both assets before opening the cache. Never cache app or API responses.
    const [html, script] = await Promise.all([
      loadReviewedAsset(OFFLINE_URL, /^text\/html(?:;|$)/i, '<!-- ABHOY_OFFLINE_STATIC_V2 -->'),
      loadReviewedAsset(RECOVERY_URL, /^(?:text|application)\/javascript(?:;|$)/i, '/* ABHOY_OFFLINE_RECOVERY_V2 */')
    ]);
    const cache = await caches.open(CACHE_NAME);
    await cache.put(OFFLINE_URL, html);
    await cache.put(RECOVERY_URL, script);
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (isRecoveryScript(event.request)) {
    event.respondWith((async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        const script = await cache.match(RECOVERY_URL);
        if (script) return script;
      } catch { /* A missing recovery script leaves the manual link available. */ }
      return unavailable();
    })());
    return;
  }
  if (!isPublicNavigation(event.request)) return;
  event.respondWith((async () => {
    try { return await fetch(event.request, {cache:'no-store'}); }
    catch {
      try {
        const cache = await caches.open(CACHE_NAME);
        const fallback = await cache.match(OFFLINE_URL);
        if (fallback) return fallback;
      } catch { /* Storage can be evicted or unavailable. */ }
      return unavailable();
    }
  })());
});
