/* =====================================================================
   FUNDO EM VÍDEO: QUEM DESENHA
   Cria o fundo (uma tela presa atrás da página) e, a cada rolagem,
   desenha o quadro do vídeo do capítulo, a névoa ou o clarão das trocas
   e o véu que escurece onde tem texto. As contas vêm do js/fundo.js
   (window.Fundo) e o número de quadros, do js/cenas-dados.js (window.CENAS).

   Modos: 'full' (tudo), 'lite' (sem mouse, sem fumaça, troca simples)
   e 'off' (imagens paradas). Com "reduzir movimento", sempre parado.
   Uso (no script do index.html):
     Fundo.cena.iniciar({modo, celular, parado});  Fundo.cena.setModo(modo);
   ===================================================================== */
(function () {
  'use strict';
  var F = window.Fundo, D = window.CENAS;
  if (!F || !D) return;

  var raiz = document.documentElement;
  /* pasta das cenas, a partir de onde este arquivo está (js/../img/cenas/):
     assim a mesma conta serve a uma página em qualquer pasta */
  var eu = document.currentScript;
  var CENAS_DIR = eu && eu.src ? new URL('../img/cenas/', eu.src).href : 'img/cenas/';
  var ORDEM = D.ordem, TROCAS = D.trocas;
  var modo = 'full', celular = false, parado = false;
  var fino = matchMedia('(pointer: fine)').matches;

  var fundo, poster, cena, cx, fumaca, fx, nevoa, clarao, veu;
  var capitulos = [], partes = [], caps = [];
  var W = 0, H = 0, dpr = 1, larguraMedida = 0;
  var mx = 0, my = 0, ax = 0, ay = 0;
  var pedido = false, ligado = false, posterAtual = '', podeCarregar = false;

  /* quadros: imagens[nome][tipo] = [Image|undefined], prontos[nome][tipo] = [bool] */
  var imagens = {}, prontos = {}, pedidas = {};

  function el(tag, classe, id) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (id) e.id = id;
    return e;
  }

  function criar() {
    fundo = el('div', 'fundo', 'fundo');
    fundo.setAttribute('aria-hidden', 'true');
    poster = el('div', 'poster');
    cena = el('canvas', '', 'cena');
    nevoa = el('div', 'nevoa');
    clarao = el('div', 'clarao');
    fumaca = el('canvas', '', 'fumaca');
    veu = el('div', 'veu');
    [poster, cena, nevoa, clarao, fumaca, veu].forEach(function (c) { fundo.appendChild(c); });
    document.body.insertBefore(fundo, document.body.firstChild);
    cx = cena.getContext('2d');
    fx = fumaca.getContext('2d');
  }

  function tipo() { return celular ? 'cel' : 'pc'; }
  function pad(i) { return ('00' + i).slice(-3); }

  /* ---------- carga dos quadros ---------- */
  function carregar(nome, t) {
    var chave = nome + '/' + t;
    if (pedidas[chave]) return pedidas[chave];
    var n = D.quadros[nome][t];
    imagens[nome] = imagens[nome] || {};
    prontos[nome] = prontos[nome] || {};
    imagens[nome][t] = new Array(n);
    prontos[nome][t] = new Array(n);
    for (var k = 0; k < n; k++) prontos[nome][t][k] = false;
    pedidas[chave] = new Promise(function (ok) {
      var falta = n;
      for (var i = 0; i < n; i++) (function (i) {
        var im = new Image();
        im.decoding = 'async';
        im.onload = function () { imagens[nome][t][i] = im; prontos[nome][t][i] = true; fim(); pedir(); };
        im.onerror = fim;
        im.src = CENAS_DIR + nome + '/' + t + '/' + pad(i + 1) + '.webp';
      })(i);
      function fim() { if (--falta === 0) ok(); }
    });
    return pedidas[chave];
  }

  /* pôsteres: pequenos (uns 35 KB cada) e pedidos logo, para a troca de
     capítulo nunca cair numa tela preta enquanto os quadros não chegam */
  var posteres = [];
  function carregarPosteres() {
    if (posteres.length) return;
    ORDEM.forEach(function (nome) {
      var im = new Image();
      im.src = CENAS_DIR + nome + '/poster.webp';
      posteres.push(im);
    });
  }

  /* fila: um grupo de quadros de cada vez, na ordem pedida */
  var fila = Promise.resolve(), naFila = {};
  function enfileirar(nome) {
    var t = tipo(), chave = nome + '/' + t;
    if (naFila[chave]) return;
    naFila[chave] = true;
    fila = fila.then(function () { return carregar(nome, t); });
  }

  /* o capítulo k e o próximo; a fumaça só no modo completo.
     No computador, depois disso, o resto (no celular o resto espera) */
  function precisar(k) {
    if (!podeCarregar) return;
    enfileirar(ORDEM[k]);
    if (modo === 'full') enfileirar('fumaca');
    if (k + 1 < ORDEM.length) enfileirar(ORDEM[k + 1]);
    if (!celular) F.ordemDeCarga(k, ORDEM.length).forEach(function (i) { enfileirar(ORDEM[i]); });
  }

  function cargaEmOrdem() {
    podeCarregar = true;
    precisar(caps.length ? F.capituloEm(scrollY, caps, H) : 0);
  }

  function quadro(nome, p) {
    var t = tipo();
    var lista = prontos[nome] && prontos[nome][t];
    if (!lista) return null;
    var i = F.quadroMaisPerto(lista, p);
    return i < 0 ? null : imagens[nome][t][i];
  }

  /* ---------- medidas ---------- */
  /* o tamanho da tela de desenho só muda quando muda a largura: a barra de
     endereço do celular aparecendo ou sumindo não dá pulo de zoom
     (o .fundo tem a altura da tela grande, 100lvh) */
  function medirTela() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = innerWidth; H = fundo.clientHeight || innerHeight;
    [cena, fumaca].forEach(function (c) {
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      c.style.height = H + 'px';
    });
  }
  function medirCapitulos() {
    caps = capitulos.map(function (c) {
      return { topo: c.getBoundingClientRect().top + scrollY, altura: c.offsetHeight };
    });
    larguraMedida = innerWidth;
  }
  function medir() { medirTela(); medirCapitulos(); pedir(); }

  /* desenha a imagem cobrindo a tela, com zoom e deslocamento (o mouse) */
  function cobrir(ctx, im, zoom, dx, dy) {
    if (!im) return false;
    var cw = ctx.canvas.width, ch = ctx.canvas.height;
    var s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight) * zoom;
    var w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (cw - w) / 2 + dx * dpr, (ch - h) / 2 + dy * dpr, w, h);
    return true;
  }

  /* ---------- desenho ---------- */
  function pedir() { if (ligado && !pedido) { pedido = true; requestAnimationFrame(desenhar); } }

  function desenhar() {
    pedido = false;
    if (!ligado || !caps.length) return;
    var y = scrollY, completo = modo === 'full';

    // mouse com atraso suave (só no modo completo, com ponteiro fino)
    var mover = false, dx = 0, dy = 0;
    if (completo && fino) {
      ax += (mx - ax) * 0.08; ay += (my - ay) * 0.08;
      mover = Math.abs(mx - ax) > 0.001 || Math.abs(my - ay) > 0.001;
      dx = -ax * 22; dy = -ay * 14;
    }

    var troca = F.trocaEm(y, caps, H, completo ? 0.9 : 0.4);
    var k = troca ? (troca.t < 0.5 ? troca.k : troca.k + 1) : F.capituloEm(y, caps, H);
    var nome = ORDEM[k];
    var p = F.progressoNoCapitulo(y, F.faixaDoCapitulo(caps[k], H, k === 0));
    precisar(k);

    // pôster por baixo: aparece enquanto os quadros não chegam
    if (posterAtual !== nome) {
      posterAtual = nome;
      poster.style.backgroundImage = 'url(' + CENAS_DIR + nome + '/poster.webp)';
    }

    var zoom = 1.06, pk = 0, efeito = troca ? TROCAS[troca.k] : '';
    if (troca) pk = F.pico(troca.t);
    if (troca && completo) zoom = F.zoomDaTroca(troca.t);

    cx.clearRect(0, 0, cena.width, cena.height);
    cobrir(cx, quadro(nome, p), zoom, dx, dy);

    // névoa: fumaça que anda com a rolagem + cortina quente no meio
    var fumacaVisivel = troca && completo && efeito === 'nevoa';
    fumaca.style.opacity = fumacaVisivel ? Math.min(1, pk * 1.1).toFixed(3) : '0';
    nevoa.style.opacity = fumacaVisivel ? Math.max(0, (pk - 0.45) / 0.55 * 0.95).toFixed(3) : '0';
    fx.clearRect(0, 0, fumaca.width, fumaca.height);
    if (fumacaVisivel && pk > 0.01) cobrir(fx, quadro('fumaca', troca.t), 1.1 + troca.t * 0.25, dx * 1.6, dy * 1.6);

    // clarão: luz âmbar que enche a tela e baixa já na cena nova
    var claraoVisivel = troca && completo && efeito === 'clarao';
    clarao.style.opacity = claraoVisivel ? pk.toFixed(3) : '0';
    cena.style.filter = claraoVisivel ? 'brightness(' + (1 + pk * 0.8).toFixed(3) + ')' : '';

    // modo leve: a troca é um esmaecer simples
    cena.style.opacity = (troca && !completo) ? (1 - pk).toFixed(3) : '1';

    // véu: mais escuro onde tem texto para ler; o que está com foco
    // (teclado) numa seção escura também deixa o véu escuro
    var alvo = 'claro';
    var ativo = document.activeElement, dono = ativo && ativo.closest && ativo.closest('[data-veu]');
    if (dono && dono.getAttribute('data-veu') === 'escuro') {
      var ra = ativo.getBoundingClientRect();
      if (ra.bottom > 0 && ra.top < H) alvo = 'escuro';
    }
    if (alvo === 'claro') for (var i = 0; i < partes.length; i++) {
      var r = partes[i].getBoundingClientRect();
      if (r.top <= H * 0.5 && r.bottom > H * 0.5) { alvo = partes[i].getAttribute('data-veu'); break; }
    }
    if (veu.getAttribute('data-veu') !== alvo) veu.setAttribute('data-veu', alvo);

    if (mover) pedir();
  }

  /* ---------- ligar e desligar ---------- */
  function aplicar() {
    if (parado || modo === 'off') {
      ligado = false;
      raiz.classList.add('fundo-parado');
      if (fundo) fundo.hidden = true;
      return;
    }
    raiz.classList.remove('fundo-parado');
    if (!fundo) criar();
    fundo.hidden = false;
    ligado = true;
    medir();
    carregarPosteres();
    // os quadros só começam a descer depois que a página carregou (não disputam com o texto)
    if (document.readyState === 'complete') cargaEmOrdem();
    else addEventListener('load', cargaEmOrdem, { once: true });
  }

  var ouvindo = false;
  function ouvir() {
    if (ouvindo) return;
    ouvindo = true;
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', function () {
      if (!ligado) return;
      // só a altura mudou (barra de endereço do celular): não mede nada de novo
      if (innerWidth !== larguraMedida) { medirTela(); medirCapitulos(); }
      pedir();
    });
    addEventListener('focusin', pedir);
    addEventListener('load', function () { if (ligado) medir(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (ligado) medir(); });
    if (fino) addEventListener('pointermove', function (e) {
      mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; pedir();
    }, { passive: true });
  }

  F.cena = {
    iniciar: function (o) {
      modo = o.modo || 'full'; celular = !!o.celular; parado = !!o.parado;
      capitulos = [].slice.call(document.querySelectorAll('.capitulo'));
      partes = [].slice.call(document.querySelectorAll('[data-veu]'));
      ouvir();
      aplicar();
    },
    setModo: function (m) {
      if (m === modo) return;
      modo = m;
      aplicar();
    }
  };
})();
