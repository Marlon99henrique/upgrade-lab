/* =====================================================================
   VELLORA: o provador e o pedido
   1. Peças e cores (lidas dos cartões da coleção, no index.html)
   2. Provador: veste o manequim
   3. Coleção e looks prontos
   4. Meu pedido: a lista e a mensagem do WhatsApp
   5. Tamanhos
   6. Menu e detalhes
   Nada é enviado: é um site de exemplo. Sem JavaScript, a coleção, os
   looks e a tabela de medidas continuam na página.
   ===================================================================== */
(function () {
  'use strict';
  function um(s, d) { return (d || document).querySelector(s); }
  function todos(s, d) { return Array.prototype.slice.call((d || document).querySelectorAll(s)); }
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IMG = '../../img/exemplos/vellora/';
  var TAMANHOS = ['PP', 'P', 'M', 'G', 'GG'];
  document.documentElement.classList.add('js');
  todos('.arara, .look, .sacola, .filtros, .reguas, [data-por], [data-vestir]').forEach(function (e) { e.hidden = false; });

  /* ----- 1. Peças e cores ----- */
  var PECAS = {};
  todos('.carta').forEach(function (li) {
    var cores = todos('.cor', li).map(function (b) { return { id: b.dataset.cor, nome: b.dataset.nome, tom: b.style.getPropertyValue('--c') }; });
    PECAS[li.dataset.peca] = { id: li.dataset.peca, nome: li.dataset.nome, grupo: li.dataset.grupo, cores: cores, carta: li };
  });
  function nomeDaCor(peca, cor) { return PECAS[peca].cores.filter(function (c) { return c.id === cor; })[0].nome; }
  function arquivo(peca, cor) { return IMG + peca + '-' + cor + '.webp'; }
  function pulsa(e, classe) { e.classList.remove(classe); void e.offsetWidth; e.classList.add(classe); }
  function fala(t) { um('[data-fala]').textContent = t; }

  /* ----- 2. Provador ----- */
  var veste = { cima: 'blusa', baixo: 'saia', vestido: null, casaco: null }, tamanho = 'M', cor = {};
  Object.keys(PECAS).forEach(function (p) { cor[p] = PECAS[p].cores[0].id; });
  var provador = um('.provador'), pano = um('.pano'), lista = um('.look__pecas');

  function noCorpo() { // o que está à vista, de cima para baixo
    var l = veste.vestido ? ['vestido'] : [veste.cima, veste.baixo];
    if (veste.casaco) l.push('casaco');
    return l;
  }
  /* põe a imagem na camada; a peça antiga só sai quando a nova já está pronta */
  function camada(onde, peca) {
    var casa = um('[data-camada="' + onde + '"]'), src = peca ? arquivo(peca, cor[peca]) : '';
    if (casa.dataset.quer === src) return;
    casa.dataset.quer = src;
    var velhas = todos('img', casa);
    function tira() { velhas.forEach(function (v) { v.remove(); }); }
    if (!src) { tira(); return; }
    if (velhas.length === 1 && velhas[0].getAttribute('src') === src) return;
    var nova = new Image(1000, 1800);
    nova.alt = ''; nova.src = src;
    nova.className = 'camada' + (velhas.some(function (v) { return v.src.indexOf('/' + peca + '-') > 0; }) ? '' : ' veste' + (onde === 'casaco' ? ' veste--lado' : ''));
    function entra() {
      if (casa.dataset.quer !== src) return;
      todos('img', casa).forEach(function (v) { v.remove(); });
      casa.appendChild(nova);
    }
    if (nova.decode) nova.decode().then(entra, entra); else nova.onload = entra;
  }
  function bolinhas(peca, atual, aoTrocar) {
    var s = document.createElement('span'); s.className = 'cores'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Cor de ' + PECAS[peca].nome);
    PECAS[peca].cores.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cor'; b.style.setProperty('--c', c.tom);
      b.dataset.cor = c.id; b.setAttribute('aria-label', c.nome); b.setAttribute('aria-pressed', String(c.id === atual));
      b.addEventListener('click', function () { aoTrocar(c.id); });
      s.appendChild(b);
    });
    return s;
  }
  function mostraLook() {
    camada('vestido', veste.vestido); camada('casaco', veste.casaco);
    camada('cima', veste.vestido ? null : veste.cima); camada('baixo', veste.vestido ? null : veste.baixo);
    var pecas = noCorpo(), foco = document.activeElement && lista.contains(document.activeElement) ? [document.activeElement.closest('li').dataset.peca, document.activeElement.dataset.cor] : null;
    lista.textContent = '';
    pecas.forEach(function (p) {
      var li = document.createElement('li'), t = document.createElement('span'), b = document.createElement('b'), s = document.createElement('small');
      li.dataset.peca = p; b.textContent = PECAS[p].nome; s.textContent = nomeDaCor(p, cor[p]);
      t.appendChild(b); t.appendChild(s); li.appendChild(t);
      li.appendChild(bolinhas(p, cor[p], function (c) { cor[p] = c; mostraLook(); }));
      lista.appendChild(li);
    });
    if (foco) { var volta = um('li[data-peca="' + foco[0] + '"] [data-cor="' + foco[1] + '"]', lista); if (volta) volta.focus(); }
    um('.palco .manequim').setAttribute('aria-label', 'Manequim vestido com ' + pecas.map(function (p) { return PECAS[p].nome + ' ' + nomeDaCor(p, cor[p]).toLowerCase(); }).join(' e '));
    Object.keys(PECAS).forEach(function (p) {
      var op = um('#op-' + p); op.checked = pecas.indexOf(p) >= 0;
      var mini = um('label[for="op-' + p + '"] img'), src = IMG + 'mini-' + p + '-' + cor[p] + '.webp';
      if (mini.getAttribute('src') !== src) mini.src = src;
    });
  }
  function por(peca) { // veste uma peça no lugar dela
    if (peca === 'vestido') { veste.vestido = 'vestido'; }
    else if (peca === 'casaco') { veste.casaco = 'casaco'; }
    else { veste.vestido = null; veste[PECAS[peca].grupo] = peca; }
  }
  um('.arara').addEventListener('change', function (e) {
    var p = e.target.value;
    if (p === 'casaco') veste.casaco = e.target.checked ? 'casaco' : null; else por(p);
    mostraLook();
  });
  // baixa a peça antes do clique, quando o mouse ou o dedo chega perto
  um('.arara').addEventListener('pointerover', function (e) {
    if (e.target.matches('input')) new Image().src = arquivo(e.target.value, cor[e.target.value]);
  });
  todos('.tam input').forEach(function (i) { i.addEventListener('change', function () { tamanho = i.value; }); });
  function mudaTamanho(t) { tamanho = t; um('#tam-' + t).checked = true; }

  function vestirLook(texto) { // "gola:preta pantalona:ebano"
    veste.casaco = null; veste.vestido = null;
    texto.split(' ').forEach(function (x) { var d = x.split(':'); cor[d[0]] = d[1]; por(d[0]); });
  }
  /* "Monte por mim": a cortina fecha, troca a roupa e abre */
  var SORTES = ['regata:rosa saia:ameixa', 'blusa:marfim pantalona:ebano', 'gola:cafe camadas:champanhe', 'ombro:azul pantalona:marfim', 'regata:champanhe pantalona:caramelo casaco:areia',
    'blusa:esmeralda saia:champanhe', 'gola:preta saia:esmeralda', 'vestido:floresta', 'gola:marfim pantalona:ebano casaco:marinho', 'ombro:telha camadas:preta', 'blusa:rubi pantalona:marfim', 'regata:preta camadas:rosa'];
  var fila = [], ocupada = false;
  um('[data-sorte]').addEventListener('click', function () {
    if (ocupada) return;
    if (!fila.length) fila = SORTES.slice().sort(function () { return Math.random() - .5; });
    var look = fila.pop();
    if (calmo) { vestirLook(look); mostraLook(); return; }
    look.split(' ').forEach(function (x) { new Image().src = IMG + x.replace(':', '-') + '.webp'; });
    ocupada = true; pulsa(pano, 'pano--troca');
    window.setTimeout(function () { vestirLook(look); mostraLook(); }, 540);
    window.setTimeout(function () { ocupada = false; }, 1300);
  });
  function vaiAoProvador() { window.scrollTo({ top: 0, behavior: calmo ? 'instant' : 'smooth' }); }

  /* ----- 3. Coleção e looks prontos ----- */
  Object.keys(PECAS).forEach(function (p) {
    var li = PECAS[p].carta, minha = PECAS[p].cores[0].id;
    todos('.cor', li).forEach(function (b) {
      b.addEventListener('click', function () {
        minha = b.dataset.cor;
        todos('.cor', li).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        um('[data-nome-cor]', li).textContent = b.dataset.nome;
        var nova = new Image(), foto = um('.camada--peca', li), quer = arquivo(p, minha); nova.src = quer;
        function troca() { if (quer === arquivo(p, minha)) foto.src = quer; }
        if (nova.decode) nova.decode().then(troca, troca); else troca();
      });
    });
    um('[data-provar]', li).addEventListener('click', function () { cor[p] = minha; por(p); mostraLook(); vaiAoProvador(); });
    um('[data-por]', li).addEventListener('click', function () { acrescenta([[p, minha]]); });
  });
  todos('[data-filtro]').forEach(function (b) {
    b.addEventListener('click', function () {
      todos('[data-filtro]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var n = 0;
      todos('.carta').forEach(function (li) { li.hidden = !!b.dataset.filtro && li.dataset.grupo !== b.dataset.filtro; if (!li.hidden) n++; });
      fala(n + (n === 1 ? ' peça' : ' peças'));
    });
  });
  todos('[data-vestir]').forEach(function (b) {
    b.addEventListener('click', function () { vestirLook(b.closest('.convite').dataset.look); mostraLook(); vaiAoProvador(); });
  });
  var filaLooks = um('.looks ul'), arraste = um('.arraste');
  function avisaArraste() { arraste.hidden = arraste.dataset.visto === 'sim' || filaLooks.scrollWidth - filaLooks.clientWidth < 40; }
  filaLooks.addEventListener('scroll', function () { if (filaLooks.scrollLeft > 24) { arraste.dataset.visto = 'sim'; avisaArraste(); } }, { passive: true });
  window.addEventListener('resize', avisaArraste); avisaArraste();

  /* ----- 4. Meu pedido ----- */
  var pedido = [], janela = um('.pedido'), sacola = um('.sacola');
  try { pedido = JSON.parse(sessionStorage.getItem('vellora') || '[]').filter(function (i) { return PECAS[i.peca] && PECAS[i.peca].cores.some(function (c) { return c.id === i.cor; }) && TAMANHOS.indexOf(i.tam) >= 0 && i.qtd > 0; }); } catch (e) { pedido = []; }
  function acrescenta(pecas) {
    pecas.forEach(function (x) {
      var igual = pedido.filter(function (i) { return i.peca === x[0] && i.cor === x[1] && i.tam === tamanho; })[0];
      if (igual) igual.qtd++; else pedido.push({ peca: x[0], cor: x[1], tam: tamanho, qtd: 1 });
    });
    mostraPedido(); abrePedido();
  }
  function abrePedido() { if (!janela.open) { janela.showModal(); janela.scrollTop = 0; } }
  function recado() {
    return "Olá! Vi o site da Vellora e quero este pedido:\n" + pedido.map(function (i) {
      return i.qtd + 'x ' + PECAS[i.peca].nome + ', ' + nomeDaCor(i.peca, i.cor).toLowerCase() + ', tamanho ' + i.tam;
    }).join('\n') + '\nTem na loja?';
  }
  function botao(texto, rotulo, faz, classe) { var b = document.createElement('button'); b.type = 'button'; b.textContent = texto; if (rotulo) b.setAttribute('aria-label', rotulo); if (classe) b.className = classe; b.addEventListener('click', faz); return b; }
  function mostraPedido(foco) {
    var ul = um('.pedido__lista'), total = pedido.reduce(function (s, i) { return s + i.qtd; }, 0), conta = um('[data-conta]');
    if (conta.textContent !== String(total)) { conta.textContent = total; pulsa(conta, 'pula'); }
    sacola.setAttribute('aria-label', 'Meu pedido, ' + total + (total === 1 ? ' peça' : ' peças'));
    um('.pedido__vazio').hidden = total > 0; um('.pedido__pe').hidden = total === 0;
    ul.textContent = '';
    pedido.forEach(function (i, k) {
      var p = PECAS[i.peca], li = document.createElement('li'), im = new Image(76, 86), nome = document.createElement('b'), c = document.createElement('small'), qtd = document.createElement('span'), n = document.createElement('span'), tam = document.createElement('select');
      im.src = IMG + 'mini-' + i.peca + '-' + i.cor + '.webp'; im.alt = '';
      nome.textContent = p.nome; c.textContent = nomeDaCor(i.peca, i.cor); nome.appendChild(c);
      TAMANHOS.forEach(function (t) { var o = document.createElement('option'); o.textContent = t; o.selected = t === i.tam; tam.appendChild(o); });
      tam.className = 'pedido__tam'; tam.setAttribute('aria-label', 'Tamanho de ' + p.nome);
      tam.addEventListener('change', function () {
        var outro = pedido.filter(function (x) { return x !== i && x.peca === i.peca && x.cor === i.cor && x.tam === tam.value; })[0];
        if (outro) { outro.qtd += i.qtd; pedido.splice(k, 1); mostraPedido(); } else { i.tam = tam.value; mostraPedido([k, '.pedido__tam']); }
      });
      qtd.className = 'conta'; n.textContent = i.qtd;
      qtd.appendChild(botao('−', 'Menos uma ' + p.nome, function () { if (i.qtd > 1) { i.qtd--; mostraPedido([k, '.conta button:first-child']); } else { pedido.splice(k, 1); mostraPedido(); } }));
      qtd.appendChild(n);
      qtd.appendChild(botao('+', 'Mais uma ' + p.nome, function () { i.qtd++; mostraPedido([k, '.conta button:last-child']); }));
      [im, nome, qtd, tam, botao('Tirar', 'Tirar ' + p.nome, function () { pedido.splice(k, 1); mostraPedido(); }, 'tira')].forEach(function (e) { li.appendChild(e); });
      ul.appendChild(li);
    });
    um('.recado').textContent = total ? recado() : '';
    if (janela.open) { var alvo = foco ? um(foco[1], ul.children[foco[0]]) : um('[data-fechar]'); if (alvo) alvo.focus({ preventScroll: true }); }
    try { sessionStorage.setItem('vellora', JSON.stringify(pedido)); } catch (e) { /* navegação privada */ }
  }
  um('[data-pedir]').addEventListener('click', function () { acrescenta(noCorpo().map(function (p) { return [p, cor[p]]; })); });
  sacola.addEventListener('click', abrePedido);
  um('[data-fechar]').addEventListener('click', function () { janela.close(); });
  janela.addEventListener('click', function (e) { if (e.target === janela) janela.close(); });

  /* ----- 5. Tamanhos ----- */
  var linhas = todos('.tabela tbody tr'), res = {};
  function serve(coluna, cm) { // o menor tamanho que veste essa medida
    for (var i = 0; i < linhas.length; i++) if (cm <= +linhas[i].children[coluna].textContent) return i;
    return linhas.length;
  }
  function medir() {
    var b = serve(1, +um('#m-busto').value), q = Math.max(serve(2, +um('#m-cintura').value), serve(3, +um('#m-quadril').value));
    res = { cima: b, baixo: q, vestido: Math.max(b, q) };
    Object.keys(res).forEach(function (k) { var e = um('[data-res="' + k + '"]'), t = TAMANHOS[res[k]] || 'GG+'; if (e.textContent !== t) e.textContent = t; });
    linhas.forEach(function (l, i) { l.classList.toggle('meu', i === res.vestido); });
    um('[data-usar-tam]').textContent = 'Usar ' + (TAMANHOS[res.vestido] || 'GG') + ' no provador';
  }
  ['busto', 'cintura', 'quadril'].forEach(function (m) {
    var r = um('#m-' + m);
    r.addEventListener('input', function () { um('#v-' + m).textContent = r.value + ' cm'; pulsa(um('.fita--' + m), 'fita--mexe'); medir(); });
    um('#v-' + m).textContent = r.value + ' cm'; // o navegador pode lembrar a medida de antes
  });
  um('[data-usar-tam]').addEventListener('click', function () { mudaTamanho(TAMANHOS[res.vestido] || 'GG'); vaiAoProvador(); });

  /* ----- 6. Menu e detalhes ----- */
  var cab = um('.cab'), menu = um('.menu');
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
  document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.open = false; });
  function rolar() {
    cab.classList.toggle('rolou', window.scrollY > 30);
    var r = provador.getBoundingClientRect(), look = um('.look');
    look.classList.toggle('look--preso', r.bottom > window.innerHeight + 30);
  }
  window.addEventListener('scroll', rolar, { passive: true }); window.addEventListener('resize', rolar);
  if ('IntersectionObserver' in window) {
    var links = todos('.cab > nav a');
    var olho = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (l) { l.classList.toggle('aqui', l.hash === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    todos('main > section').forEach(function (s) { olho.observe(s); });
  }
  tamanho = (um('.tam input:checked') || um('#tam-M')).value;
  mostraLook(); mostraPedido(); medir(); rolar();
})();
