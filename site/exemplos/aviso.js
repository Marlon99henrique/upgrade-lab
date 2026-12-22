/* =====================================================================
   AVISO "PÁGINA DE EXEMPLO" (compartilhado pelos três exemplos)
   Os botões de contato do negócio inventado não abrem nada: são os que
   têm data-so-exemplo no HTML. Ao tocar, passar o mouse ou chegar pelo
   teclado, o aviso aparece em cima do botão (ou embaixo, se faltar
   espaço). O visual fica em exemplos.css. Só o "Quero um site assim",
   da faixa do alto, abre o WhatsApp da Upgrade Lab.
   ===================================================================== */
(function () {
  'use strict';

  var botoes = document.querySelectorAll('[data-so-exemplo]');
  if (!botoes.length) return;

  var relogio = 0;
  var aviso = document.createElement('p');
  aviso.className = 'aviso-exemplo';
  aviso.setAttribute('role', 'status');
  document.body.appendChild(aviso);

  function sumir() {
    window.clearTimeout(relogio);
    aviso.textContent = '';
  }

  function mostrar(botao) {
    window.clearTimeout(relogio);
    // uma janela aberta (<dialog>) cobre o resto: o aviso entra nela
    var casa = botao.closest('dialog') || document.body;
    if (aviso.parentNode !== casa) casa.appendChild(aviso);
    aviso.textContent = 'Página de exemplo';
    aviso.style.transform = 'none';

    var origem = aviso.getBoundingClientRect(); // onde fica o ponto zero
    var r = botao.getBoundingClientRect();
    var largo = document.documentElement.clientWidth;
    var x = Math.max(12, Math.min(r.left + (r.width - origem.width) / 2, largo - origem.width - 12));
    var y = r.top - origem.height - 10;
    if (y < 130) y = r.bottom + 10; // não fica por baixo do cabeçalho
    aviso.style.transform = 'translate(' + Math.round(x - origem.left) + 'px,' + Math.round(y - origem.top) + 'px)';
    relogio = window.setTimeout(sumir, 2500);
  }

  botoes.forEach(function (botao) {
    botao.addEventListener('click', function () { mostrar(botao); });
    botao.addEventListener('mouseenter', function () { mostrar(botao); });
    botao.addEventListener('mouseleave', sumir);
    botao.addEventListener('focus', function () {
      if (botao.matches(':focus-visible')) mostrar(botao);
    });
    botao.addEventListener('blur', sumir);
  });
  // capture: vale também para a rolagem dentro da janela do produto
  window.addEventListener('scroll', function () {
    if (aviso.textContent) sumir();
  }, { passive: true, capture: true });
})();
