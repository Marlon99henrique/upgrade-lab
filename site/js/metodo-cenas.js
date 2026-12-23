/* Seção Método: cada cena da Casa do Pão toca uma vez, quando aparece na tela.
   O movimento em si está no CSS da página (procure por "movimento das cenas"); aqui só se
   liga a classe na hora certa. Sem JavaScript, com "reduzir movimento" ou se o movimento da
   página não ligar, as cenas ficam prontas e paradas. */
(function () {
  'use strict';
  function comecar() {
    var lista = document.querySelector('.mt');
    if (!lista || !('IntersectionObserver' in window)) return;
    if (!document.documentElement.classList.contains('movimento-ligado')) return;
    var vigia = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('cena--ligada');
        vigia.unobserve(e.target);
      });
    }, { threshold: 0.45 });
    lista.classList.add('mt--viva');
    Array.prototype.forEach.call(lista.querySelectorAll('.cena'), function (cena) { vigia.observe(cena); });
  }
  // depois do movimento.js, que liga a classe no DOMContentLoaded
  function esperar() { setTimeout(comecar, 0); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', esperar);
  else esperar();
})();
