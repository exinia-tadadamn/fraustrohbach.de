// Akṣara service worker: hält die ganze App offline verfügbar (Flugmodus).
// Eigene Dateien: erst Netz (max. 3 s), sonst Cache. Schriften: Cache zuerst.
const CACHE = 'akshara-v6';
// Aufnahmen ändern sich nie (Dateiname = Hash) → eigener Cache, Cache zuerst
const AUDIO = 'akshara-audio';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/akshara.css',
  'fonts/tiro-deva.woff2',
  'fonts/noto-deva.woff2',
  'fonts/noto-deva-thin.woff2',
  'audio/index.json',
  'js/app.js',
  'js/audio.js',
  'js/buddy.js',
  'js/buecher.js',
  'js/content.js',
  'js/data/buecher.js',
  'js/data/gottheiten.js',
  'js/data/lexikon.js',
  'js/data/s1-3.js',
  'js/data/s4-5.js',
  'js/data/s6-7.js',
  'js/data/striche.js',
  'js/data/zeichen.js',
  'js/game.js',
  'js/grammatik.js',
  'js/karten.js',
  'js/lupe.js',
  'js/regen.js',
  'js/sanskrit.js',
  'js/schreiben.js',
  'js/schrift.js',
  'js/speech.js',
  'js/state.js',
  'js/sync.js',
  'js/ui.js',
  'js/wesen.js',
  'js/woerter.js',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  '../js/admin-nav.js',
  '../js/ex-login.js'
];
// www.gstatic.com: Firebase scripts for the admin check (website sign-in)
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('akshara-') && k !== CACHE && k !== AUDIO).map(k => caches.delete(k))))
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

  if (/\/audio\/[a-z0-9-]+\.bin$/.test(url.pathname)) {
    e.respondWith(caches.open(AUDIO).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) c.put(req, res.clone());
      return res;
    }))).catch(() => new Response('', { status: 504 })));
    return;
  }

  e.respondWith(
    // cache: 'no-cache' → beim Server nachfragen statt alte Kopie aus dem Browser-Cache
    Promise.race([fetch(req, { cache: 'no-cache' }), timeout(3000)]).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('index.html')))
  );
});
