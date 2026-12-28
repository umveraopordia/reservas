/* Modo sem internet das páginas de reserva. Cada pasta tem um sw.js de uma linha que carrega este arquivo.
   Online: sempre a versão mais nova. Sem sinal: a última salva.
   As fotos e os PDFs da viagem são descobertos lendo a própria página; não há lista para manter. */
var ESCOPO = self.registration.scope;
var PREFIXO = 'uvpd:' + new URL(ESCOPO).pathname + ':';
var CACHE = PREFIXO + '2';
var A = '/assets/app/';
var FIXOS = ['manifest.webmanifest', A + 'app.js', A + 'fontes.css', A + 'icone-192.png', A + 'icone-180.png',
  A + 'fonts/bebas-neue-latin-400-normal.woff2', A + 'fonts/instrument-serif-latin-400-normal.woff2',
  A + 'fonts/instrument-serif-latin-400-italic.woff2', A + 'fonts/montserrat-latin-wght-normal.woff2'];

function arquivosDaPagina(html){
  var achados = {}, m, re = /["'(]((?:\/assets\/|\.\/)?[\w.\/-]+\.(?:jpe?g|png|webp|svg|pdf))["')]/gi;
  while ((m = re.exec(html))) achados[new URL(m[1], ESCOPO).href] = 1;
  return Object.keys(achados);
}
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return fetch(ESCOPO, {cache: 'no-cache'}).then(function(r){
      if (!r.ok) throw new Error('página indisponível');
      var copia = r.clone();
      return r.text().then(function(html){
        return c.put(ESCOPO, copia).then(function(){
          return c.addAll(FIXOS.map(function(u){ return new Request(new URL(u, ESCOPO), {cache: 'no-cache'}); }));
        }).then(function(){
          /* foto ou PDF que falhar não impede o resto de funcionar */
          return Promise.all(arquivosDaPagina(html).map(function(u){ return c.add(u).catch(function(){}); }));
        });
      });
    });
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k.indexOf(PREFIXO) === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  var raiz = new URL(ESCOPO).pathname;
  var pagina = u.pathname === raiz || u.pathname === raiz + 'index.html';
  var chave = pagina ? ESCOPO : u.origin + u.pathname;
  var salvo = caches.open(CACHE).then(function(c){ return c.match(chave); });
  var rede = fetch(r.mode === 'navigate' ? r.url : r, {cache: 'no-cache'}).then(function(resp){
    if (resp.status !== 200) return resp;
    var copia = resp.clone();
    return caches.open(CACHE).then(function(c){ return c.put(chave, copia); }).then(function(){ return resp; }, function(){ return resp; });
  });
  e.waitUntil(rede.catch(function(){}));
  /* sinal fraco: depois de 4 s, abre a versão salva */
  var espera = new Promise(function(ok){ setTimeout(ok, 4000); }).then(function(){ return salvo; }).then(function(s){ return s || rede; });
  e.respondWith(Promise.race([rede.then(function(x){ return x.status >= 500 ? salvo.then(function(s){ return s || x; }) : x; }), espera])
    .catch(function(){ return salvo.then(function(s){ return s || Response.error(); }); }));
});
