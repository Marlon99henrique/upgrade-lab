/* OS SEIS NÍVEIS: toca o vídeo do nível escolhido quando a vitrine está na tela.
   Toca uma vez e volta para a imagem do topo. Mouse em cima ou dedo segurando pausa.
   A troca de nível é do niveis.css; sem este arquivo, ela continua funcionando. */
(function () {
  'use strict';
  var secao = document.querySelector('.nv');
  if (!secao || !('IntersectionObserver' in window)) return;
  var palco = secao.querySelector('.nv-telas');
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
  var naTela = false, video = null;

  function parar() {
    if (!video) return;
    video.onended = null;
    video.pause();
    video.load(); // mostra de novo a imagem do topo
    video = null;
  }
  function continuar() {
    var p = video && video.play();
    if (p && p.catch) p.catch(function () {});
  }
  function tocar() {
    parar();
    var escolhido = secao.querySelector('.nv-opcao:checked');
    if (!naTela || calmo.matches || !escolhido) return;
    video = secao.querySelector('.nv-tela--' + escolhido.id.slice(2) + ' video');
    if (!video) return;
    video.onended = parar;
    continuar();
  }
  function pausar() { if (video) video.pause(); }

  secao.querySelectorAll('.nv-opcao').forEach(function (o) { o.addEventListener('change', tocar); });
  palco.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pausar(); });
  palco.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') continuar(); });
  palco.addEventListener('touchstart', pausar, { passive: true });
  palco.addEventListener('touchend', continuar);
  palco.addEventListener('touchcancel', continuar);
  calmo.addEventListener('change', tocar);
  new IntersectionObserver(function (e) {
    var agora = e[e.length - 1].isIntersecting;
    if (agora === naTela) return;
    naTela = agora;
    if (agora) tocar(); else parar();
  }, { threshold: 0.35 }).observe(palco);
})();

/* COMPUTADOR: os níveis trocam com a rolagem da página.
   Para deixar a rolagem mais curta ou mais comprida, mude PASSO. */
(function () {
  'use strict';
  var PASSO = 300; // quantos pixels de rolagem cada nível ocupa

  var secao = document.querySelector('.nv');
  if (!secao || !window.CSS || !CSS.supports('selector(:has(a))')) return;
  var trilho = secao.querySelector('.nv-trilho');
  var preso = secao.querySelector('.nv-preso');
  var opcoes = Array.prototype.slice.call(secao.querySelectorAll('.nv-opcao'));
  var barras = Array.prototype.slice.call(secao.querySelectorAll('.nv-barra'));
  var abas = document.querySelector('#servicos .sv-abas');
  var dica = secao.querySelector('.nv-dica');
  var topo = document.getElementById('topo');
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
  var largo = window.matchMedia('(min-width: 1100px) and (min-height: 600px)');

  var modo = '', atual = 0, presoEm = 0, indo = false, fimDaIda = 0, avisar = 0;

  function pintar(i) {
    barras.forEach(function (b, n) { b.classList.toggle('nv-barra--feita', !!modo && n < i); });
    if (dica) dica.textContent = i === opcoes.length - 1 ? 'Último nível' : 'Role para ver o próximo';
  }

  // troca o nível por causa da rolagem (o clique já troca sozinho)
  function trocar(i) {
    if (i === atual) return;
    atual = i;
    opcoes[i].checked = true;
    pintar(i);
    // o vídeo só começa quando o visitante para no nível
    window.clearTimeout(avisar);
    avisar = window.setTimeout(function () { opcoes[atual].dispatchEvent(new CustomEvent('change', { detail: 'rolagem' })); }, 180);
  }

  function chegou() { indo = false; window.clearTimeout(fimDaIda); }

  function aoRolar() {
    if (modo !== 'rola' || indo || !trilho.offsetHeight) return;
    var andou = presoEm - trilho.getBoundingClientRect().top;
    trocar(Math.max(0, Math.min(opcoes.length - 1, Math.floor(andou / PASSO))));
  }

  // clique numa barra (ou setas do teclado): leva a rolagem até aquele nível
  function irPara(i) {
    indo = true;
    window.clearTimeout(fimDaIda);
    fimDaIda = window.setTimeout(function () { chegou(); aoRolar(); }, 1200);
    var y = window.scrollY + trilho.getBoundingClientRect().top - presoEm + (i + 0.5) * PASSO;
    // a rolagem suave do site (movimento.js) precisa saber do pulo
    if (typeof lenis !== 'undefined' && lenis) lenis.scrollTo(y, { duration: 0.6, onComplete: chegou });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  }

  opcoes.forEach(function (o, i) {
    o.addEventListener('change', function (e) {
      if (e.detail === 'rolagem') return;
      atual = i;
      pintar(i);
      if (modo) irPara(i);
    });
  });

  function medir() {
    if (modo !== 'rola' || !trilho.offsetHeight) return;
    var estilo = secao.style;
    var fimAbas = topo ? topo.offsetHeight : 72;
    if (abas) fimAbas += abas.offsetHeight;
    estilo.setProperty('--nv-abas', fimAbas + 'px');
    estilo.setProperty('--nv-passo', PASSO + 'px');
    var alto = preso.offsetHeight;
    // no meio do espaço que sobra embaixo das abas
    presoEm = Math.round(fimAbas + Math.max(12, (window.innerHeight - fimAbas - alto) / 2));
    estilo.setProperty('--nv-alto', alto + 'px');
    estilo.setProperty('--nv-topo', presoEm + 'px');
  }

  function escolherModo() {
    var novo = largo.matches && !calmo.matches ? 'rola' : '';
    if (novo !== modo) {
      modo = novo;
      secao.classList.toggle('nv--rola', modo === 'rola');
      pintar(atual);
    }
    medir();
    aoRolar();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  // quem volta a rolar no meio do caminho manda de novo
  ['wheel', 'touchstart'].forEach(function (nome) { window.addEventListener(nome, chegou, { passive: true }); });
  window.addEventListener('scroll', aoRolar, { passive: true });
  [calmo, largo].forEach(function (m) { m.addEventListener('change', escolherModo); });
  // muda de tamanho ao girar a tela, carregar a letra ou reabrir a aba Sites
  if ('ResizeObserver' in window) new ResizeObserver(function () { medir(); aoRolar(); }).observe(preso);
  window.addEventListener('resize', function () { medir(); aoRolar(); });
  escolherModo();
})();
