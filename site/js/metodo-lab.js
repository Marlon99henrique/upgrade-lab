/* Seções Método LAB e Como contratar: a linha entre as etapas se enche conforme a rolagem, e o número acende
   quando a linha chega na etapa. O visual está no CSS da página (procure por "Método LAB").
   Sem JavaScript, com "reduzir movimento" ou se o movimento da página não ligar,
   a linha aparece cheia e as etapas acesas. */
(function () {
  'use strict';
  function comecar() {
    Array.prototype.forEach.call(document.querySelectorAll('.ml, .ct'), ligar);
  }
  function ligar(lista) {
    if (!('IntersectionObserver' in window)) return;
    if (!document.documentElement.classList.contains('movimento-ligado')) return;
    var etapas = Array.prototype.slice.call(lista.children);
    var pedido = 0;

    function medir() {
      pedido = 0;
      var alto = window.innerHeight;
      // primeiro lê tudo, depois escreve (não trava a rolagem)
      var caixas = etapas.map(function (e) { return e.getBoundingClientRect(); });
      var fila = caixas.filter(function (c) { return Math.abs(c.top - caixas[0].top) < 2; }).length;
      caixas.forEach(function (c, i) {
        var p = fila === 1
          ? (alto * 0.65 - c.top) / c.height                        // uma embaixo da outra
          : (alto * 0.85 - c.top) / (alto * 0.35) * fila - i % fila; // lado a lado
        p = Math.max(0, Math.min(1, p));
        etapas[i].style.setProperty('--p', p.toFixed(3));
        etapas[i].classList.toggle('ml--acesa', p > 0);
      });
    }
    function pedir() { if (!pedido) pedido = requestAnimationFrame(medir); }

    lista.classList.add('ml--viva');
    medir();
    // só acompanha a rolagem enquanto a seção está por perto
    new IntersectionObserver(function (entradas) {
      var perto = entradas[entradas.length - 1].isIntersecting;
      window[perto ? 'addEventListener' : 'removeEventListener']('scroll', pedir, { passive: true });
      pedir();
    }, { rootMargin: '20% 0px' }).observe(lista);
    window.addEventListener('resize', pedir);
  }
  // depois do movimento.js, que liga a classe no DOMContentLoaded
  function esperar() { setTimeout(comecar, 0); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', esperar);
  else esperar();
})();
