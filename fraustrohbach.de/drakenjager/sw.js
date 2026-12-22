// Drakenjager service worker: hält die ganze App offline verfügbar (Flugmodus).
// Eigene Dateien: erst Netz (max. 3 s), sonst Cache. Schriften: Cache zuerst.
const CACHE = 'drakenjager-v29';
// Aufnahmen ändern sich nie (Dateiname = Hash) → eigener Cache, Cache zuerst
const AUDIO = 'drakenjager-audio';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/drakenjager.css',
  'js/app.js', 'js/ui.js', 'js/game.js', 'js/state.js', 'js/speech.js', 'js/lesen.js', 'js/avatar.js', 'js/content.js', 'js/sync.js', 'js/karten.js', 'js/verben.js', 'js/wortschatz.js', 'js/verbtrainer.js', 'js/regeln.js', 'js/jetpack.js', 'js/buddy.js', 'js/wortcheck.js', 'js/audio.js', 'audio/index.json', 'js/data/verbs.js', 'js/data/woorden.js', 'js/data/lexikon.js',
  'js/data/a0.js', 'js/data/a1.js', 'js/data/a2.js', 'js/data/b1.js', 'js/data/b2c1.js', 'js/data/b2c1-mehr.js', 'js/data/gespraeche.js', 'js/data/werkstatt.js', 'js/data/medien.js', 'js/kitspiel.js', 'js/data/phrases.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  '../js/admin-nav.js'
];
// www.gstatic.com: Firebase scripts for the admin check (website sign-in)
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('drakenjager-') && k !== CACHE && k !== AUDIO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (FONT_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return res;
    }).catch(() => new Response('', { status: 504 }))));
    return;
  }
  if (url.origin !== location.origin) return;

  if (/\/audio\/[a-z0-9]+\.mp3$/.test(url.pathname)) {
    e.respondWith(caches.open(AUDIO).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) c.put(req, res.clone());
      return res;
    }))).catch(() => new Response('', { status: 504 })));
    return;
  }

  e.respondWith(
    // cache: 'no-cache' → beim Server nachfragen statt alte Kopie aus dem Browser-Cache (sonst bis zu 1 h veraltet)
    Promise.race([fetch(req, { cache: 'no-cache' }), timeout(3000)]).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('index.html')))
  );
});
