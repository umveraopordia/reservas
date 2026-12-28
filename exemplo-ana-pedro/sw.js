/* Exemplo não é instalável (Nat, 28/12/2026): remove o modo sem internet de quem já tinha aberto a página */
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){
  var p='uvpd:'+new URL(self.registration.scope).pathname+':';
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf(p)===0}).map(function(x){return caches.delete(x)}))}).then(function(){return self.registration.unregister()}));
});
