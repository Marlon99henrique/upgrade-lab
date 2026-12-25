/* =====================================================================
   LORD'S BARBER: a agenda de exemplo. Nada é enviado, cobrado ou guardado.
   Os horários ocupados são inventados por uma conta com a data e o
   barbeiro: mudam todo dia, mas não pulam quando a página recarrega.
   ===================================================================== */
(function () {
  'use strict';
  function um(s, d) { return (d || document).querySelector(s); }
  function todos(s, d) { return Array.prototype.slice.call((d || document).querySelectorAll(s)); }
  var BARBEIROS = ['Augusto', 'Bento', 'Caio'], TANTO = 'Quem estiver livre';
  var SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  /* a hora de Brasília, onde quer que a pessoa esteja */
  var p = {};
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
  var hoje = new Date(p.year, p.month - 1, p.day), hora = p.hour + p.minute / 60;
  var FERIADO = { '1/1': 1, '25/12': 1 };
  function fecha(d) { if (FERIADO[d.getDate() + '/' + (d.getMonth() + 1)]) return 0; return d.getDay() === 0 ? 0 : d.getDay() === 6 ? 18 : 20; }

  function ocupado(b, d, h) {
    var n = (d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) * 97 + h * 31 + BARBEIROS.indexOf(b) * 57;
    n = Math.imul(n ^ (n >>> 7), 2654435761) >>> 0;
    return n % 100 < 62;
  }
  function passou(d, h) { return +d === +hoje && h < hora + .5; }
  function quem(b, d, h) { // quem atende nesse horário, ou nada
    if (h >= fecha(d) || passou(d, h)) return '';
    return (b === TANTO ? BARBEIROS : [b]).filter(function (x) { return !ocupado(x, d, h); })[0] || '';
  }
  function horas(b, d) { var L = []; for (var h = 9; h < fecha(d); h++) if (quem(b, d, h)) L.push(h); return L; }

  var dias = [];
  for (var k = 0; dias.length < 7 && k < 20; k++) {
    var d = new Date(hoje); d.setDate(d.getDate() + k);
    if (horas(TANTO, d).length) dias.push(d);
  }
  function nomeDia(d) { var n = Math.round((d - hoje) / 864e5); return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : SEMANA[d.getDay()]; }

  /* ----- as opções ----- */
  var form = um('.agenda__grade'), cartao = um('.cartao'), aviso = um('.aviso', form);
  var SERVICOS = todos('.servico').map(function (li) { return { id: li.dataset.id, nome: li.dataset.nome, tempo: li.dataset.tempo, valor: li.dataset.valor }; });
  function opcoes(caixa, nome, lista) {
    caixa.textContent = '';
    lista.forEach(function (o) {
      var l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
      i.type = 'radio'; i.name = nome; i.value = o.valor; i.checked = !!o.marcado; i.disabled = !!o.fechado; s.textContent = o.texto;
      if (o.menor) { var m = document.createElement('small'); m.textContent = o.menor; s.appendChild(m); }
      l.appendChild(i); l.appendChild(s); caixa.appendChild(l);
    });
  }
  function marcado(n) { var x = um('[name=' + n + ']:checked', form); return x ? x.value : ''; }
  function mostraHoras() {
    var d = dias[+marcado('dia')], b = marcado('barbeiro'), antes = +marcado('hora'), livres = horas(b, d), fica = livres.indexOf(antes) >= 0 ? antes : livres[0], L = [];
    for (var h = 9; h < fecha(d); h++) L.push({ valor: h, texto: h + 'h', fechado: livres.indexOf(h) < 0, marcado: h === fica });
    opcoes(um('#op-hora'), 'hora', L);
  }
  function troca(el, texto) { // o que mudou no cartão dá um pulinho
    if (el.textContent === texto) return;
    el.textContent = texto;
    if (el.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{ transform: 'translateY(10px)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }
  function resumo() {
    var s = SERVICOS.filter(function (x) { return x.id === marcado('servico'); })[0], d = dias[+marcado('dia')], h = marcado('hora'), b = marcado('barbeiro');
    var nome = h ? quem(b, d, +h) : '', data = nomeDia(d) + ', ' + d.getDate() + ' de ' + MES[d.getMonth()];
    troca(um('#c-hora'), h ? h + 'h' : 'Sem vaga'); troca(um('#c-dia'), data.charAt(0).toUpperCase() + data.slice(1));
    troca(um('#c-servico'), s.nome); troca(um('#c-barbeiro'), nome || b); troca(um('#c-tempo'), s.tempo); troca(um('#c-valor'), s.valor);
    um('#c-recado').textContent = "Olá! Vi o site da Lord's Barber e quero reservar " + s.nome.toLowerCase() + ' com ' + (nome || b) + ', ' + data + (h ? ', às ' + h + 'h.' : '.');
    um('.enviar').disabled = !h; aviso.textContent = ''; cartao.classList.remove('cartao--feito');
  }
  opcoes(um('#op-servico'), 'servico', SERVICOS.map(function (s, i) { return { valor: s.id, texto: s.nome, menor: s.tempo + ', ' + s.valor, marcado: !i }; }));
  opcoes(um('#op-barbeiro'), 'barbeiro', [TANTO].concat(BARBEIROS).map(function (b, i) { return { valor: b, texto: b, marcado: !i }; }));
  opcoes(um('#op-dia'), 'dia', dias.map(function (d, i) { return { valor: i, texto: i < 2 && nomeDia(d).length < 7 ? nomeDia(d) : SEMANA[d.getDay()].slice(0, 3), menor: d.getDate() + '/' + (d.getMonth() + 1), marcado: !i }; }));
  mostraHoras(); resumo();
  form.hidden = false; um('.agenda__sem').hidden = true;
  form.addEventListener('change', function (e) { if (e.target.name === 'dia' || e.target.name === 'barbeiro') mostraHoras(); resumo(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    cartao.classList.add('cartao--feito');
    aviso.textContent = 'Reserva de exemplo. Num site de verdade, essa mensagem chegaria à barbearia para confirmar. Nada foi enviado.';
  });

  /* ----- os botões espalhados pela página já chegam com a escolha feita ----- */
  function escolhe(nome, valor) { var x = todos('[name=' + nome + ']', form).filter(function (i) { return i.value === String(valor) && !i.disabled; })[0]; if (x && !x.checked) { x.checked = true; x.dispatchEvent(new Event('change', { bubbles: true })); } }
  todos('[data-agendar]').forEach(function (a) { a.addEventListener('click', function () { escolhe('servico', a.dataset.agendar); }); });
  todos('a[data-barbeiro]').forEach(function (a) {
    var b = a.dataset.barbeiro, i = 0; while (i < dias.length - 1 && !horas(b, dias[i]).length) i++;
    um('span', a).textContent = 'Livre ' + nomeDia(dias[i]) + ', ' + horas(b, dias[i])[0] + 'h';
    a.setAttribute('aria-label', 'Agendar com ' + b + ', livre ' + nomeDia(dias[i]) + ' às ' + horas(b, dias[i])[0] + 'h');
    a.addEventListener('click', function () { escolhe('barbeiro', b); escolhe('dia', i); escolhe('hora', horas(b, dias[i])[0]); });
  });
  var h0 = horas(TANTO, dias[0])[0];
  todos('[data-proximo]').forEach(function (a) {
    um('span', a).textContent = (a.classList.contains('livre') ? 'Próxima vaga: ' : 'Livre ') + nomeDia(dias[0]) + ', ' + h0 + 'h'; a.hidden = false;
    a.addEventListener('click', function () { escolhe('barbeiro', TANTO); escolhe('dia', 0); escolhe('hora', h0); });
  });

  /* ----- aberto agora? ----- */
  var volta = new Date(hoje);
  if (!(fecha(hoje) && hora < 9)) do { volta.setDate(volta.getDate() + 1); } while (!fecha(volta));
  var aberto = um('#aberto'), f = fecha(hoje), sim = hora >= 9 && hora < f;
  aberto.textContent = sim ? 'Aberto agora, até as ' + f + 'h' : 'Fechado. Abre ' + nomeDia(volta) + ', às 9h';
  aberto.hidden = false;
})();
