/* Página de reserva como app: registro do modo sem internet, aviso de instalação e atualização ao reabrir */
(function(){
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').catch(function(){});

  var instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var ua = navigator.userAgent;
  var iphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  /* navegador interno de outro app (Instagram, Facebook…): não permite instalar */
  var interno = /Instagram|FBAN|FBAV|Line\/|; wv\)/.test(ua) || (iphone && !/Safari\//.test(ua));

  var css = document.createElement('style');
  css.textContent =
    '.app-card{position:relative;background:var(--verde2);border-left:6px solid var(--amarelo);border-radius:0 16px 16px 0;padding:20px 52px 20px 22px;margin-top:32px;max-width:60ch}' +
    '.app-card h3{font-size:28px;color:var(--amarelo);margin-top:4px}' +
    '.app-card p,.app-card ol{margin:10px 0 0}.app-card ol{padding-left:20px}.app-card li{margin-top:4px}' +
    '.app-card .pill{margin-top:14px;background:none;font-family:inherit;cursor:pointer}' +
    '.app-x{position:absolute;top:6px;right:6px;width:44px;height:44px;border:0;background:none;color:var(--creme-2);font-size:24px;line-height:1;cursor:pointer}' +
    '.app-off{position:fixed;left:0;right:0;bottom:0;z-index:50;background:var(--caixa);color:var(--txt);text-align:center;font-size:13px;font-weight:600;padding:10px 16px calc(10px + env(safe-area-inset-bottom))}';
  document.head.appendChild(css);

  /* Faixa "sem internet" */
  var faixa = document.createElement('div');
  faixa.className = 'app-off'; faixa.setAttribute('role', 'status'); faixa.hidden = true;
  faixa.textContent = 'Sem internet: esta é a última versão salva no celular.';
  document.body.appendChild(faixa);
  var rede = function(){ faixa.hidden = navigator.onLine; };
  addEventListener('online', rede); addEventListener('offline', rede); rede();

  /* App reaberto depois de um tempo: busca a versão mais nova */
  var carregou = Date.now();
  document.addEventListener('visibilitychange', function(){
    if (!document.hidden && navigator.onLine && Date.now() - carregou > 30 * 60000) location.reload();
  });

  if (instalado) return;
  var chave = 'app-aviso-fechado:' + location.pathname;
  try { if (localStorage.getItem(chave)) return; } catch(e){}

  var card = null, pedido = null;
  function mostrar(corpo){
    var alvo = document.querySelector('.welcome'); if (!alvo) return;
    if (card) card.remove();
    card = document.createElement('div'); card.className = 'app-card';
    card.innerHTML = '<div class="eyb">No seu celular</div><h3>Leve a viagem como um app</h3>' + corpo +
      '<button class="app-x" type="button" aria-label="Fechar aviso">×</button>';
    card.querySelector('.app-x').onclick = function(){ fechar(true); };
    alvo.after(card);
  }
  function fechar(lembrar){
    if (card) card.remove(); card = null;
    if (lembrar) try { localStorage.setItem(chave, '1'); } catch(e){}
  }
  var fim = '<p class="muted">Depois, abra pelo ícone uma vez com internet. A partir daí, voos, hotéis e roteiro abrem até sem sinal.</p>';

  if (interno && (iphone || android))
    mostrar('<p>Abra este link no ' + (iphone ? 'Safari' : 'Chrome') + ' para adicionar a viagem à tela do celular.</p>');
  else if (iphone)
    mostrar('<ol><li>Toque em <b>Compartilhar</b> (em alguns iPhones, fica dentro do botão <b>•••</b>)</li><li>Escolha <b>Adicionar à Tela de Início</b></li><li>Toque em <b>Adicionar</b></li></ol>' + fim);
  else if (android)
    mostrar('<ol><li>Toque no menu <b>⋮</b> do navegador</li><li>Escolha <b>Adicionar à tela inicial</b> ou <b>Instalar app</b></li><li>Confirme</li></ol>' + fim);

  /* Android com instalação direta: troca as instruções por um botão */
  addEventListener('beforeinstallprompt', function(e){
    if (!android) return;
    e.preventDefault(); pedido = e;
    mostrar('<p>Adicione à tela do celular com um toque.</p><button class="pill app-ok" type="button">Adicionar ao celular</button>' + fim);
    card.querySelector('.app-ok').onclick = function(){ if (pedido){ pedido.prompt(); pedido = null; } };
  });
  addEventListener('appinstalled', function(){ fechar(false); });
})();
