/* Navalha 12: o que funciona nesta página de exemplo. Nada é enviado, cobrado ou guardado. */
(function () {
'use strict';
var dias = document.getElementById('dias'), horas = document.getElementById('horas'), aviso = document.querySelector('.aviso');
var H = ['9h', '10h', '11h', '13h', '14h', '15h', '17h', '18h'], ocupado = [[0, 3, 6], [1, 2, 7], [0, 4, 5], [2, 3, 4]];
var d = new Date(), lista = [];
while (lista.length < 4) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) lista.push(new Date(d)); }
lista.forEach(function (x, i) {
  var sem = x.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
  dias.insertAdjacentHTML('beforeend', '<label><input type="radio" name="d" value="' + i + '"' + (i ? '' : ' checked') + '><span>' + sem + '<small>dia ' + x.getDate() + '</small></span></label>');
});
function mostrarHoras() {
  var i = +document.querySelector('[name=d]:checked').value, primeiro = true;
  horas.innerHTML = H.map(function (h, k) {
    var nao = ocupado[i].indexOf(k) >= 0, marca = !nao && primeiro; if (marca) primeiro = false;
    return '<label><input type="radio" name="h" value="' + h + '"' + (nao ? ' disabled' : '') + (marca ? ' checked' : '') + '><span>' + h + '</span></label>';
  }).join('');
}
dias.addEventListener('change', mostrarHoras); mostrarHoras();
document.querySelector('form').addEventListener('submit', function (e) {
  e.preventDefault();
  var v = new FormData(e.target), x = lista[+v.get('d')];
  aviso.innerHTML = '<b>Solicitação de exemplo: ' + v.get('s') + ', dia ' + x.getDate() + ', às ' + v.get('h') + '.</b> Num site real, ela chegaria para a barbearia confirmar. Nada foi enviado.';
});
})();
