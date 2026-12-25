/* Service worker mínimo: permite instalar y abrir la app sin conexión.
   - HTML, CSS y JS: red primero (para no quedarse con una versión vieja) y
     la copia en caché como respaldo si no hay conexión.
   - Iconos, fuentes e imágenes: caché primero, refrescando en segundo plano.
   - Recursos de otros orígenes (Google Fonts): se dejan pasar sin tocar. */
const CACHE = "cacharreo-v2";
const SHELL = [
  "./",
  "index.html",
  "css/style.css",
  "js/core.js",
  "js/app.js",
  "js/toys/scroll.js",
  "js/toys/pages.js",
  "js/toys/wheel.js",
  "js/toys/strings.js",
  "js/toys/balls.js",
  "js/toys/panel.js",
  "manifest.webmanifest",
  "icons/favicon.svg",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
  "favicon.ico"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   // fuentes y terceros: red directa

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put("index.html", copy));
          return res;
        })
        .catch(() => caches.match("index.html").then(r => r || caches.match("./")))
    );
    return;
  }

  const esCodigo = /\.(?:css|js|webmanifest)$/i.test(url.pathname);

  if (esCodigo) {
    e.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => {
      const red = fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || red;
    })
  );
});
