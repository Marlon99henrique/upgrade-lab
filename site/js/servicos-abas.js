/* Seção Serviços: mostra uma solução por vez (abas).
   Sem JavaScript, as abas ficam escondidas e as três soluções aparecem uma embaixo da outra.
   Links para #sites, #atendimento ou #automacao (da seção O problema e do celular do topo)
   abrem a aba certa. Setas do teclado trocam de aba. */
(function () {
  'use strict';

  function iniciar() {
    var secao = document.getElementById('servicos');
    if (!secao) return;
    var lista = secao.querySelector('.sv-abas');
    if (!lista) return;
    var abas = Array.prototype.slice.call(lista.querySelectorAll('[role="tab"]'));
    var paineis = abas.map(function (aba) { return document.getElementById(aba.getAttribute('aria-controls')); });
    if (paineis.some(function (p) { return !p; })) return;

    var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function mostrar(indice, focar) {
      abas.forEach(function (aba, i) {
        var ativa = i === indice;
        aba.setAttribute('aria-selected', ativa ? 'true' : 'false');
        aba.tabIndex = ativa ? 0 : -1;
        paineis[i].hidden = !ativa;
        paineis[i].classList.remove('sv-entra');
      });
      if (!semMovimento) {
        void paineis[indice].offsetWidth;
        paineis[indice].classList.add('sv-entra');
      }
      if (focar) abas[indice].focus();
    }

    function indicePorId(id) {
      for (var i = 0; i < paineis.length; i++) if (paineis[i].id === id) return i;
      return -1;
    }

    // liga o modo abas
    lista.hidden = false;
    secao.classList.add('sv-com-abas');
    paineis.forEach(function (p) { p.tabIndex = 0; });

    abas.forEach(function (aba, i) {
      aba.addEventListener('click', function () { mostrar(i, false); });
      aba.addEventListener('keydown', function (e) {
        var alvo = -1;
        if (e.key === 'ArrowRight') alvo = (i + 1) % abas.length;
        else if (e.key === 'ArrowLeft') alvo = (i - 1 + abas.length) % abas.length;
        else if (e.key === 'Home') alvo = 0;
        else if (e.key === 'End') alvo = abas.length - 1;
        if (alvo < 0) return;
        e.preventDefault();
        mostrar(alvo, true);
      });
    });

    // links de outras partes da página para uma das soluções
    function abrirPeloEndereco(hash) {
      var i = indicePorId((hash || '').replace('#', ''));
      if (i >= 0) mostrar(i, false);
      return i;
    }
    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[href^="#"]');
      if (!link) return;
      if (indicePorId(link.getAttribute('href').slice(1)) < 0) return;
      // abre a aba antes da rolagem, para o painel já estar visível
      abrirPeloEndereco(link.getAttribute('href'));
    }, true);
    window.addEventListener('hashchange', function () { abrirPeloEndereco(location.hash); });

    var inicial = abrirPeloEndereco(location.hash);
    if (inicial < 0) mostrar(0, false);
    else paineis[inicial].scrollIntoView();
  }

  /* Vitrine da aba Sites: um site de exemplo por vez (Prumo, Talude, Ondalta). */
  function vitrine() {
    var caixa = document.querySelector('.sv-vitrine');
    if (!caixa) return;
    var lista = caixa.querySelector('.sv-escolha');
    var botoes = Array.prototype.slice.call(lista.querySelectorAll('[role="tab"]'));
    var paineis = botoes.map(function (b) { return document.getElementById(b.getAttribute('aria-controls')); });
    if (!botoes.length || paineis.some(function (p) { return !p; })) return;
    var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function mostrar(indice, focar) {
      botoes.forEach(function (b, i) {
        var ativo = i === indice;
        b.setAttribute('aria-selected', ativo ? 'true' : 'false');
        b.tabIndex = ativo ? 0 : -1;
        paineis[i].hidden = !ativo;
        paineis[i].classList.remove('sv-entra');
      });
      if (!semMovimento) { void paineis[indice].offsetWidth; paineis[indice].classList.add('sv-entra'); }
      if (focar) botoes[indice].focus();
    }
    lista.hidden = false;
    caixa.classList.add('sv-com-vitrine');
    botoes.forEach(function (b, i) {
      b.addEventListener('click', function () { mostrar(i, false); });
      b.addEventListener('keydown', function (e) {
        var alvo = e.key === 'ArrowRight' ? (i + 1) % botoes.length
          : e.key === 'ArrowLeft' ? (i - 1 + botoes.length) % botoes.length
          : e.key === 'Home' ? 0 : e.key === 'End' ? botoes.length - 1 : -1;
        if (alvo < 0) return;
        e.preventDefault();
        mostrar(alvo, true);
      });
    });
    botoes.forEach(function (b, i) { if (i) paineis[i].hidden = true; });

    // o site começa a rolar do topo quando a vitrine aparece na tela
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        if (!entradas[0].isIntersecting) return;
        paineis.forEach(function (p) {
          if (p.hidden) return;
          var img = p.querySelector('.sv-banner__site');
          if (!img) return;
          img.style.animation = 'none';
          void img.offsetWidth;
          img.style.animation = '';
        });
      }, { threshold: 0.35 }).observe(caixa);
    }
  }

  function tudo() { iniciar(); vitrine(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tudo);
  else tudo();
})();
