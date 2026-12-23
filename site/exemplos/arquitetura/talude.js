/* =====================================================================
   TALUDE.JS: o movimento do site de exemplo Talude Arquitetura.

   Regra de ouro: tudo aparece pronto por padrão. O CSS só esconde ou
   anima alguma coisa debaixo de html.movimento-ligado, classe que o
   <head> liga quando a pessoa NÃO pediu "reduzir movimento". Se este
   arquivo não rodar em 2,5 s (ou der erro), a classe sai e a página
   fica parada e completa.

   O que se mexe (para desligar uma parte, tire o nome da lista PARTES):
   - cabecalhoSolto:   cabeçalho transparente em cima da foto do topo.
   - fotoDoTopo:       a foto do topo desce mais devagar que a página.
   - entradas:         rótulos, títulos, textos e fotos aparecem ao rolar.
   - manifesto:        as palavras do manifesto acendem com a rolagem.
   - corte:            o desenho da casa na encosta se desenha ao rolar.
   - fotoQueSegue:     em "O que fazemos", a foto segue o mouse.
   ===================================================================== */
(function () {
  'use strict';

  var raiz = document.documentElement;
  if (!raiz.classList.contains('movimento-ligado')) return;

  /* Rolagem: uma função por quadro, só quando a página mexe. */
  var aoRolar = [];
  var pedido = false;
  function rodarRolagem() {
    pedido = false;
    for (var i = 0; i < aoRolar.length; i++) aoRolar[i]();
  }
  function pedirQuadro() {
    if (!pedido) { pedido = true; requestAnimationFrame(rodarRolagem); }
  }

  /* Quanto (de 0 a 1) a pessoa já rolou por dentro de um elemento. */
  function progresso(el, inicio, fim) {
    var r = el.getBoundingClientRect();
    var h = window.innerHeight;
    var total = r.height + h * (inicio - fim);
    var andou = h * inicio - r.top;
    return Math.min(1, Math.max(0, andou / total));
  }

  function cabecalhoSolto() {
    var cab = document.querySelector('.cabecalho');
    if (!cab) return;
    aoRolar.push(function () {
      cab.classList.toggle('cabecalho--solto', window.scrollY < 40);
    });
  }

  function fotoDoTopo() {
    var img = document.querySelector('.topo__foto img');
    var topo = document.querySelector('.topo');
    if (!img || !topo) return;
    aoRolar.push(function () {
      var y = Math.min(window.scrollY, topo.offsetHeight);
      img.style.setProperty('--t-desce', (y * 0.3).toFixed(1) + 'px');
      img.style.setProperty('--t-zoom', (1 + y / topo.offsetHeight * 0.06).toFixed(3));
    });
  }

  function entradas() {
    var alvos = document.querySelectorAll('main [data-entrada], [data-revelar], .rodape__gigante');
    if (!('IntersectionObserver' in window)) {
      alvos.forEach(function (el) { el.classList.add('visivel'); });
      return;
    }
    var olho = new IntersectionObserver(function (vistos) {
      vistos.forEach(function (v) {
        if (!v.isIntersecting) return;
        v.target.classList.add('visivel');
        olho.unobserve(v.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    alvos.forEach(function (el, i) {
      // pequenos atrasos para itens vizinhos não subirem juntos
      if (el.matches('.passo, .servico')) el.style.transitionDelay = (i % 3) * 0.08 + 's';
      olho.observe(el);
    });
  }

  function manifesto() {
    var frase = document.querySelector('[data-palavras]');
    if (!frase) return;
    var palavras = frase.textContent.trim().split(/\s+/);
    frase.textContent = '';
    var spans = palavras.map(function (p, i) {
      var s = document.createElement('span');
      s.className = 'palavra';
      s.textContent = p;
      frase.appendChild(s);
      if (i < palavras.length - 1) frase.appendChild(document.createTextNode(' '));
      return s;
    });
    aoRolar.push(function () {
      var p = progresso(frase, 0.85, 0.45);
      var acesas = Math.round(p * spans.length);
      for (var i = 0; i < spans.length; i++) spans[i].classList.toggle('acesa', i < acesas);
    });
  }

  function corte() {
    var secao = document.querySelector('.corte');
    if (!secao) return;
    var camadas = secao.querySelectorAll('.corte__camada');
    var letras = secao.querySelectorAll('.corte__letras text');
    var etapas = secao.querySelectorAll('.corte__etapas li');
    var n = camadas.length;
    aoRolar.push(function () {
      var largo = window.innerWidth >= 1024;
      // No computador a seção é alta e o desenho fica preso: usa a altura
      // toda. No celular, desenha enquanto o desenho passa pela tela.
      var p = largo ? progresso(secao, 0.2, 0.95) : progresso(secao.querySelector('svg'), 0.95, 0.5);
      p = Math.min(1, p * 1.15);
      for (var i = 0; i < n; i++) {
        var d = Math.min(1, Math.max(0, p * n - i));
        camadas[i].style.setProperty('--d', d.toFixed(3));
        var acesa = d > 0.05;
        if (letras[i]) letras[i].classList.toggle('acesa', acesa);
        if (etapas[i]) etapas[i].classList.toggle('acesa', acesa);
      }
    });
  }

  function fotoQueSegue() {
    var secao = document.querySelector('.fazemos');
    if (!secao || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    // A caixa só existe com movimento e mouse: sem isso, cada linha
    // mostra a própria foto.
    var caixa = document.createElement('div');
    caixa.className = 'fazemos__flutuante';
    caixa.setAttribute('aria-hidden', 'true');
    var img = document.createElement('img');
    img.alt = '';
    caixa.appendChild(img);
    secao.appendChild(caixa);
    document.querySelectorAll('.servico').forEach(function (linha) {
      var foto = linha.querySelector('.servico__foto');
      function seguir(e) {
        caixa.style.setProperty('--mx', (e.clientX + 24) + 'px');
        caixa.style.setProperty('--my', (e.clientY - 160) + 'px');
      }
      linha.addEventListener('mouseenter', function (e) {
        if (window.innerWidth < 900) return; // em tela estreita a foto fica na linha
        seguir(e); // já nasce ao lado do mouse, mesmo quando foi a página que rolou
        if (foto) img.src = foto.currentSrc || foto.src;
        caixa.classList.add('ligada');
      });
      linha.addEventListener('mouseleave', function () { caixa.classList.remove('ligada'); });
      linha.addEventListener('mousemove', seguir);
    });
  }

  var PARTES = [cabecalhoSolto, fotoDoTopo, entradas, manifesto, corte, fotoQueSegue];

  function iniciar() {
    try {
      PARTES.forEach(function (parte) { parte(); });
      window.addEventListener('scroll', pedirQuadro, { passive: true });
      window.addEventListener('resize', pedirQuadro);
      rodarRolagem();
      window.taludePronto = true;
    } catch (erro) {
      // Qualquer erro: tudo volta a aparecer, parado.
      raiz.classList.remove('movimento-ligado');
      if (window.console) console.error(erro);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
