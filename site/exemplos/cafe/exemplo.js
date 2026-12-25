/* Grão Alto: o que funciona nesta página de exemplo. Nada é enviado, cobrado ou guardado. */
(function () {
'use strict';
var CAFES = { serra: ['Serra Alta', 42], vale: ['Vale Manso', 38], noite: ['Noite Longa', 45] }, carrinho = { serra: 2, vale: 1 };
var $ = function (id) { return document.getElementById(id); }, reais = function (v) { return 'R$ ' + v + ',00'; };
function desenhar() {
  var ks = Object.keys(carrinho).filter(function (k) { return carrinho[k] > 0; }), soma = 0, n = 0;
  $('itens').innerHTML = ks.map(function (k) {
    var c = CAFES[k], q = carrinho[k]; soma += c[1] * q; n += q;
    return '<div class="item"><span><b>' + c[0] + '</b>250 g</span><span class="qt"><button type="button" data-menos="' + k + '" aria-label="Tirar um ' + c[0] + '">−</button><span>' + q + '</span><button type="button" data-add="' + k + '" aria-label="Mais um ' + c[0] + '">+</button></span><b>' + reais(c[1] * q) + '</b></div>';
  }).join('') || '<p class="item">Seu carrinho está vazio.</p>';
  $('conta').textContent = n; $('entrega').textContent = n ? reais(15) : '-'; $('total').textContent = reais(n ? soma + 15 : 0);
  document.querySelector('.pagar').disabled = !n;
}
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-add],[data-menos]'); if (!b) return;
  var k = b.dataset.add || b.dataset.menos, menos = !!b.dataset.menos, dentro = !!b.closest('#itens');
  carrinho[k] = (carrinho[k] || 0) + (menos ? -1 : 1); desenhar();
  if (dentro) { var de = document.querySelector('#itens [data-' + (menos ? 'menos' : 'add') + '="' + k + '"]'); (de || $('carrinho')).focus({ preventScroll: true }); }
});
document.querySelector('.sacola').addEventListener('click', function () { $('carrinho').scrollIntoView({ block: 'center' }); $('carrinho').focus({ preventScroll: true }); });
document.querySelector('.pagar').addEventListener('click', function () { document.querySelector('.aviso').textContent = 'Compra de exemplo concluída. Num site real, aqui entraria o pagamento. Nada foi cobrado.'; });
desenhar();
})();
