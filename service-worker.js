var CACHE_NOME = 'agenda-treinamentos-v2';
var ARQUIVOS = [
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'treinamento-01-via-instrutora.html',
  'treinamento-01-via-instrutora.pdf',
  'treinamento-01-via-participante.html',
  'treinamento-01-via-participante.pdf',
  'treinamento-02-via-instrutora.html',
  'treinamento-02-via-instrutora.pdf',
  'treinamento-02-via-participante.html',
  'treinamento-02-via-participante.pdf',
  'treinamento-03-via-instrutora.html',
  'treinamento-03-via-instrutora.pdf',
  'treinamento-03-via-participante.html',
  'treinamento-03-via-participante.pdf',
  'treinamento-04-via-instrutora.html',
  'treinamento-04-via-instrutora.pdf',
  'treinamento-04-via-participante.html',
  'treinamento-04-via-participante.pdf',
  'plano-vitrines.html',
  'plano-vitrines.pdf',
  'relatorio-visita.html',
  'relatorio-visita.pdf'
];

self.addEventListener('install', function (ev) {
  ev.waitUntil(
    caches.open(CACHE_NOME).then(function (cache) {
      return cache.addAll(ARQUIVOS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(
        nomes.filter(function (n) { return n !== CACHE_NOME; })
          .map(function (n) { return caches.delete(n); })
      );
    })
  );
  self.clients.claim();
});

// Tenta buscar a versão mais nova na internet primeiro; se não houver
// internet (ou a busca falhar), usa a cópia guardada no aparelho.
// Só guarda em cache os próprios arquivos deste site (lista ARQUIVOS).
self.addEventListener('fetch', function (ev) {
  if (ev.request.method !== 'GET') return;

  var url = new URL(ev.request.url);
  // O endereço principal (terminado em "/") corresponde ao index.html.
  var nome = url.pathname.split('/').pop() || 'index.html';
  var ehArquivoDoSite = url.origin === self.location.origin &&
    ARQUIVOS.indexOf(nome) !== -1;

  if (!ehArquivoDoSite) return;

  ev.respondWith(
    fetch(ev.request).then(function (rede) {
      if (rede.ok && rede.status === 200) {
        var copia = rede.clone();
        ev.waitUntil(caches.open(CACHE_NOME).then(function (cache) {
          return cache.put(nome, copia);
        }));
      }
      return rede;
    }).catch(function () {
      return caches.match(nome);
    })
  );
});
