/* Cedro e Vime: o que funciona nesta página de exemplo. Nada é enviado, cobrado ou guardado. */
(function () {
'use strict';
var filtros = document.querySelectorAll('[data-f]'), ficha = document.querySelector('dialog');
filtros.forEach(function (b) { b.addEventListener('click', function () {
  filtros.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
  document.querySelectorAll('[data-cat]').forEach(function (li) { li.hidden = !!b.dataset.f && li.dataset.cat !== b.dataset.f; });
}); });
document.querySelectorAll('.peca').forEach(function (p) { p.addEventListener('click', function () {
  document.getElementById('f-nome').textContent = p.dataset.nome;
  document.getElementById('f-texto').textContent = p.dataset.texto;
  document.getElementById('f-foto').src = p.dataset.foto;
  ficha.showModal();
}); });
document.querySelector('.fechar').addEventListener('click', function () { ficha.close(); });
})();
