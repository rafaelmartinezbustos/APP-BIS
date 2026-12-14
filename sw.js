/* Service worker: guarda la app en el dispositivo para que funcione sin cobertura.
   Si cambias algún archivo, sube el número de VERSION para que los móviles se actualicen. */
const VERSION = 'bis-survey-v1';
const ASSETS = ["./", "index.html", "styles.css", "app.js", "i18n.js", "manifest.webmanifest",
  "lib/jspdf.umd.min.js", "lib/jszip.min.js", "img/logo.png", "img/logo-pdf.png", "img/logo-white.png",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png",
  "img/help/c-chamber.jpg","img/help/c-plate.jpg","img/help/t-depth.jpg","img/help/t-forming.jpg","img/help/t-heat1.jpg","img/help/t-heat2.jpg","img/help/t-heat3.jpg","img/help/t-heat4.jpg","img/help/t-heat5.jpg","img/help/t-index.jpg","img/help/t-plate.jpg","img/help/t-upper.jpg","img/help/t-width.jpg"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
