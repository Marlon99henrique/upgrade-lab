/* Rota Nove: o que funciona nesta página de exemplo. Nada é enviado, cobrado ou guardado. */
(function () {
'use strict';
var entrada = document.querySelector('.entrada'), app = document.querySelector('.app'), telas = document.querySelectorAll('[data-tela]');
function entrar(sim) { entrada.hidden = sim; app.hidden = !sim; scrollTo(0, 0); }
document.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); entrar(true); });
document.querySelector('.sair').addEventListener('click', function () { entrar(false); });
telas.forEach(function (b) { b.addEventListener('click', function () { telas.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); document.getElementById(o.dataset.tela).hidden = o !== b; }); }); });
document.getElementById('aprovar').addEventListener('click', function (e) { e.target.hidden = true; document.getElementById('ok').textContent = 'Aprovado neste exemplo. Num site real, a oficina seria avisada.'; });
})();
