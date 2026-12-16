/* =====================================================================
   PRUMO.JS: o movimento do site de exemplo Prumo (versão premium).

   Regra de ouro: a página funciona e mostra tudo sem este arquivo.
   Ele só esconde algo DEPOIS de pôr a classe movimento-ligado no
   <html>, e não faz isso com "reduzir movimento" nem sem
   IntersectionObserver.

   O que ele faz:
   - cabecalho:  uma sombra no cabeçalho depois que a página rola.
   - vitrine:    em Tratamentos (computador), a foto parada troca para
                 o tratamento que está no meio da tela.
   - entradas:   textos e fotos sobem e aparecem ao entrar na tela.
   - rolagem:    a foto do topo e as do Espaço andam um pouco mais
                 devagar que a página; o fio da Avaliação se enche.
   - final:      o peso da chamada final balança quando ela aparece.
   ===================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduzir = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var temIO = 'IntersectionObserver' in window;

  /* ---------- Cabeçalho ---------- */
  var cabecalho = document.querySelector('.cabecalho');
  function marcarCabecalho() {
    if (cabecalho) cabecalho.classList.toggle('cabecalho--rolou', window.scrollY > 8);
  }
  marcarCabecalho();
  window.addEventListener('scroll', marcarCabecalho, { passive: true });

  /* ---------- Vitrine de Tratamentos ----------
     Funciona também com "reduzir movimento" (aí a troca é sem fade). */
  var vitrine = document.querySelector('.vitrine');
  var tratamentos = document.querySelectorAll('.tratamento');
  function ativarTratamento(i) {
    for (var k = 0; k < tratamentos.length; k++) {
      tratamentos[k].classList.toggle('tratamento--ativo', k === i);
    }
    if (!vitrine) return;
    vitrine.setAttribute('data-ativo', String(i));
    var contador = vitrine.querySelector('.vitrine__contador');
    var nome = vitrine.querySelector('.vitrine__nome');
    if (contador) contador.textContent = (i < 9 ? '0' : '') + (i + 1);
    if (nome) nome.textContent = tratamentos[i].getAttribute('data-nome') || '';
  }
  if (tratamentos.length) {
    ativarTratamento(0);
    if (temIO) {
      var ioTratamentos = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) ativarTratamento(Array.prototype.indexOf.call(tratamentos, e.target));
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      tratamentos.forEach(function (t) { ioTratamentos.observe(t); });
    }
  }

  if (reduzir || !temIO) return; // daqui para baixo, só movimento

  html.classList.add('movimento-ligado');

  /* ---------- Entradas ---------- */
  var ioEntradas = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visivel');
        ioEntradas.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('[data-revelar]').forEach(function (el) { ioEntradas.observe(el); });
  // garantia: se algo der errado, tudo aparece em 4 segundos
  window.setTimeout(function () {
    document.querySelectorAll('[data-revelar]:not(.visivel)').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('visivel');
    });
  }, 4000);

  /* ---------- Chamada final ---------- */
  var agendar = document.querySelector('.agendar');
  if (agendar) {
    var ioFinal = new IntersectionObserver(function (entradas) {
      if (entradas[0].isIntersecting) {
        agendar.classList.add('em-vista');
        ioFinal.disconnect();
      }
    }, { threshold: 0.35 });
    ioFinal.observe(agendar);
  }

  /* ---------- Rolagem: foto do topo, fotos do Espaço e fio dos passos ---------- */
  var fotoTopo = document.querySelector('.arco__img');
  var paralaxes = document.querySelectorAll('[data-paralaxe]');
  var passos = document.querySelector('.passos');
  var itensPassos = passos ? passos.querySelectorAll('.passo') : [];
  var pedido = false;

  function limitar(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function atualizar() {
    pedido = false;
    var alto = window.innerHeight;

    if (fotoTopo) {
      var r = fotoTopo.parentNode.getBoundingClientRect();
      // a foto tem 6% de sobra em cima e embaixo; anda no máximo 5% da altura
      var folga = r.height * 0.05;
      if (r.bottom > 0) fotoTopo.style.setProperty('--p-desloca', limitar(-r.top * 0.12, -folga, folga).toFixed(1) + 'px');
    }

    // a paralaxe do Espaço só vale com duas colunas
    var largo = window.innerWidth >= 900;
    paralaxes.forEach(function (el) {
      if (!largo) { el.style.removeProperty('--p-desloca'); return; }
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > alto + 200) return;
      var fator = parseFloat(el.getAttribute('data-paralaxe')) || 0;
      var meio = r.top + r.height / 2 - alto / 2;
      el.style.setProperty('--p-desloca', limitar(meio * fator, -60, 60).toFixed(1) + 'px');
    });

    if (passos) {
      var rp = passos.getBoundingClientRect();
      var progresso = limitar((alto * 0.62 - rp.top) / rp.height, 0, 1);
      passos.style.setProperty('--progresso', progresso.toFixed(3));
      var ponto = rp.top + progresso * rp.height;
      itensPassos.forEach(function (li) {
        li.classList.toggle('passo--alcancado', li.getBoundingClientRect().top + 24 <= ponto);
      });
    }
  }
  function pedirAtualizacao() {
    if (!pedido) { pedido = true; window.requestAnimationFrame(atualizar); }
  }
  window.addEventListener('scroll', pedirAtualizacao, { passive: true });
  window.addEventListener('resize', pedirAtualizacao);
  atualizar();
})();
