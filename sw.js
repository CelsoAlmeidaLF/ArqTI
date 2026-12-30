// ArqTI: guarda o app no aparelho para abrir sem internet.
const CACHE = 'arqti-4.10.0';
// Produção (raiz) e homologação (/hom/) dividem o mesmo endereço: cada uma tem o seu cache, pelo escopo.
const ESCOPO = new URL(self.registration.scope).pathname, NOME = `stk:${CACHE}|${ESCOPO}`;
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-mascara-512.png', 'icone-180.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))));
/** Apaga as versões antigas deste endereço, e só dele. */
async function limpar() {
  for (const nome of await caches.keys()) {
    if (nome === NOME) continue;
    if (/^stk:arqti-/.test(nome)) { if (nome.endsWith('|' + ESCOPO)) await caches.delete(nome); continue; }
    if (!/^(arqti|systekna-3d)-/.test(nome)) continue;
    // caches das versões sem escopo no nome: saem só os arquivos desta pasta
    const c = await caches.open(nome);
    for (const r of await c.keys()) { const p = new URL(r.url).pathname; if (p.slice(0, p.lastIndexOf('/') + 1) === ESCOPO) await c.delete(r); }
    if (!(await c.keys()).length) await caches.delete(nome);
  }
}
self.addEventListener('activate', e => e.waitUntil(limpar().then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'atualizar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const navega = e.request.mode === 'navigate';
  // outra pasta dentro do escopo (a homologação, vista pela produção) não recebe a página daqui
  if (navega && !['', 'index.html'].includes(u.pathname.slice(ESCOPO.length))) return;
  e.respondWith(caches.open(NOME).then(c => c.match(navega ? 'index.html' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
