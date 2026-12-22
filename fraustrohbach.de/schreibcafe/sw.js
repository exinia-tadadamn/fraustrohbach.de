// Café Katzmos service worker: hält die App offline verfügbar.
// Eigene Dateien: erst Netz (max. 3 s), sonst Cache. Schriften und Firebase-Skripte: Cache zuerst.
const CACHE = 'schreibcafe-v2';
const SPELL = 'katzmos-spell-v1';
const SHELL = ['./', 'index.html', 'baum.html', 'manifest.webmanifest', 'css/cafe.css', 'js/app.js', 'js/baum.js', 'js/katzen.js', 'js/prompts.js', 'js/rechtschreibung.js', 'js/spell-worker.js', 'js/speicher.js', 'js/tipps.js', 'js/woerter.js', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', '../js/admin-nav.js', '../js/ex-login.js'];
const FREMD = ['fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('schreibcafe-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const merken = (req, res) => { if (res.ok || res.type === 'opaque') { const kopie = res.clone(); caches.open(CACHE).then(c => c.put(req, kopie)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (FREMD.includes(url.hostname)) { e.respondWith(caches.match(req).then(da => da || fetch(req).then(res => merken(req, res))).catch(() => new Response('', { status: 504 }))); return; }
  if (url.origin !== location.origin) return;
  // Wörterbücher (zusammen rund 9 MB) ändern sich praktisch nie: eigener Cache, Cache zuerst
  if (url.pathname.includes('/schreibcafe/spell/')) { e.respondWith(caches.open(SPELL).then(c => c.match(req).then(da => da || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; })))); return; }
  e.respondWith(Promise.race([fetch(req), new Promise((_, nein) => setTimeout(nein, 3000))]).then(res => merken(req, res))
    .catch(() => caches.match(req, { ignoreSearch: true }).then(da => da || (req.mode === 'navigate' ? caches.match('index.html') : new Response('', { status: 504 })))));
});
