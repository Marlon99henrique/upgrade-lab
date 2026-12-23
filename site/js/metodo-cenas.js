/* Seção Método.
   No computador: o visitante escolhe a etapa na barra (ou em "Próxima") e vê uma por vez.
   Nada troca sozinho. No celular: as etapas ficam uma embaixo da outra.
   Nos dois, cada cena da Casa do Pão toca uma vez, quando aparece na tela; no computador,
   "Rever do começo" faz todas tocarem de novo. O movimento está no CSS da página ("movimento das cenas").
   Sem JavaScript, as cinco etapas aparecem em sequência, prontas e paradas. */
(function () {
  'use strict';
  function comecar() {
    var lista = document.querySelector('.mt');
    var barra = document.querySelector('.mt__barra');
    if (!lista || !barra) return;
    var caixa = lista.parentElement;
    var abas = Array.prototype.slice.call(barra.querySelectorAll('[role="tab"]'));
    var etapas = Array.prototype.slice.call(lista.querySelectorAll('.mt__etapa'));
    var largo = window.matchMedia('(min-width: 900px)');
    var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var atual = 0;
    var vigia = null;
    var espera = 0;

    /* ---------- computador: uma etapa por vez ---------- */
    function marcar() {
      etapas.forEach(function (etapa, i) {
        etapa.hidden = i !== atual;
        abas[i].setAttribute('aria-selected', i === atual ? 'true' : 'false');
        abas[i].tabIndex = i === atual ? 0 : -1;
      });
    }
    function escolher(indice) {
      etapas[atual].classList.remove('mt__entra');
      atual = indice;
      marcar();
      etapas[atual].classList.add('mt__entra');
      abas[atual].focus({ preventScroll: true });
      ajustar();
      // logo ao abrir, a página refaz medidas e pode cancelar a rolagem: se não saiu do lugar, tenta de novo
      var antes = window.scrollY;
      clearTimeout(espera);
      espera = setTimeout(function () { if (Math.abs(window.scrollY - antes) < 2) ajustar(); }, 600);
    }
    // se a barra ou a etapa não couber inteira onde está, a página se ajusta
    function ajustar() {
      var cabecalho = document.getElementById('topo');
      var alto = cabecalho ? cabecalho.offsetHeight : 0;
      var topo = barra.getBoundingClientRect().top;
      if (topo < alto || etapas[atual].getBoundingClientRect().bottom > window.innerHeight) {
        window.scrollBy({ top: topo - alto - 16, behavior: semMovimento ? 'auto' : 'smooth' });
      }
    }
    abas.forEach(function (aba, i) {
      aba.addEventListener('click', function () { escolher(i); });
      aba.addEventListener('keydown', function (e) {
        var alvo = { ArrowRight: (i + 1) % abas.length, ArrowLeft: (i - 1 + abas.length) % abas.length, Home: 0, End: abas.length - 1 }[e.key];
        if (alvo === undefined) return;
        e.preventDefault();
        escolher(alvo);
      });
      etapas[i].querySelector('.mt__proxima').addEventListener('click', function () {
        if (i === abas.length - 1) recomecar();
        escolher((i + 1) % abas.length);
      });
    });

    /* ---------- cada cena toca ao aparecer ---------- */
    function ligarCenas() {
      if (!('IntersectionObserver' in window)) return;
      if (!document.documentElement.classList.contains('movimento-ligado')) return;
      lista.classList.add('mt--viva');
      if (vigia) return;
      vigia = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('cena--ligada');
          vigia.unobserve(e.target);
        });
      }, { threshold: 0.45 });
      Array.prototype.forEach.call(lista.querySelectorAll('.cena'), function (cena) { vigia.observe(cena); });
    }

    function recomecar() {
      if (!vigia) return;
      etapas.forEach(function (etapa) {
        var cena = etapa.querySelector('.cena');
        cena.classList.remove('cena--ligada');
        vigia.unobserve(cena);
        vigia.observe(cena);
      });
    }

    function arrumar() {
      caixa.classList.toggle('mt--escolha', largo.matches);
      etapas.forEach(function (etapa, i) {
        if (largo.matches) {
          etapa.setAttribute('role', 'tabpanel');
          etapa.setAttribute('aria-labelledby', abas[i].id);
        } else {
          etapa.removeAttribute('role');
          etapa.removeAttribute('aria-labelledby');
          etapa.hidden = false;
        }
      });
      if (largo.matches) {
        lista.setAttribute('role', 'presentation');
        marcar();
      } else {
        lista.removeAttribute('role');
      }
      ligarCenas();
    }
    arrumar();
    largo.addEventListener('change', arrumar);
  }
  // depois do movimento.js, que liga a classe no DOMContentLoaded
  function esperar() { setTimeout(comecar, 0); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', esperar);
  else esperar();
})();
