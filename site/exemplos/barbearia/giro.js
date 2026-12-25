/* =====================================================================
   LORD'S BARBER: a cadeira que gira, os vídeos dos serviços e o menu
   1. Menu e cabeçalho
   2. Os quadros da cadeira (img/exemplos/lord/giro-*.webp)
   3. O giro: a rolagem vira a cadeira e troca o texto
   4. Serviços: a rolagem passa de um para o outro, e o vídeo acompanha
   Sem JavaScript, a sala fica parada e todos os textos aparecem.
   ===================================================================== */
(function () {
  'use strict';
  function um(s, d) { return (d || document).querySelector(s); }
  function todos(s, d) { return Array.prototype.slice.call((d || document).querySelectorAll(s)); }
  var raiz = document.documentElement;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var celular = window.matchMedia('(max-width: 760px)');
  raiz.classList.add('js');
  if (!calmo) raiz.classList.add('gira');

  /* ----- 1. Menu e cabeçalho ----- */
  var cab = um('.cab'), menu = um('.menu'), giro = um('.giro'), barra = um('.barra-agendar'), agenda = um('.agenda');
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
  document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.open = false; });
  if ('IntersectionObserver' in window) {
    var links = todos('.cab nav a');
    var onde = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (l) { l.classList.toggle('aqui', l.hash === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    todos('main > section').forEach(function (s) { onde.observe(s); });
  }

  /* ----- 2. Os quadros: o mais perto do ângulo pedido, entre os que já chegaram ----- */
  var tipo = celular.matches ? { nome: 'cel', n: 72 } : { nome: 'pc', n: 96 };
  var quadros = [], pinta = [];
  function perto(angulo) {
    var i = Math.round((((angulo % 360) + 360) % 360) / 360 * tipo.n) % tipo.n;
    for (var d = 0; d <= tipo.n / 2; d++) {
      var a = quadros[(i + d) % tipo.n] || quadros[(i - d + tipo.n) % tipo.n];
      if (a) return d < 9 ? a : null;
    }
    return null;
  }
  function carregar() {
    var ordem = [], visto = {};
    [8, 4, 2, 1].forEach(function (p) { for (var i = 0; i < tipo.n; i += p) if (!visto[i]) { visto[i] = 1; ordem.push(i); } });
    function proximo() {
      if (!ordem.length) return;
      var i = ordem.shift(), im = new Image();
      im.onload = function () { quadros[i] = im; pinta.forEach(function (f) { f(true); }); proximo(); };
      im.onerror = proximo;
      im.src = '../../img/exemplos/lord/giro-' + tipo.nome + '-' + (i < 10 ? '0' : '') + i + '.webp';
    }
    for (var k = 0; k < 6; k++) proximo();
  }

  /* ----- 3. O giro ----- */
  var tela = um('.quadro__cadeira'), pincel = tela.getContext('2d'), sala = um('.quadro'), cenas = todos('.giro .cena'), dica = um('.giro__dica');
  // [quanto da rolagem, ângulo da cadeira]: ela descansa em cada cena
  var PASSOS = [[0, 330], [.07, 330], [.29, 450], [.39, 465], [.57, 540], [.67, 555], [.9, 720], [1, 720]];
  var JANELAS = [[-1, 0, .1, .2], [.22, .3, .4, .47], [.5, .58, .68, .75], [.8, .9, 2, 3]];
  var alvo = 0, agora = 0, ultimo = null, andando = false, relogio = 0;
  function suave(t) { return t * t * (3 - 2 * t); }
  function angulo(p) {
    for (var i = 1; i < PASSOS.length; i++) {
      if (p <= PASSOS[i][0]) { var a = PASSOS[i - 1], b = PASSOS[i]; return a[1] + (b[1] - a[1]) * suave((p - a[0]) / (b[0] - a[0])); }
    }
    return 720;
  }
  /* As fotos perto da posição atual ficam abertas e prontas na memória; as de longe são
     soltas. Sem isso, o navegador abre cada foto na hora de mostrar e o giro engasga. */
  var prontas = {}, PERTO = 9;
  function prepara(i) {
    if (!window.createImageBitmap) return;
    Object.keys(prontas).forEach(function (k) {
      var d = Math.abs(k - i); d = Math.min(d, tipo.n - d);
      if (d > PERTO + 3) { if (prontas[k].close) prontas[k].close(); delete prontas[k]; }
    });
    for (var d = -PERTO; d <= PERTO; d++) (function (k) {
      if (prontas[k] || !quadros[k]) return;
      prontas[k] = {};
      createImageBitmap(quadros[k]).then(function (b) { if (prontas[k]) prontas[k] = b; else b.close(); }, function () {});
    })((i + d + tipo.n) % tipo.n);
  }
  function foto(k) { return prontas[k] && prontas[k].width ? prontas[k] : quadros[k]; }
  /* andando, mistura as duas fotos vizinhas; parada, mostra uma só, bem nítida */
  function desenha(forca) {
    var p = (((angulo(agora) % 360) + 360) % 360) / 360 * tipo.n, i = Math.floor(p), resto = p - i, i2 = (i + 1) % tipo.n;
    i %= tipo.n;
    if (agora === alvo) { if (resto >= .5) i = i2; resto = 0; }
    var chave = i + ':' + resto.toFixed(2);
    if (chave === ultimo && !forca) return;
    prepara(i);
    var a = quadros[i] ? foto(i) : perto(angulo(agora)); if (!a) return;
    var l = a.naturalWidth || a.width, h = a.naturalHeight || a.height;
    if (tela.width !== l) { tela.width = l; tela.height = h; }
    pincel.globalAlpha = 1; pincel.drawImage(a, 0, 0);
    if (resto > .04 && quadros[i] && quadros[i2]) { pincel.globalAlpha = resto; pincel.drawImage(foto(i2), 0, 0); }
    ultimo = chave;
  }
  function mostra() {
    cenas.forEach(function (c, i) {
      var j = JANELAS[i], v = agora < j[1] ? (agora - j[0]) / (j[1] - j[0]) : agora > j[2] ? 1 - (agora - j[2]) / (j[3] - j[2]) : 1;
      v = suave(Math.max(0, Math.min(1, v)));
      c.style.opacity = v.toFixed(3);
      c.style.visibility = v < .02 ? 'hidden' : 'visible';
      c.style.transform = 'translateY(' + ((1 - v) * (agora < j[1] ? 46 : -46)).toFixed(1) + 'px)';
    });
    sala.style.transform = 'scale(' + (1 + .07 * agora).toFixed(4) + ')';
    dica.style.opacity = Math.max(0, 1 - agora * 14).toFixed(2);
  }
  function passo(t) { // o mesmo ritmo em tela de 60 ou de 120 quadros por segundo
    var dt = relogio ? Math.min(60, t - relogio) : 16; relogio = t;
    agora += (alvo - agora) * (1 - Math.exp(-dt / 120));
    if (Math.abs(alvo - agora) < .0004) agora = alvo;
    mostra(); desenha();
    if (agora !== alvo) requestAnimationFrame(passo); else { andando = false; relogio = 0; }
  }
  function rolar() {
    var y = window.scrollY, r = giro.getBoundingClientRect(), alto = window.innerHeight;
    cab.classList.toggle('rolou', r.bottom < 140);
    var a = agenda.getBoundingClientRect();
    barra.classList.toggle('dentro', r.bottom < alto * .9 && !(a.top < alto * .75 && a.bottom > alto * .3));
    if (calmo) return;
    var topo = parseFloat(getComputedStyle(um('.giro__palco')).top) || 0;
    alvo = Math.max(0, Math.min(1, (topo - r.top) / (r.height - um('.giro__palco').offsetHeight)));
    if (y < 2) alvo = 0;
    if (!andando) { andando = true; requestAnimationFrame(passo); }
  }
  window.addEventListener('scroll', rolar, { passive: true });
  window.addEventListener('resize', rolar);
  if (!calmo) {
    pinta.push(desenha); mostra();
    // quem chega pelo teclado num botão de outra cena vai até ela
    giro.addEventListener('focusin', function (e) {
      var i = cenas.indexOf(e.target.closest('.cena'));
      if (i > 0 && e.target.matches(':focus-visible')) window.scrollTo({ top: window.scrollY + giro.getBoundingClientRect().bottom - window.innerHeight, behavior: 'instant' });
    });
    var economia = navigator.connection && navigator.connection.saveData;
    if (!economia) { if (document.readyState === 'complete') carregar(); else window.addEventListener('load', carregar); }

    /* as três cadeiras dos barbeiros giram um pouco conforme a página passa, e uma volta com o mouse em cima */
    todos('.cadeira').forEach(function (li) {
      var c = um('canvas', li), base = +li.dataset.angulo, extra = 0, pedido = 0, antes = null, ligado = false;
      function pinte(forca) {
        var r = li.getBoundingClientRect(); if (r.bottom < -80 || r.top > window.innerHeight + 80) return;
        var q = perto(base + extra + (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight * 130);
        if (!q || (q === antes && !forca)) return;
        antes = q;
        var l = Math.min(q.naturalWidth, q.naturalHeight); c.getContext('2d').drawImage(q, (q.naturalWidth - l) / 2, 0, l, l, 0, 0, 600, 600);
      }
      function volta() { extra += (pedido - extra) * .06; if (Math.abs(pedido - extra) < .5) { extra = pedido; ligado = false; } pinte(); if (ligado) requestAnimationFrame(volta); }
      function girar() { pedido += 360; if (!ligado) { ligado = true; requestAnimationFrame(volta); } }
      li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') girar(); });
      um('.cadeira__foto', li).addEventListener('click', girar);
      window.addEventListener('scroll', function () { requestAnimationFrame(function () { pinte(); }); }, { passive: true });
      pinta.push(pinte);
    });
  }
  rolar();

  /* ----- 4. Serviços ----- */
  var servicos = todos('.servico'), videos = todos('.servicos__tela video'), telaVista = false;
  function tocar() {
    videos.forEach(function (v) {
      if (v.classList.contains('no-ar') && telaVista && !calmo) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
    });
  }
  var secao = um('.servicos'), palco = um('.servicos__palco'), aberto = null;
  var larga = window.matchMedia('(min-width: 761px) and (min-height: 560px)');
  function abrir(li) {
    if (li !== aberto) {
      aberto = li;
      videos.forEach(function (v) { v.classList.toggle('no-ar', v.dataset.id === li.dataset.id); });
      tocar();
    }
    servicos.forEach(function (s) {
      var a = s === li, todosAbertos = celular.matches;
      s.classList.toggle('servico--aberto', a);
      um('.servico__nome', s).setAttribute('aria-expanded', String(a || todosAbertos));
      um('.servico__mais', s).inert = !a && !todosAbertos;
    });
  }
  function folga() { return secao.offsetHeight - palco.offsetHeight; }
  function inicio() { return secao.getBoundingClientRect().top - (parseFloat(getComputedStyle(palco).top) || 0); }
  function passar() {
    if (raiz.classList.contains('passa')) { // computador: cada serviço tem o seu pedaço da rolagem
      var p = Math.max(0, Math.min(.9999, -inicio() / folga())) * servicos.length, i = Math.floor(p);
      servicos[i].style.setProperty('--anda', (p - i).toFixed(3));
      if (servicos[i] !== aberto) abrir(servicos[i]);
    } else if (celular.matches) { // celular: vale o serviço que está logo abaixo do vídeo
      var linha = window.innerHeight * .66, qual = servicos[0];
      servicos.forEach(function (s) { if (s.getBoundingClientRect().top < linha) qual = s; });
      if (qual !== aberto) abrir(qual);
    }
  }
  function modo() { raiz.classList.toggle('passa', larga.matches && !calmo); abrir(aberto || servicos[0]); passar(); }
  servicos.forEach(function (li, i) {
    um('.servico__nome', li).addEventListener('click', function () {
      if (raiz.classList.contains('passa')) window.scrollTo({ top: window.scrollY + inicio() + folga() * (i + .5) / servicos.length });
      else if (!celular.matches) abrir(li);
    });
  });
  window.addEventListener('scroll', passar, { passive: true });
  window.addEventListener('resize', modo);
  modo();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { telaVista = es[0].isIntersecting; tocar(); }, { rootMargin: '100px 0px' }).observe(um('.servicos__tela'));
  }
})();
