// Pliki aplikacji z pamięci telefonu (działa bez internetu). Dane idą do Supabase przez data.js, nie przez ten plik.
const V = 'silownia-20261214-214424';   // wgraj.py wpisuje tu datę wgrania: nowa wersja = nowy schowek
// cache: 'reload' = prosto z serwera, nie z pamięci przeglądarki (GitHub Pages trzyma pliki 10 min)
const FILES = ['./', 'index.html', 'pulpit.html', 'app.js', 'data.js', 'logic.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
