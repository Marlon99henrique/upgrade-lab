/* =====================================================================
   TOPO: a conversa do WhatsApp se escreve no celular e, quando ela
   termina, o site da Talude rola na tela do computador. Depois tudo
   recomeça. A onda sonora da Ondalta mexe o tempo todo.

   - Só roda com o GSAP e quando o movimento.js ligou o movimento
     (html.movimento-ligado). Quem pediu "reduzir movimento" ou está sem
     JavaScript vê a conversa inteira e a Talude parada, como no HTML.
   - Pausa quando o topo sai da tela ou a aba fica escondida.
   - Se algo der errado, devolve tudo ao estado do HTML.
   ===================================================================== */
(function () {
  'use strict';

  // Tempos (segundos). Cliente: a mensagem aparece. Robô: "digitando" e depois a resposta.
  var T = {
    antesDoCliente: 0.9,  // pausa antes de cada mensagem do cliente
    digitando: 1.3,       // os três pontinhos antes de cada resposta
    depoisDaConversa: 1.6,
    descerTalude: 9,
    pausaEmbaixo: 1.5,
    subirTalude: 2.5,
    antesDeRecomecar: 1.2
  };

  function iniciar() {
    var raiz = document.documentElement;
    if (typeof gsap === 'undefined' || !raiz.classList.contains('movimento-ligado')) return;

    var caixa = document.querySelector('.inicio .telas');
    var zap = caixa && caixa.querySelector('.zap');
    var lista = zap && zap.querySelector('.zap__conversa');
    var msgs = lista ? Array.prototype.slice.call(lista.querySelectorAll('.zap__msg')) : [];
    if (!msgs.length) return;

    var computador = caixa.querySelector('.tela--computador');
    var janela = computador && computador.querySelector('.tela__tela');
    var site = janela && janela.querySelector('.ms');
    var conteudoCelular = zap.closest('[data-camada="conteudo"]') || zap;

    // Os três pontinhos do robô (enfeite: o celular inteiro já é aria-hidden).
    var digitando = document.createElement('li');
    digitando.className = 'zap__digitando';
    for (var i = 0; i < 3; i++) digitando.appendChild(document.createElement('i'));
    lista.appendChild(digitando);

    var linha = null;
    var naTela = true;

    function limparConversa() {
      msgs.forEach(function (m) { m.classList.remove('zap__msg--vista'); });
      digitando.classList.remove('zap__digitando--vista');
    }
    function mostrar(m) {
      return function () {
        digitando.classList.remove('zap__digitando--vista');
        lista.appendChild(digitando); // os pontinhos ficam sempre depois da última mensagem
        m.classList.add('zap__msg--vista');
      };
    }
    function pontinhos() {
      lista.appendChild(digitando);
      digitando.classList.add('zap__digitando--vista');
    }

    function montar() {
      zap.classList.add('zap--conversa');
      linha = gsap.timeline({ repeat: -1 });
      var t = 0;
      linha.call(limparConversa, null, 0);
      msgs.forEach(function (m) {
        if (m.classList.contains('zap__msg--cliente')) {
          t += T.antesDoCliente;
        } else {
          linha.call(pontinhos, null, t + 0.3);
          t += 0.3 + T.digitando;
        }
        linha.call(mostrar(m), null, t);
      });
      t += T.depoisDaConversa;

      // A Talude rola na tela do computador (só se tiver o que rolar).
      var distancia = site ? site.offsetHeight - janela.clientHeight : 0;
      if (distancia > 0) {
        linha.to(site, { y: -distancia, duration: T.descerTalude, ease: 'power1.inOut' }, t);
        t += T.descerTalude + T.pausaEmbaixo;
        linha.to(site, { y: 0, duration: T.subirTalude, ease: 'power2.inOut' }, t);
        t += T.subirTalude;
      }
      linha.to({}, { duration: T.antesDeRecomecar }, t);
      atualizar();
    }

    function atualizar() {
      if (!linha) return;
      if (naTela && !document.hidden) linha.resume(); else linha.pause();
    }

    // Espera o celular terminar de se montar (a camada de conteúdo chega a opacidade 1).
    var limite = performance.now() + 9000;
    function esperarMontagem() {
      var pronto = parseFloat(getComputedStyle(conteudoCelular).opacity) >= 0.99;
      if (pronto || performance.now() > limite) montar();
      else requestAnimationFrame(esperarMontagem);
    }

    // Enquanto o celular se monta, a conversa já fica vazia (só o topo e o campo de mensagem).
    zap.classList.add('zap--conversa');
    requestAnimationFrame(esperarMontagem);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        naTela = entradas[0].isIntersecting;
        atualizar();
      }).observe(caixa);
    }
    document.addEventListener('visibilitychange', atualizar);

    // Se o movimento for desligado por erro, volta tudo ao HTML.
    new MutationObserver(function () {
      if (raiz.classList.contains('movimento-ligado')) return;
      if (linha) linha.kill();
      if (site) gsap.set(site, { clearProps: 'transform' });
      zap.classList.remove('zap--conversa');
      limparConversa();
      if (digitando.parentNode) digitando.parentNode.removeChild(digitando);
    }).observe(raiz, { attributes: true, attributeFilter: ['class'] });
  }

  /* A onda sonora da Ondalta (por cima da foto do site): as barras sobem e
     descem como um medidor de som, com a mesma conta do site da Ondalta.
     Só com o movimento ligado; para quando o topo sai da tela. */
  function ondaDaOndalta() {
    var raiz = document.documentElement;
    if (!raiz.classList.contains('movimento-ligado')) return;
    var onda = document.querySelector('.inicio .ondalta-onda');
    if (!onda) return;
    var barras = Array.prototype.slice.call(onda.querySelectorAll('rect'));
    var naTela = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { naTela = e[0].isIntersecting; }).observe(onda);
    }
    function quadro(agora) {
      if (!raiz.classList.contains('movimento-ligado')) {
        barras.forEach(function (b) { b.style.transform = ''; });
        return;
      }
      if (naTela && !document.hidden) {
        var t = agora / 1000;
        barras.forEach(function (barra, i) {
          var a = Math.sin(t * 2.1 + i * 0.42) * 0.5 + Math.sin(t * 3.3 + i * 0.17) * 0.35 + Math.sin(t * 0.9 + i * 0.9) * 0.15;
          barra.style.transform = 'scaleY(' + (0.35 + Math.abs(a) * 0.75).toFixed(3) + ')';
        });
      }
      requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
  }

  function comecar() {
    try { ondaDaOndalta(); } catch (erro) { /* a onda fica parada, como no HTML */ }
    try { iniciar(); } catch (erro) {
      var zap = document.querySelector('.zap');
      if (zap) zap.classList.remove('zap--conversa');
    }
  }
  // Depois do movimento.js (que liga a classe no DOMContentLoaded).
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(comecar, 0); });
  } else {
    setTimeout(comecar, 0);
  }
})();
