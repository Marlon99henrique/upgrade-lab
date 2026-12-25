/* =====================================================================
   SURGIMENTO (compartilhado): textos e fotos sobem e aparecem ao entrar
   na tela. No HTML:
   - data-surge          → o próprio elemento surge;
   - data-surge-filhos   → cada filho surge, um depois do outro.
   A animação é CSS (exemplos.css) e roda sozinha ao abrir a página. Este
   script só segura a do que ainda está abaixo da tela, até a pessoa
   chegar lá. Sem JavaScript, nada fica escondido.
   ===================================================================== */
(function () {
  'use strict';

  if (!('IntersectionObserver' in window) || !Element.prototype.getAnimations) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var presos = new Map();

  function minha(el) {
    return el.getAnimations().filter(function (a) { return a.animationName === 'surgir'; })[0];
  }
  function soltar(el) {
    var a = presos.get(el);
    if (!a) return;
    presos.delete(el);
    olho.unobserve(el);
    a.play();
  }
  var olho = new IntersectionObserver(function (vistos) {
    vistos.forEach(function (v) { if (v.isIntersecting) soltar(v.target); });
  }, { rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('[data-surge], [data-surge-filhos] > *').forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (!r.height || r.top < window.innerHeight) return; // já está na tela: surge na hora
    var a = minha(el);
    if (!a) return;
    a.pause();
    a.currentTime = 0;
    presos.set(el, a);
    olho.observe(el);
  });

  // quem chega pelo teclado ou imprime vê tudo, sem esperar
  document.addEventListener('focusin', function (e) {
    presos.forEach(function (a, el) { if (el.contains(e.target)) soltar(el); });
  });
  window.addEventListener('beforeprint', function () {
    presos.forEach(function (a) { a.cancel(); });
    presos.clear();
  });
})();
