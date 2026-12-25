/* =====================================================================
   LORD'S BARBER: a cadeira que gira, os vídeos dos serviços e o menu
   1. Menu e cabeçalho
   2. As fotos da cadeira (img/exemplos/lord/giro-*)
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

  /* ----- 2. As fotos da cadeira -----
     brutas: as fotos baixadas, ainda fechadas (pouca memória).
     prontas: as abertas, que podem ir para a tela na hora. Só umas dezenas ficam abertas;
     as que não são usadas há mais tempo são soltas. Abrir é feito fora da página, sem travar.
     AVIF tem o dobro de fotos com o mesmo peso; quem não conhece AVIF recebe as WebP. */
  var tipo = celular.matches ? { nome: 'cel', n: 144 } : { nome: 'pc', n: 192 };
  var LIMITE = celular.matches ? 36 : 52;
  var brutas = [], prontas = {}, uso = {}, vez = 0, pinta = [], pintando = false, meia = false;
  var simples = location.protocol === 'file:' || !window.fetch || !window.createImageBitmap;
  function volta(i) { return ((i % tipo.n) + tipo.n) % tipo.n; }
  function repinta() {
    if (pintando) return;
    pintando = true;
    requestAnimationFrame(function () { pintando = false; pinta.forEach(function (f) { f(true); }); });
  }
  function pede(i) {
    i = volta(i); uso[i] = ++vez;
    if (prontas[i] || !brutas[i]) return;
    if (simples) { prontas[i] = brutas[i]; return; }
    prontas[i] = 'abrindo';
    createImageBitmap(brutas[i]).then(function (b) {
      prontas[i] = b;
      var abertas = Object.keys(prontas).filter(function (k) { return prontas[k] !== 'abrindo'; });
      if (abertas.length > LIMITE) {
        abertas.sort(function (a, c) { return uso[a] - uso[c]; }).slice(0, abertas.length - LIMITE)
          .forEach(function (k) { prontas[k].close(); delete prontas[k]; });
      }
      repinta();
    }, function () { delete prontas[i]; });
  }
  function foto(i) { i = volta(i); pede(i); return prontas[i] && prontas[i] !== 'abrindo' ? prontas[i] : null; }
  function perto(i) { // a foto aberta mais próxima, enquanto a certa não chega
    for (var d = 0; d <= tipo.n / 10; d++) {
      var a = prontas[volta(i + d)], b = prontas[volta(i - d)];
      if (a && a !== 'abrindo') return a;
      if (b && b !== 'abrindo') return b;
    }
    return null;
  }
  function posicao(graus) { return (((graus % 360) + 360) % 360) / 360 * tipo.n; }
  function baixa(i, avif) {
    var nome = '../../img/exemplos/lord/giro-' + tipo.nome + '-' + String(i).padStart(avif ? 3 : 2, '0') + (avif ? '.avif' : '.webp');
    if (!simples) return fetch(nome).then(function (r) { if (!r.ok) throw r.status; return r.blob(); });
    return new Promise(function (ok, nao) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = nao; im.src = nome; });
  }
  function carregar() {
    function todas(avif) {
      var ordem = [], visto = {};
      [8, 4, 2, 1].forEach(function (p) { for (var i = 0; i < tipo.n; i += p) if (!visto[i]) { visto[i] = 1; ordem.push(i); } });
      function proximo() {
        if (!ordem.length) return;
        var i = ordem.shift();
        baixa(i, avif).then(function (b) { brutas[i] = b; repinta(); }).catch(function () {}).then(proximo);
      }
      for (var k = 0; k < 8; k++) proximo();
    }
    function semAvif() { meia = true; tipo.n /= 2; todas(false); }
    if (simples) { semAvif(); return; }
    baixa(0, true).then(function (b) { return createImageBitmap(b); }).then(function (b) { b.close(); todas(true); if (agora === alvo) window.setTimeout(afina, 600); }).catch(semAvif);
  }

  /* ----- 3. O giro ----- */
  var tela = um('.quadro__cadeira'), pincel = tela.getContext('2d'), sala = um('.quadro'), cenas = todos('.giro .cena'), dica = um('.giro__dica');
  /* A volta tem velocidade constante: acelera só na saída e freia só na chegada.
     (Descansar em cada cena parecia travamento.) */
  var SAI = .03, CHEGA = .93, DE = 330, ATE = 720, RAMPA = .1;
  var JANELAS = [[-1, 0, .08, .17], [.18, .24, .32, .38], [.41, .47, .58, .65], [.75, .85, 2, 3]];
  var alvo = 0, agora = 0, ultimo = null, andando = false, relogio = 0, ritmo = 0;
  function suave(t) { return t * t * (3 - 2 * t); }
  function angulo(p) {
    var q = Math.max(0, Math.min(1, (p - SAI) / (CHEGA - SAI))), a;
    if (q < RAMPA) a = q * q / (2 * RAMPA);
    else if (q > 1 - RAMPA) a = 1 - RAMPA - (1 - q) * (1 - q) / (2 * RAMPA);
    else a = q - RAMPA / 2;
    return DE + (ATE - DE) * a / (1 - RAMPA);
  }
  /* Rápido, mistura as duas fotos vizinhas (o olho não vê, só sente liso).
     Devagar ou parada, mostra uma foto só: misturar ali deixaria a cadeira borrada. */
  function desenha(forca) {
    var p = posicao(angulo(agora)), i = Math.floor(p), resto = p - i;
    var fotosPorSegundo = Math.abs(ritmo) * (ATE - DE) / (CHEGA - SAI) / 360 * tipo.n;
    if (fotosPorSegundo < 22) { i = Math.round(p); resto = 0; }
    var chave = volta(i) + ':' + resto.toFixed(2);
    if (agora !== alvo) finaNaTela = -1;
    else if (finaNaTela === volta(i)) return; // já está com a foto fina: não troca pela leve
    if (chave === ultimo && !forca) return;
    var lado = ritmo < 0 ? -1 : 1; // abre antes as fotos do lado para onde a cadeira vai
    for (var d = 14; d >= -4; d--) pede(i + d * lado);
    var a = foto(i), b = resto > .03 ? foto(i + 1) : null;
    if (!a) { a = perto(i); b = null; }
    if (!a) return;
    var l = a.naturalWidth || a.width, h = a.naturalHeight || a.height;
    if (tela.width !== l) { tela.width = l; tela.height = h; }
    pincel.globalAlpha = 1; pincel.drawImage(a, 0, 0);
    if (b) { pincel.globalAlpha = resto; pincel.drawImage(b, 0, 0); }
    ultimo = chave;
  }
  /* Parou: entra a foto fina, com todo o detalhe do couro. As do giro são leves para
     baixar depressa, e paradas parecem borradas. Só baixa a do lugar onde parou. */
  var finas = {}, finaNaTela = -1, avisoFina = 0;
  function pedeFina(i) {
    if (simples || meia || !brutas.length) return null;
    if (!finas[i]) {
      finas[i] = fetch('../../img/exemplos/lord/fina-' + tipo.nome + '-' + String(i).padStart(3, '0') + '.avif')
        .then(function (r) { if (!r.ok) throw r.status; return r.blob(); });
      finas[i].catch(function () { delete finas[i]; });
    }
    return finas[i];
  }
  function lugar(p) { return volta(Math.round(posicao(angulo(p)))); }
  function afina() {
    var i = lugar(agora), f = pedeFina(i);
    if (!f || finaNaTela === i) return;
    f.then(function (b) { return createImageBitmap(b); }).then(function (b) {
      var vezes = 0;
      (function clareia() { // entra em 6 quadros, sem piscar
        if (agora !== alvo || lugar(agora) !== i) { b.close(); return; }
        finaNaTela = i; ultimo = null; vezes++;
        if (tela.width !== b.width) { tela.width = b.width; tela.height = b.height; vezes = 6; }
        pincel.globalAlpha = vezes >= 6 ? 1 : .35;
        pincel.drawImage(b, 0, 0);
        if (vezes < 6) requestAnimationFrame(clareia); else b.close();
      })();
    }).catch(function () {});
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
  /* Uma mola leva a cadeira até onde a rolagem está. Como ela guarda o embalo,
     os cliques da roda do mouse emendam um no outro, sem tranco. */
  var MOLA = celular.matches ? 16 : 10;
  function passo(t) {
    var dt = Math.min(.05, relogio ? (t - relogio) / 1000 : .016); relogio = t;
    for (var k = 0; k < 4; k++) {
      ritmo += ((alvo - agora) * MOLA * MOLA - 2 * MOLA * ritmo) * dt / 4;
      agora += ritmo * dt / 4;
    }
    if (Math.abs(alvo - agora) < .001 && Math.abs(ritmo) < .012) { agora = alvo; ritmo = 0; }
    mostra(); desenha();
    if (agora !== alvo) requestAnimationFrame(passo); else { andando = false; relogio = 0; afina(); }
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
    // a rolagem parou: já vai buscando a foto fina do lugar de chegada
    window.clearTimeout(avisoFina);
    avisoFina = window.setTimeout(function () { if (r.bottom > 0) pedeFina(lugar(alvo)); }, 90);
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
    if (!economia) { carregar(); }

    /* as três cadeiras dos barbeiros giram um pouco conforme a página passa, e uma volta com o mouse em cima */
    todos('.cadeira').forEach(function (li) {
      var c = um('canvas', li), base = +li.dataset.angulo, extra = 0, pedido = 0, antes = null, ligado = false;
      function pinte(forca) {
        var r = li.getBoundingClientRect(); if (r.bottom < -80 || r.top > window.innerHeight + 80) return;
        var i = Math.round(posicao(base + extra + (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight * 130));
        if (i === antes && !forca) return;
        for (var d = 4; d >= -4; d--) pede(i + d);
        var q = foto(i) || perto(i); if (!q) return;
        antes = i;
        var w = q.naturalWidth || q.width, h = q.naturalHeight || q.height, l = Math.min(w, h);
        c.getContext('2d').drawImage(q, (w - l) / 2, 0, l, l, 0, 0, 600, 600);
      }
      function rodopio() { extra += (pedido - extra) * .06; if (Math.abs(pedido - extra) < .5) { extra = pedido; ligado = false; } pinte(); if (ligado) requestAnimationFrame(rodopio); }
      function girar() { pedido += 360; if (!ligado) { ligado = true; requestAnimationFrame(rodopio); } }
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
