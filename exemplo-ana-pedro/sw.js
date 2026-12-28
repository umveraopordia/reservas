/* Modo sem internet desta viagem. Online: sempre a versão mais nova. Sem sinal: a última salva. */
var CACHE = 'uvpd:' + new URL(self.registration.scope).pathname + ':1';
var A = '../assets/app/';
var BASE = ['./', 'manifest.webmanifest', A + 'app.js', A + 'fontes.css', A + 'icone-192.png', A + 'icone-180.png',
  A + 'fonts/bebas-neue-latin-400-normal.woff2', A + 'fonts/instrument-serif-latin-400-normal.woff2',
  A + 'fonts/instrument-serif-latin-400-italic.woff2', A + 'fonts/montserrat-latin-wght-normal.woff2'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(BASE.map(function(u){ return new Request(u, {cache: 'reload'}); }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  var prefixo = CACHE.replace(/[^:]*$/, '');
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k.indexOf(prefixo) === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  var pagina = r.mode === 'navigate', chave = pagina ? self.registration.scope : r;
  var salvo = caches.open(CACHE).then(function(c){ return c.match(chave, {ignoreSearch: true}); });
  var rede = fetch(pagina ? r.url : r, {cache: 'no-cache'}).then(function(resp){
    if (!resp.ok) return resp;
    var copia = resp.clone();
    return caches.open(CACHE).then(function(c){ return c.put(chave, copia); }).then(function(){ return resp; }, function(){ return resp; });
  });
  e.waitUntil(rede.catch(function(){}));
  /* sinal fraco: depois de 4 s, abre a versão salva */
  var espera = new Promise(function(ok){ setTimeout(ok, 4000); }).then(function(){ return salvo; }).then(function(s){ return s || rede; });
  e.respondWith(Promise.race([rede.then(function(x){ return x.status >= 500 ? salvo.then(function(s){ return s || x; }) : x; }), espera])
    .catch(function(){ return salvo.then(function(s){ return s || Response.error(); }); }));
});
