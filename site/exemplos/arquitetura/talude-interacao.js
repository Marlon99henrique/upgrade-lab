/* =====================================================================
   TALUDE-INTERACAO.JS: o que responde ao visitante na Talude.

   Funciona também com "reduzir movimento" (aí nada desliza, só troca).
   O movimento de rolagem fica no talude.js. Sem este arquivo a página
   continua completa: as fichas abrem no lugar, o painel do contato não
   aparece e fica só o botão.

   - menu:      mostra a seção atual, fecha ao escolher; no celular o
                cabeçalho sai ao descer e volta ao subir.
   - fichas:    "Ver a ficha" abre a janela do projeto.
   - sol:       a barra de hora do desenho "O corte".
   - contato:   monta a mensagem e desenha o terreno.
   - perguntas: abrem e fecham deslizando.
   - canto:     o botão do WhatsApp entra depois do topo.
   ===================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduzir = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function cada(lista, f) { Array.prototype.forEach.call(lista, f); }
  function limitar(v, min, max) { return Math.min(max, Math.max(min, v)); }

  /* ---------- Menu ---------- */
  function iniciarMenu() {
    var cabecalho = document.querySelector('.cabecalho');
    var menu = document.querySelector('.menu');
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
    document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !menu.open) return;
      menu.open = false;
      menu.querySelector('summary').focus();
    });
    menu.addEventListener('toggle', function () { cabecalho.classList.toggle('cabecalho--aberto', menu.open); });

    var secoes = document.querySelectorAll('main > section[id]');
    var links = document.querySelectorAll('.cabecalho__nav a, .menu__painel a');
    var ancora = window.scrollY;
    function aoRolar() {
      var linha = window.innerHeight * 0.4, atual = '';
      cada(secoes, function (s) { if (s.getBoundingClientRect().top <= linha) atual = s.id; });
      cada(links, function (a) {
        if (a.getAttribute('href') === '#' + atual) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      // só reage depois de 12 px na mesma direção (tremida do dedo não conta)
      var y = limitar(window.scrollY, 0, html.scrollHeight - window.innerHeight);
      var escondido = cabecalho.classList.contains('cabecalho--escondido');
      if (y < 200 || menu.open || cabecalho.querySelector(':focus-visible')) {
        cabecalho.classList.remove('cabecalho--escondido');
        ancora = y;
        return;
      }
      ancora = escondido ? Math.max(ancora, y) : Math.min(ancora, y);
      if (Math.abs(y - ancora) > 12) { cabecalho.classList.toggle('cabecalho--escondido', !escondido); ancora = y; }
    }
    window.addEventListener('scroll', aoRolar, { passive: true });
    window.addEventListener('resize', aoRolar);
    cabecalho.addEventListener('focusin', aoRolar);
    aoRolar();
  }

  /* ---------- Fichas dos projetos ---------- */
  function iniciarFichas() {
    var janela = document.querySelector('.prancheta');
    var projetos = document.querySelectorAll('.projeto');
    if (!janela || typeof janela.showModal !== 'function') return; // as fichas abrem no lugar
    var atual = 0, origem = null;
    var foto = document.createElement('img');
    janela.querySelector('.prancheta__foto').appendChild(foto);

    function mostrar(i) {
      atual = (i + projetos.length) % projetos.length;
      var p = projetos[atual];
      var img = p.querySelector('.prancha img');
      foto.removeAttribute('srcset');
      foto.src = img.currentSrc || img.src; // já carregada: aparece na hora
      foto.srcset = img.srcset;
      foto.sizes = '(min-width: 900px) 620px, 100vw';
      foto.alt = img.alt;
      janela.querySelector('.prancheta__conta').textContent = '0' + (atual + 1) + ' de 0' + projetos.length;
      janela.querySelector('.prancheta__nome').textContent = p.querySelector('.projeto__nome').textContent;
      janela.querySelector('.prancheta__tipo').textContent = p.querySelector('.projeto__tipo').textContent;
      janela.querySelector('.prancheta__ficha').replaceChildren(p.querySelector('.ficha__corpo').cloneNode(true));
      janela.scrollTop = 0;
      janela.querySelector('.prancheta__lado').scrollTop = 0;
    }
    function abrir(i, quem) {
      origem = quem;
      mostrar(i);
      janela.showModal();
      janela.querySelector('.prancheta__nome').focus({ preventScroll: true });
      html.classList.add('com-janela');
    }
    cada(projetos, function (p, i) {
      var botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'projeto__abrir';
      botao.textContent = 'Ver a ficha';
      botao.setAttribute('aria-label', 'Ver a ficha da ' + p.querySelector('.projeto__nome').textContent);
      botao.setAttribute('aria-haspopup', 'dialog');
      p.querySelector('.ficha').hidden = true;
      p.querySelector('.projeto__legenda').appendChild(botao);
      p.classList.add('projeto--abre');
      botao.addEventListener('click', function () { abrir(i, botao); });
      p.querySelector('.prancha').addEventListener('click', function () { abrir(i, botao); });
    });
    cada(janela.querySelectorAll('[data-passo]'), function (b) {
      b.addEventListener('click', function () { mostrar(atual + Number(b.getAttribute('data-passo'))); });
    });
    janela.querySelector('.prancheta__fechar').addEventListener('click', function () { janela.close(); });
    janela.addEventListener('click', function (e) { if (e.target === janela) janela.close(); });
    janela.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') mostrar(atual + 1);
      if (e.key === 'ArrowLeft') mostrar(atual - 1);
    });
    janela.addEventListener('close', function () {
      html.classList.remove('com-janela');
      if (origem) origem.focus({ preventScroll: true });
    });
  }

  /* ---------- O sol do corte ----------
     O vale fica à esquerda (nascente) e o morro à direita (poente). O raio
     passa pela ponta do beiral (440,180) e cai no piso da sala (y = 340),
     que vai do vidro (x = 480) até a parede (x = 760). */
  function iniciarSol() {
    var caixa = document.querySelector('.hora');
    var barra = caixa.querySelector('input');
    var valor = caixa.querySelector('output');
    var frase = caixa.querySelector('.hora__frase');
    var sol = document.querySelector('.corte__sol');
    var letra = document.querySelector('.corte__letras [data-camada="4"]');
    var raios = document.querySelector('.corte__luz');
    var claridade = document.querySelector('.corte__claridade');
    var mexeu = false;

    function desenhar() {
      var hora = Number(barra.value);
      var angulo = (hora - 6) / 12 * Math.PI;          // 0 = nasce, PI = se põe
      var cos = Math.cos(angulo);
      var sx = 560 - (cos > 0 ? 320 : 560) * cos, sy = 300 - 290 * Math.sin(angulo);
      sol.setAttribute('cx', sx.toFixed(1));
      sol.setAttribute('cy', sy.toFixed(1));
      letra.setAttribute('x', (sx - 8).toFixed(1));
      letra.setAttribute('y', (sy + 8).toFixed(1));
      var dx = Math.cos(angulo), dy = Math.sin(angulo); // para onde a luz anda
      var alvos = [], luz = '';
      var tan = dy / dx;
      var piso = dx > 0.01 ? 440 + 160 / tan : 0;       // até onde o sol entra
      if (piso > 482) {
        var alto = Math.max(186, 180 + 40 * tan), fim = Math.min(piso, 760);
        luz = 'M480 ' + alto.toFixed(1) + (piso > 760 ? ' L760 ' + (180 + 320 * tan).toFixed(1) + ' L760 340' : ' L' + fim.toFixed(1) + ' 340') + ' L480 340 Z';
        [0.12, 0.5, 0.9].forEach(function (k) { alvos.push([480 + (fim - 480) * k, 340]); });
      } else if (dx > -0.35) alvos = [[520, 180], [700, 180], [880, 180]]; // bate no telhado
      else alvos = [[760, 180], [900, 180], [1000, 180]];
      claridade.setAttribute('d', luz);
      var longe = luz ? 300 : 130;
      raios.setAttribute('d', alvos.map(function (a) {
        return 'M' + (a[0] - dx * longe).toFixed(1) + ' ' + (a[1] - dy * longe).toFixed(1) + ' L' + a[0].toFixed(1) + ' ' + a[1];
      }).join(' '));
      var h = Math.floor(hora), m = Math.round((hora - h) * 60);
      var texto = h + 'h' + (m ? (m < 10 ? '0' : '') + m : '');
      valor.textContent = texto;
      barra.setAttribute('aria-valuetext', texto);
      barra.style.setProperty('--cheia', ((hora - 7) / 10 * 100).toFixed(1) + '%');
      var f = hora < 9 ? 'O sol baixo entra fundo e aquece a sala.'
        : piso > 482 ? 'O sol sobe, e o beiral começa a fazer sombra.'
        : hora < 13.5 ? 'Sol alto: o beiral segura tudo, e a sala fica fresca.'
        : 'O sol passou para o lado do morro: a sala segue clara, sem calor direto.';
      if (frase.textContent !== f) frase.textContent = f;
    }
    barra.addEventListener('input', function () { mexeu = true; desenhar(); });
    caixa.hidden = false;
    desenhar();

    // Quando o desenho termina, o sol anda sozinho uma vez, para mostrar que mexe
    if (reduzir || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (vistos, olho) {
      if (!vistos[vistos.length - 1].isIntersecting) return;
      olho.disconnect();
      var espera = window.setInterval(function () {
        if (mexeu) { window.clearInterval(espera); return; }
        var camada = document.querySelector('.corte__camada[data-camada="4"]');
        if (html.classList.contains('movimento-ligado') && Number(camada.style.getPropertyValue('--d')) < 0.95) return;
        window.clearInterval(espera);
        var inicio = window.performance.now();
        (function passo(agora) {
          if (mexeu) return;
          var t = limitar((agora - inicio) / 2600, 0, 1);
          barra.value = 8 + 2 * (0.5 - Math.cos(t * Math.PI) / 2);
          desenhar();
          if (t < 1) window.requestAnimationFrame(passo);
        })(inicio);
      }, 200);
    }, { threshold: 0.8 }).observe(barra);
  }

  /* ---------- Contato: a mensagem e o desenho do terreno ---------- */
  function iniciarContato() {
    var painel = document.querySelector('.montar');
    var IDEIAS = { casa: 'uma casa nova', interiores: 'um projeto de interiores', reforma: 'uma reforma' };
    var TERRENOS = {
      plano: 'O terreno é plano.', sobe: 'O terreno sobe a partir da rua.',
      desce: 'O terreno desce a partir da rua.', nenhum: 'Ainda estou procurando o terreno.'
    };
    // alturas do chão em x = 0, 150, 260 e 400, e a altura da casa
    var FORMAS = {
      plano: [96, 96, 96, 96, 36], nenhum: [96, 96, 96, 96, 0], sobe: [116, 106, 74, 60, 36],
      desce: [48, 60, 98, 112, 36], predio: [96, 96, 96, 96, 84]
    };
    var partes = {};
    cada(painel.querySelectorAll('[data-parte]'), function (p) { partes[p.getAttribute('data-parte')] = p; });
    var balao = painel.querySelector('.montar__balao');
    var agora = FORMAS.plano.slice(), quadro = 0;

    function valor(nome) {
      var r = painel.querySelector('input[name="' + nome + '"]:checked');
      return r ? r.value : '';
    }
    function riscar(f) {
      var chao = 'M0 ' + f[0] + ' L150 ' + f[1] + ' L260 ' + f[2] + ' L400 ' + f[3];
      partes.chao.setAttribute('d', chao);
      partes.terra.setAttribute('d', chao + ' V130 H0 Z');
      // a casa pousa no ponto mais alto e desce pilares até o chão
      var piso = Math.min(f[1], f[2]), teto = piso - f[4];
      partes.casa.setAttribute('d', f[4] < 2 ? '' : 'M150 ' + teto + ' H260 M160 ' + teto + ' V' + piso + ' H250 V' + teto);
      var apoio = '';
      if (f[4] > 2) {
        [165, 205, 245].forEach(function (x) {
          var y = f[1] + (f[2] - f[1]) * (x - 150) / 110;
          if (y - piso > 3) apoio += 'M' + x + ' ' + piso + ' V' + y.toFixed(1) + ' ';
        });
        for (var y = teto + 24; y < piso - 8; y += 24) if (f[4] > 50) apoio += 'M160 ' + y + ' H250 ';
      }
      partes.apoio.setAttribute('d', apoio);
    }
    function ir(forma) {
      window.cancelAnimationFrame(quadro);
      var de = agora.slice(), para = FORMAS[forma];
      if (reduzir) { agora = para.slice(); riscar(agora); return; }
      var inicio = window.performance.now();
      (function passo(t) {
        var k = limitar((t - inicio) / 520, 0, 1);
        k = 1 - Math.pow(1 - k, 3);
        agora = de.map(function (v, i) { return v + (para[i] - v) * k; });
        riscar(agora);
        if (k < 1) quadro = window.requestAnimationFrame(passo);
      })(inicio);
    }
    function atualizar() {
      var ideia = valor('ideia') || 'casa', nova = ideia === 'casa';
      painel.querySelector('[data-para="terreno"]').hidden = !nova;
      painel.querySelector('[data-para="imovel"]').hidden = nova;
      var texto = 'Olá! Vi o site da Talude e quero conversar sobre ' + IDEIAS[ideia] + '.';
      if (nova && valor('terreno')) texto += ' ' + TERRENOS[valor('terreno')];
      if (!nova && valor('imovel')) texto += ' O imóvel é ' + valor('imovel') + '.';
      if (balao.textContent !== texto) balao.textContent = texto;
      ir(nova ? valor('terreno') || 'plano' : valor('imovel') === 'um apartamento' ? 'predio' : 'plano');
    }
    painel.addEventListener('change', atualizar);
    painel.addEventListener('submit', function (e) { e.preventDefault(); });
    // "Conversar sobre uma reforma" (em O que fazemos) já chega com a escolha feita
    cada(document.querySelectorAll('[data-escolher]'), function (a) {
      a.addEventListener('click', function () {
        painel.querySelector('input[value="' + a.getAttribute('data-escolher') + '"]').checked = true;
        atualizar();
      });
    });
    painel.hidden = false;
    atualizar();
  }

  /* ---------- Perguntas ---------- */
  function iniciarPerguntas() {
    if (reduzir) return;
    cada(document.querySelectorAll('.pergunta'), function (item) {
      var titulo = item.querySelector('summary'), animacao = null;
      titulo.addEventListener('click', function (e) {
        e.preventDefault();
        var de = item.offsetHeight;
        var abrir = !item.open || item.classList.contains('fechando');
        if (animacao) animacao.cancel();
        item.open = true;
        item.classList.toggle('fechando', !abrir);
        var borda = item.offsetHeight - item.clientHeight;
        var para = abrir ? item.offsetHeight : titulo.offsetHeight + borda;
        item.style.overflow = 'hidden';
        animacao = item.animate({ height: [de + 'px', para + 'px'] }, { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
        animacao.onfinish = function () {
          if (!abrir) item.open = false;
          item.classList.remove('fechando');
          item.style.overflow = '';
          animacao = null;
        };
      });
    });
  }

  /* ---------- Botão do canto: sai no topo e no contato ---------- */
  function iniciarCanto() {
    var canto = document.querySelector('.flutuante');
    var topo = document.querySelector('.topo');
    var contato = document.querySelector('.contato');
    function mover() {
      var c = contato.getBoundingClientRect();
      var sair = topo.getBoundingClientRect().bottom > 80 || (c.top < window.innerHeight * 0.75 && c.bottom > 0);
      canto.toggleAttribute('data-escondido', sair);
      canto.inert = sair;
    }
    mover();
    window.addEventListener('scroll', mover, { passive: true });
    window.addEventListener('resize', mover);
  }

  // cada parte sozinha: se uma falhar, as outras continuam
  [iniciarMenu, iniciarFichas, iniciarSol, iniciarContato, iniciarPerguntas, iniciarCanto].forEach(function (parte) {
    try { parte(); } catch (erro) { if (window.console) console.error(erro); }
  });
})();
