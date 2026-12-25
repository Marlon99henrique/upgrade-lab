/* =====================================================================
   VITTA MÓVEIS: o que funciona nesta página de exemplo.
   1. pintar a parede do topo   2. andar pela casa   3. filtros e ficha
   4. "Cabe na sua parede?"     Nada é enviado, cobrado ou guardado.
   ===================================================================== */
(function () {
  'use strict';
  var um = function (s, d) { return (d || document).querySelector(s); };
  var todos = function (s, d) { return Array.prototype.slice.call((d || document).querySelectorAll(s)); };
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
  var metros = function (cm) { return (cm / 100).toFixed(2).replace('.', ',') + ' m'; };

  /* ----- 1. Tinta: a cor nova entra em faixas, como um rolo que desce e sobe ----- */
  var fotos = um('.topo__fotos'), atual = 'azul', pintura = null, nomeDaTinta = um('#nome-tinta');
  function acordar(cor) { var i = um('.p-' + cor + ' img'); if (i.loading === 'lazy') i.loading = 'eager'; return i; }
  function pintar(cor) {
    if (cor === atual) return;
    if (pintura) pintura.cancel();
    var velha = um('.p-' + atual), nova = um('.p-' + cor), img = acordar(cor);
    atual = cor;
    todos('picture', fotos).forEach(function (p) { p.classList.remove('por-baixo', 'pintando'); });
    if (calmo.matches || !nova.animate) return;
    velha.classList.add('por-baixo'); nova.classList.add('pintando');
    var N = 6, lado = [], grad = [];
    for (var i = 0; i < N; i++) { lado.push((i * 100 / (N - 1)) + '% ' + (i % 2 ? '100%' : '0%')); grad.push('linear-gradient(#000,#000)'); }
    nova.style.maskImage = nova.style.webkitMaskImage = grad.join(',');
    nova.style.maskPosition = nova.style.webkitMaskPosition = lado.join(',');
    nova.style.maskRepeat = nova.style.webkitMaskRepeat = 'no-repeat';
    var quadros = [];
    for (var q = 0; q <= 12; q++) {
      var t = q / 12 * (1 + (N - 1) * .28);
      quadros.push({ maskSize: grad.map(function (_, i) { return (100 / N + .4) + '% ' + (Math.max(0, Math.min(1, t - i * .28)) * 100).toFixed(1) + '%'; }).join(',') });
    }
    nova.style.maskSize = nova.style.webkitMaskSize = quadros[0].maskSize;
    var vez = cor;
    (img.decode ? img.decode().catch(function () {}) : Promise.resolve()).then(function () {
      if (vez !== atual) return;
      pintura = nova.animate(quadros, { duration: 1300, easing: 'cubic-bezier(.45, .05, .3, 1)', fill: 'forwards' });
      pintura.onfinish = limpar; pintura.oncancel = limpar;
    });
    function limpar() {
      ['maskImage', 'maskPosition', 'maskRepeat', 'maskSize', 'webkitMaskImage', 'webkitMaskPosition', 'webkitMaskRepeat', 'webkitMaskSize'].forEach(function (k) { nova.style[k] = ''; });
      nova.classList.remove('pintando'); velha.classList.remove('por-baixo');
      if (pintura) { pintura.onfinish = pintura.oncancel = null; pintura.cancel(); pintura = null; }
    }
  }
  todos('.tintas input').forEach(function (r) {
    r.addEventListener('change', function () { nomeDaTinta.textContent = r.dataset.nome; pintar(r.value); recado(); });
    r.parentNode.addEventListener('pointerenter', function () { acordar(r.value); });
    if (r.checked && r.value !== 'azul') { nomeDaTinta.textContent = r.dataset.nome; acordar(r.value); atual = r.value; } // o navegador lembrou a escolha
  });

  /* ----- Cabeçalho, menu e botão do WhatsApp ----- */
  var cab = um('.cab'), flutuante = um('.flutuante'), menu = um('.menu');
  function aoRolar() {
    var y = window.scrollY;
    cab.classList.toggle('rolou', y > 40);
    // some no topo do computador (o cabeçalho tem o botão) e no medidor
    var m = um('.medidor').getBoundingClientRect(), s = um('.casa__guia').getBoundingClientRect(), some = (s.height > 0 && s.top < window.innerHeight && s.bottom > window.innerHeight - 90) || (window.innerWidth > 1080 && y < window.innerHeight * .7) || (m.top < window.innerHeight - 90 && m.bottom > window.innerHeight * .5);
    flutuante.classList.toggle('guardado', some);
    flutuante.inert = some;
    andar();
  }
  todos('a', menu).forEach(function (a) { a.addEventListener('click', function () { menu.open = false; }); });
  document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.open = false; });
  if ('IntersectionObserver' in window) {
    var links = todos('.cab nav a');
    var olho = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (l) { l.classList.toggle('aqui', l.hash === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    todos('main > section[id]').forEach(function (s) { olho.observe(s); });
  }

  /* ----- 2. Andar pela casa: no computador, a rolagem leva de um ambiente ao outro ----- */
  var casa = um('.casa'), fila = um('.casa__fila'), trilho = um('.casa__trilho'), sobra = 0;
  var larga = window.matchMedia('(min-width: 1081px) and (min-height: 560px) and (pointer: fine)');
  function medir() {
    var anda = larga.matches && !calmo.matches;
    casa.classList.toggle('casa--anda', anda);
    fila.style.transform = ''; trilho.style.height = ''; sobra = 0;
    if (!anda) return;
    sobra = Math.max(0, fila.offsetWidth - document.documentElement.clientWidth);
    trilho.style.height = (um('.casa__palco').offsetHeight + sobra) + 'px';
    andar();
  }
  function andar() {
    if (!sobra) return;
    var topo = parseFloat(getComputedStyle(um('.casa__palco')).top) || 0;
    var x = Math.max(0, Math.min(sobra, topo - trilho.getBoundingClientRect().top));
    fila.style.transform = 'translate3d(' + -x + 'px,0,0)';
  }
  // pelo teclado, o ambiente do ponto em foco vem para a tela
  fila.addEventListener('focusin', function (e) {
    if (!sobra || !e.target.matches(':focus-visible')) return;
    um('.casa__janela').scrollLeft = 0;
    var c = e.target.closest('.comodo'), topo = parseFloat(getComputedStyle(um('.casa__palco')).top) || 0;
    var x = Math.max(0, Math.min(sobra, c.offsetLeft - (window.innerWidth - c.offsetWidth) / 2));
    window.scrollTo({ top: window.scrollY + trilho.getBoundingClientRect().top - topo + x, behavior: 'instant' });
  });
  // celular: arrastar com o dedo, com aviso, e setas que mostram um pedaço da casa por vez
  var corre = um('.casa__janela'), guia = um('.casa__guia'), comodos = todos('.comodo'), setas = todos('button', guia);
  guia.hidden = false;
  function paradas() { // cada ambiente mais largo que a tela tem duas: o começo e o fim
    var tela = corre.clientWidth, fim = corre.scrollWidth - tela, folga = comodos[0].offsetLeft, L = [];
    comodos.forEach(function (c) {
      [c.offsetLeft - folga, c.offsetLeft + c.offsetWidth + folga - tela].forEach(function (x) {
        x = Math.max(0, Math.min(fim, Math.round(x)));
        if (!L.length || x > L[L.length - 1] + 40) L.push(x);
      });
    });
    return L;
  }
  function ondeEstou() {
    var x = corre.scrollLeft, meio = x + corre.clientWidth / 2, n = 0;
    comodos.forEach(function (c, i) { if (c.offsetLeft <= meio) n = i; });
    var nome = um('h3', comodos[n]).textContent, b = um('b', guia);
    if (b.textContent !== nome) { b.textContent = nome; um('span', guia).textContent = (n + 1) + ' de ' + comodos.length; }
    setas[0].disabled = x < 8;
    setas[1].disabled = x > corre.scrollWidth - corre.clientWidth - 8;
    if (x > 30) casa.classList.add('casa--viu');
  }
  setas.forEach(function (s) {
    s.addEventListener('click', function () {
      var x = corre.scrollLeft, L = paradas(), ir = s.dataset.passo > 0 ? L.filter(function (p) { return p > x + 20; })[0] : L.filter(function (p) { return p < x - 20; }).pop();
      if (ir !== undefined) corre.scrollTo({ left: ir, behavior: calmo.matches ? 'auto' : 'smooth' });
    });
  });
  corre.addEventListener('scroll', ondeEstou, { passive: true });
  ondeEstou();
  // na primeira vez que aparece, a casa dá um empurrãozinho para o lado
  if ('IntersectionObserver' in window && fila.animate) {
    var espia = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      espia.disconnect();
      if (calmo.matches || larga.matches || corre.scrollLeft > 0) return;
      fila.animate([{ transform: 'none' }, { transform: 'translateX(-64px)', offset: .45 }, { transform: 'none' }], { duration: 1300, delay: 350, easing: 'cubic-bezier(.45, 0, .2, 1)' });
    }, { threshold: .6 });
    espia.observe(corre);
  }
  // a etiqueta de cada móvel pula quando o ambiente chega na tela
  if ('IntersectionObserver' in window && fila.animate && !calmo.matches) {
    var chega = new IntersectionObserver(function (es) {
      var vez = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        chega.unobserve(e.target);
        var pulo = e.target.pulo;
        window.setTimeout(function () { pulo.play(); }, 180 * vez++);
      });
    }, { rootMargin: '0px -9% -14% -2%' });
    todos('.ponto').forEach(function (p) {
      p.pulo = um('span', p).animate([{ opacity: 0, scale: .5 }, { opacity: 1, scale: 1.08, offset: .65 }, { opacity: 1, scale: 1 }], { duration: 520, easing: 'ease-out', fill: 'backwards' });
      p.pulo.pause();
      chega.observe(p);
    });
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  window.addEventListener('resize', function () { medir(); aoRolar(); desenhar(); });
  larga.addEventListener('change', medir);

  /* ----- 3. Filtros e ficha ----- */
  var filtros = todos('.filtros button'), conta = um('#conta');
  filtros.forEach(function (b) {
    b.addEventListener('click', function () {
      var n = 0;
      filtros.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      todos('.pecas > li').forEach(function (li) { li.hidden = !!b.dataset.f && li.dataset.cat !== b.dataset.f; if (!li.hidden) n++; });
      conta.textContent = 'Mostrando ' + n + ' peças';
    });
  });
  var PECAS = {};
  todos('.pecas > li').forEach(function (li) {
    PECAS[li.dataset.id] = { nome: um('h3', li).textContent, texto: um('p', li).textContent, l: +li.dataset.l, a: +li.dataset.a, p: +li.dataset.p, mat: li.dataset.mat, artigo: li.dataset.artigo };
  });
  var ficha = um('dialog'), aberta = '';
  var foto = function (tipo, id) { return '../../img/exemplos/vitta-' + tipo + '-' + id + '.webp'; };
  function abrir(id) {
    var p = PECAS[id]; aberta = id;
    um('#f-nome').textContent = p.nome; um('#f-texto').textContent = p.texto;
    um('#f-l').textContent = metros(p.l); um('#f-a').textContent = metros(p.a); um('#f-p').textContent = metros(p.p); um('#f-mat').textContent = p.mat;
    um('#f-foto').src = foto('peca', id); um('#f-foto').alt = p.nome; um('#f-perto').src = foto('perto', id);
    ficha.showModal(); ficha.scrollTop = 0;
  }
  todos('[data-abre]').forEach(function (b) { b.addEventListener('click', function () { abrir(b.dataset.abre); }); });
  um('.fechar').addEventListener('click', function () { ficha.close(); });
  ficha.addEventListener('click', function (e) { if (e.target === ficha) ficha.close(); });
  um('#f-testar').addEventListener('click', function () {
    ficha.close();
    if (!mexeu) { postos = []; mexeu = true; } // tira as peças de amostra
    if (!na(aberta)) { if (postos.length >= 4) postos.pop(); postos.push({ id: aberta }); }
    arrumar(); desenhar();
    um('#cabe').scrollIntoView({ behavior: calmo.matches ? 'auto' : 'smooth' });
  });

  /* ----- 4. Cabe na sua parede? Tudo na mesma escala, em centímetros ----- */
  var ALTURA = 260, FOLGA = 16; // pé-direito e a margem de sombra em volta de cada recorte
  var regua = um('#largura'), parede = um('.quarto__parede'), quarto = um('.quarto'), cota = um('.cota');
  var mexeu = false, postos = [{ id: 'sofa-largo' }, { id: 'mesa-vao' }];
  function na(id) { return postos.filter(function (p) { return p.id === id; })[0]; }
  function total() { return postos.reduce(function (s, p) { return s + PECAS[p.id].l; }, 0); }
  // distribui as peças com espaços iguais
  function arrumar() {
    var vao = Math.max(0, (regua.value - total()) / (postos.length + 1)), x = vao;
    if (regua.value - total() < 0) x = (regua.value - total()) / 2;
    postos.forEach(function (p) { p.x = x; x += PECAS[p.id].l + vao; });
  }
  function escala() { return Math.min(quarto.clientWidth * .97 / regua.value, quarto.clientHeight * .8 / ALTURA); }
  function por(b, p) {
    var k = escala(), d = PECAS[p.id];
    b.style.left = (p.x - FOLGA) * k + 'px'; b.style.width = (d.l + FOLGA * 2) * k + 'px'; b.style.height = (d.a + FOLGA) * k + 'px';
  }
  function desenhar() {
    var k = escala();
    parede.style.width = cota.style.width = regua.value * k + 'px'; parede.style.height = ALTURA * k + 'px';
    um('#medida').textContent = um('span', cota).textContent = metros(regua.value);
    regua.setAttribute('aria-valuetext', metros(regua.value));
    todos('.movel').forEach(function (b) { if (!na(b.dataset.id)) b.remove(); });
    postos.forEach(function (p) {
      var b = um('.movel[data-id="' + p.id + '"]');
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'movel'; b.dataset.id = p.id;
        b.setAttribute('aria-label', PECAS[p.id].nome + ': use as setas para mover');
        var i = document.createElement('img'); i.src = foto('frente', p.id); i.alt = ''; b.appendChild(i);
        arrastar(b); parede.appendChild(b);
      }
      por(b, p);
    });
    todos('.escolhas button').forEach(function (b) {
      var sim = !!na(b.dataset.id); b.setAttribute('aria-pressed', String(sim)); b.disabled = !sim && postos.length >= 4;
    });
    var resta = regua.value - total(), r = um('.resposta');
    r.textContent = !postos.length ? 'Escolha uma peça para testar.'
      : resta < 0 ? (postos.length > 1 ? 'Não cabem. ' : 'Não cabe. ') + (resta <= -100 ? 'Falta ' + metros(-resta) : resta === -1 ? 'Falta 1 cm' : 'Faltam ' + -resta + ' cm') + '.'
      : resta === 0 ? 'Cabe justo, sem folga.' : (postos.length > 1 ? 'Cabem. ' : 'Cabe. ') + (resta >= 100 ? 'Sobra ' + metros(resta) : resta === 1 ? 'Sobra 1 cm' : 'Sobram ' + resta + ' cm') + ' de parede.';
    recado();
  }
  function recado() {
    var nomes = postos.map(function (p) { return PECAS[p.id].artigo + ' ' + PECAS[p.id].nome; }), fim = nomes.pop();
    um('.recado').textContent = 'Olá! Vi o site da Vitta Móveis. Minha parede tem ' + metros(regua.value) + (fim ? ' e quero saber mais ' + (nomes.length ? nomes.join(', ') + ' e ' : '') + fim : '') + '.';
  }
  function mover(p, x) { var l = PECAS[p.id].l; p.x = Math.max(0, Math.min(Math.max(0, regua.value - l), x)); }
  function arrastar(b) {
    var ini = null;
    b.addEventListener('pointerdown', function (e) { ini = { px: e.clientX, x: na(b.dataset.id).x }; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', function (e) { if (!ini) return; var p = na(b.dataset.id); mover(p, ini.x + (e.clientX - ini.px) / escala()); por(b, p); });
    ['pointerup', 'pointercancel'].forEach(function (n) { b.addEventListener(n, function () { ini = null; }); });
    b.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (!d) return;
      e.preventDefault(); var p = na(b.dataset.id); mover(p, p.x + d); por(b, p);
    });
  }
  regua.addEventListener('input', function () { arrumar(); desenhar(); });
  todos('.escolhas button').forEach(function (b) {
    b.addEventListener('click', function () {
      mexeu = true;
      var p = na(b.dataset.id);
      if (p) postos.splice(postos.indexOf(p), 1); else if (postos.length < 4) postos.push({ id: b.dataset.id });
      arrumar(); desenhar();
    });
  });
  um('.medidor').hidden = false; um('.filtros').hidden = false;
  arrumar(); desenhar(); medir(); aoRolar();
  window.addEventListener('load', function () { medir(); aoRolar(); });
})();
