/* Daybook service worker: network first, with an offline copy.
   Online: always loads the newest files from the site and refreshes the saved copy.
   Offline (airplane mode, no signal): opens the last saved copy so the app still works. */
var V = 'daybook-1798852669';
var CACHE = 'daybook-offline';
var SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest'];
var isUpd = false;
self.addEventListener('install', function (e) {
  isUpd = !!self.registration.active;
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return fetch(u, { cache: 'no-store' }).then(function (r) { if (r && r.ok) return c.put(u, r); }).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }).then(function () {
    if (!isUpd) return;
    return self.clients.matchAll({ type: 'window' }).then(function (cs) {
      cs.forEach(function (c) { c.postMessage({ type: 'updated' }); });
    });
  }));
});
function fromCache(req) {
  return caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (m) {
      if (m) return m;
      if (req.mode === 'navigate') return c.match('index.html').then(function (x) { return x || c.match('./'); });
    });
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(new Promise(function (resolve) {
    var done = false;
    var timer = setTimeout(function () {
      /* very slow connection: show the saved copy instead of waiting */
      fromCache(req).then(function (m) { if (m && !done) { done = true; resolve(m); } });
    }, 4000);
    fetch(req, { cache: 'no-store' }).then(function (r) {
      clearTimeout(timer);
      if (r && r.ok && !done) {
        done = true;
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        resolve(r);
      } else if (!done) {
        done = true;
        fromCache(req).then(function (m) { resolve(m || r); });
      } else if (r && r.ok) {
        var cp = r.clone();
        caches.open(CACHE).then(function (c) { c.put(req, cp); }).catch(function () {});
      }
    }).catch(function () {
      clearTimeout(timer);
      if (done) return;
      fromCache(req).then(function (m) { done = true; resolve(m || Response.error()); });
    });
  }));
});
