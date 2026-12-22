/* =====================================================================
   TOPO: ao passar o mouse, a tela apontada cresce um pouco e vem para a
   frente; as outras escurecem de leve (css/telas.css, "Tela em foco").

   - Só com mouse e janela de 600 px ou mais. No toque, nada muda.
   - A escolha usa o lugar da tela PARADA, não o da tela aumentada: assim
     nada pisca nas bordas, e dá para ir direto da Talude (que passou para
     a frente) para o celular que ficou atrás dela.
   - Espera um instante antes de agir, para não reagir quando o mouse só
     está passando a caminho de outro lugar.
   ===================================================================== */
(function () {
  'use strict';

  var ESPERA = 110; // milissegundos

  function iniciar() {
    var caixa = document.querySelector('.inicio .telas');
    if (!caixa || !window.matchMedia) return;
    var comMouse = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 600px)');
    // Da que fica na frente para a que fica atrás.
    var telas = ['celular', 'navegador', 'computador'].map(function (nome) {
      return caixa.querySelector('.tela--' + nome);
    }).filter(Boolean);

    var lugares = null; // lugar de cada tela parada, em fração da caixa
    var atual = null;
    var proxima = null;
    var espera = null;

    function medir() {
      caixa.classList.add('telas--medindo');
      var c = caixa.getBoundingClientRect();
      lugares = telas.map(function (tela) {
        var r = tela.getBoundingClientRect();
        return {
          esq: (r.left - c.left) / c.width, dir: (r.right - c.left) / c.width,
          alto: (r.top - c.top) / c.height, baixo: (r.bottom - c.top) / c.height
        };
      });
      caixa.classList.remove('telas--medindo');
    }

    function apontada(evento) {
      if (!lugares) medir();
      var c = caixa.getBoundingClientRect();
      var x = (evento.clientX - c.left) / c.width;
      var y = (evento.clientY - c.top) / c.height;
      for (var i = 0; i < telas.length; i++) {
        var l = lugares[i];
        if (x >= l.esq && x <= l.dir && y >= l.alto && y <= l.baixo) return telas[i];
      }
      return null;
    }

    function focar(tela) {
      clearTimeout(espera);
      atual = proxima = tela;
      telas.forEach(function (t) { t.classList.toggle('tela--foco', t === tela); });
      caixa.classList.toggle('telas--foco', !!tela);
    }

    caixa.addEventListener('pointermove', function (evento) {
      if (evento.pointerType !== 'mouse' || !comMouse.matches) return;
      var tela = apontada(evento);
      if (tela === proxima) return;
      proxima = tela;
      clearTimeout(espera);
      if (tela !== atual) espera = setTimeout(function () { focar(tela); }, ESPERA);
    });
    caixa.addEventListener('pointerleave', function () { focar(null); });
    window.addEventListener('resize', function () { lugares = null; focar(null); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
