// ArqTI: guarda o app no aparelho para abrir sem internet.
const CACHE = 'arqti-4.7.4';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-mascara-512.png', 'icone-180.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(
  // apaga só as versões antigas deste app: outros apps podem usar o mesmo endereço
  caches.keys().then(k => Promise.all(k.filter(n => /^(arqti|systekna-3d)-/.test(n) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())
));
self.addEventListener('message', e => { if (e.data === 'atualizar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const alvo = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(alvo, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
