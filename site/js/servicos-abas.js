/* Seção Serviços: mostra uma solução por vez (abas).
   Sem JavaScript, as abas ficam escondidas e as três soluções aparecem uma embaixo da outra.
   Links para #sites, #atendimento ou #automacao (da seção O problema e do celular do topo)
   abrem a aba certa. Setas do teclado trocam de aba. */
(function () {
  'use strict';

  /* Até onde vão as abas presas no alto. Usa a posição em que elas grudam, e não a do momento:
     quando o painel novo é bem mais curto, elas saem da tela por um instante. */
  function fimDasAbas(abas) {
    // sem a transição, para ler onde as abas vão parar e não onde estão no meio do caminho
    abas.style.transition = 'none';
    var fim = (parseFloat(getComputedStyle(abas).top) || 0) + abas.offsetHeight;
    abas.style.transition = '';
    // ao subir, o cabeçalho recolhido volta e empurra as abas para baixo
    var cabecalho = document.getElementById('topo');
    if (cabecalho && document.documentElement.classList.contains('topo-escondido')) fim += cabecalho.offsetHeight;
    return fim;
  }

  // topo do painel sem contar o deslize de entrada (sv-entra)
  function topoFinal(painel) {
    var m = getComputedStyle(painel).transform;
    var desliza = m && m !== 'none' ? parseFloat(m.replace(')', '').split(',')[5]) || 0 : 0;
    return painel.getBoundingClientRect().top - desliza;
  }

  /* Botões "Ver o próximo": vai direto ao começo, sem deslizar. Enquanto a roda do mouse ainda
     está girando (até 1 s depois do último toque), o navegador ignora a rolagem pedida pela
     página, e o visitante ficava no meio do conteúdo novo. Por isso insiste até a página parar no
     lugar (no máximo 2,4 s) e desiste se o visitante voltar a rolar depois de uma pausa.
     falta() diz quantos pixels faltam até o começo. */
  var conferindo = 0;
  function pararNoComeco(falta) {
    window.clearInterval(conferindo);
    var certas = 0, vezes = 0, ultimaRoda = Date.now();
    function parar() {
      window.clearInterval(conferindo);
      window.removeEventListener('wheel', girou);
      window.removeEventListener('touchstart', parar);
      window.removeEventListener('keydown', parar);
    }
    function girou() {
      // giro seguido é o embalo de antes do clique; depois de uma pausa, é de propósito
      if (Date.now() - ultimaRoda > 200) parar();
      ultimaRoda = Date.now();
    }
    function acertar() {
      var px = falta();
      if (Math.abs(px) > 2) {
        certas = 0;
        window.scrollBy({ top: px, behavior: 'instant' });
      } else certas += 1;
      vezes += 1;
      if (certas >= 5 || vezes >= 40) parar();
    }
    window.addEventListener('wheel', girou, { passive: true });
    window.addEventListener('touchstart', parar, { passive: true });
    window.addEventListener('keydown', parar);
    acertar();
    conferindo = window.setInterval(acertar, 60);
  }

  function iniciar() {
    var secao = document.getElementById('servicos');
    if (!secao) return;
    var lista = secao.querySelector('.sv-abas');
    if (!lista) return;
    var abas = Array.prototype.slice.call(lista.querySelectorAll('[role="tab"]'));
    var paineis = abas.map(function (aba) { return document.getElementById(aba.getAttribute('aria-controls')); });
    if (paineis.some(function (p) { return !p; })) return;

    var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function mostrar(indice, focar) {
      abas.forEach(function (aba, i) {
        var ativa = i === indice;
        aba.setAttribute('aria-selected', ativa ? 'true' : 'false');
        aba.tabIndex = ativa ? 0 : -1;
        paineis[i].hidden = !ativa;
        paineis[i].classList.remove('sv-entra');
      });
      if (!semMovimento) {
        void paineis[indice].offsetWidth;
        paineis[indice].classList.add('sv-entra');
      }
      if (focar) abas[indice].focus();
    }

    function indicePorId(id) {
      for (var i = 0; i < paineis.length; i++) if (paineis[i].id === id) return i;
      return -1;
    }

    // liga o modo abas
    lista.hidden = false;
    secao.classList.add('sv-com-abas');
    paineis.forEach(function (p) { p.tabIndex = 0; });

    abas.forEach(function (aba, i) {
      aba.addEventListener('click', function () {
        mostrar(i, false);
        // guarda a aba nesta entrada do histórico, para o botão Voltar abrir a mesma
        history.replaceState(Object.assign({}, history.state, { aba: paineis[i].id }), '');
        // se o visitante já desceu, volta para o começo da solução escolhida
        var fim = fimDasAbas(lista);
        var topo = topoFinal(paineis[i]);
        if (topo < fim) window.scrollBy({ top: topo - fim - 16, behavior: semMovimento ? 'auto' : 'smooth' });
      });
      aba.addEventListener('keydown', function (e) {
        var alvo = -1;
        if (e.key === 'ArrowRight') alvo = (i + 1) % abas.length;
        else if (e.key === 'ArrowLeft') alvo = (i - 1 + abas.length) % abas.length;
        else if (e.key === 'Home') alvo = 0;
        else if (e.key === 'End') alvo = abas.length - 1;
        if (alvo < 0) return;
        e.preventDefault();
        mostrar(alvo, true);
      });
    });

    // links de outras partes da página para uma das soluções
    function abrirPeloEndereco(hash) {
      var i = indicePorId((hash || '').replace('#', ''));
      if (i >= 0) mostrar(i, false);
      return i;
    }
    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[href^="#"]');
      if (!link) return;
      if (indicePorId(link.getAttribute('href').slice(1)) < 0) return;
      // abre a aba antes da rolagem, para o painel já estar visível
      abrirPeloEndereco(link.getAttribute('href'));
    }, true);
    window.addEventListener('hashchange', function () { abrirPeloEndereco((history.state && history.state.aba) || location.hash); });

    var inicial = abrirPeloEndereco(location.hash);
    if (inicial < 0) mostrar(0, false);
    else paineis[inicial].scrollIntoView();
  }

  /* Grupos de escolha dentro das abas: a vitrine dos Sites (Prumo, Talude, Ondalta)
     os 2 tipos de atendente e a esteira da Automação (8 tarefas). Um item por vez; ao aparecer na tela ou ao trocar,
     a animação do item recomeça do início. */
  function grupo(seletorCaixa, classeLigado) {
    var caixa = document.querySelector(seletorCaixa);
    if (!caixa) return;
    var lista = caixa.querySelector('[role="tablist"]');
    if (!lista) return;
    var botoes = Array.prototype.slice.call(lista.querySelectorAll('[role="tab"]'));
    var paineis = botoes.map(function (b) { return document.getElementById(b.getAttribute('aria-controls')); });
    if (!botoes.length || paineis.some(function (p) { return !p; })) return;
    var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // começa no item marcado no HTML (aria-selected)
    var atual = Math.max(0, botoes.map(function (b) { return b.getAttribute('aria-selected'); }).indexOf('true'));
    // em tela estreita os itens são vistos em sequência ("Ver o próximo"): começa do primeiro
    if (lista.hasAttribute('data-celular-do-comeco') && window.matchMedia('(max-width: 899px)').matches) atual = 0;

    function tocar(painel) {
      // recomeça a animação: o site rolando (vitrine) ou os passos acendendo (esteira)
      painel.classList.remove('sv-tocar');
      var img = painel.querySelector('.sv-banner__site');
      if (img) img.style.animation = 'none';
      void painel.offsetWidth;
      if (img) img.style.animation = '';
      painel.classList.add('sv-tocar');
    }
    function irAoComeco(painel) {
      if (lista.hasAttribute('data-presa') && getComputedStyle(lista).position !== 'sticky') {
        // tela larga: o menu não fica preso, então sobe até ele, logo abaixo do cabeçalho
        var cabecalho = document.getElementById('topo');
        pararNoComeco(function () { return lista.getBoundingClientRect().top - (cabecalho ? cabecalho.offsetHeight : 0) - 24; });
        return;
      }
      var abas = lista.hasAttribute('data-presa') ? lista : document.querySelector('#servicos .sv-abas');
      pararNoComeco(function () { return topoFinal(painel) - (abas ? fimDasAbas(abas) : 0) - 12; });
    }
    function mostrar(indice, focar) {
      atual = indice;
      botoes.forEach(function (b, i) {
        var ativo = i === indice;
        b.setAttribute('aria-selected', ativo ? 'true' : 'false');
        b.tabIndex = ativo ? 0 : -1;
        paineis[i].hidden = !ativo;
        paineis[i].classList.remove('sv-entra');
      });
      if (!semMovimento) { void paineis[indice].offsetWidth; paineis[indice].classList.add('sv-entra'); }
      tocar(paineis[indice]);
      if (focar) botoes[indice].focus();
    }
    lista.hidden = false;
    caixa.classList.add(classeLigado);
    botoes.forEach(function (b, i) {
      b.addEventListener('click', function () {
        mostrar(i, false);
        // data-presa: o menu acompanha a leitura; se o começo do item ficou para cima, volta até ele
        if (lista.hasAttribute('data-presa') && topoFinal(paineis[i]) < fimDasAbas(lista)) irAoComeco(paineis[i]);
      });
      b.addEventListener('keydown', function (e) {
        var alvo = e.key === 'ArrowRight' ? (i + 1) % botoes.length
          : e.key === 'ArrowLeft' ? (i - 1 + botoes.length) % botoes.length
          : e.key === 'Home' ? 0 : e.key === 'End' ? botoes.length - 1 : -1;
        if (alvo < 0) return;
        e.preventDefault();
        mostrar(alvo, true);
      });
    });
    paineis.forEach(function (p, i) { p.hidden = i !== atual; });
    botoes.forEach(function (b, i) {
      b.setAttribute('aria-selected', i === atual ? 'true' : 'false');
      b.tabIndex = i === atual ? 0 : -1;
    });

    // "Ver o próximo": troca e sobe até o começo do item que entrou
    paineis.forEach(function (p, i) {
      var botao = p.querySelector('.sv-proximo');
      if (!botao) return;
      botao.hidden = false;
      botao.addEventListener('click', function () {
        // o último item leva para o serviço seguinte: abre a aba dele, que já sobe até o começo
        var aba = document.getElementById(botao.getAttribute('data-ir'));
        if (aba) {
          var primeiro = document.getElementById(botao.getAttribute('data-abre'));
          if (primeiro) primeiro.click();
          aba.click();
          var servico = document.getElementById(aba.getAttribute('aria-controls'));
          servico.focus({ preventScroll: true });
          pararNoComeco(function () { return topoFinal(servico) - fimDasAbas(document.querySelector('#servicos .sv-abas')) - 16; });
          return;
        }
        var novo = (i + 1) % paineis.length;
        mostrar(novo, false);
        paineis[novo].tabIndex = -1;
        paineis[novo].focus({ preventScroll: true });
        irAoComeco(paineis[novo]);
      });
    });

    // data-toca-em: toca uma vez só, quando essa parte do item aparece (o desenho do pagamento)
    var parte = caixa.hasAttribute('data-toca-em') && paineis[atual].querySelector(caixa.getAttribute('data-toca-em'));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas, vigia) {
        if (!entradas[entradas.length - 1].isIntersecting) return;
        if (parte) vigia.disconnect();
        tocar(paineis[atual]);
      }, { threshold: parte ? 0.6 : 0.35 }).observe(parte || caixa);
    } else {
      tocar(paineis[atual]);
    }
  }

  /* Também vale para o vídeo da Prumo, na vitrine dos Sites (um vídeo só).
     Projetos: os vídeos do site da Reforlar tocam um por vez e uma vez só:
     primeiro o computador, depois o celular; no fim, os dois voltam para a
     imagem do topo do site. Se o visitante sai da seção e volta, recomeça.
     Mouse em cima ou dedo segurando pausa; ao soltar, continua de onde parou.
     Com "reduzir movimento", ficam parados na imagem do topo. */
  function rolarAoVer() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-rolar]'), function (bloco) {
      var videos = Array.prototype.slice.call(bloco.querySelectorAll('video'));
      if (!videos.length) return;
      var rodando = false, atual = -1, pausado = false;

      function voltarAoTopo() {
        videos.forEach(function (v) { v.pause(); v.load(); }); // load() mostra de novo a imagem do topo
        rodando = false;
        atual = -1;
      }
      function tocar(i) {
        if (i >= videos.length) { voltarAoTopo(); return; }
        var v = videos[i];
        atual = i;
        if (pausado) return; // o visitante está segurando: começa quando soltar
        v.onended = function () { v.onended = null; v.load(); tocar(i + 1); }; // quem terminou volta ao topo
        var promessa = v.play();
        if (promessa && promessa.catch) promessa.catch(function () { tocar(i + 1); });
      }
      new IntersectionObserver(function (entradas) {
        if (!entradas[0].isIntersecting) {
          if (rodando) voltarAoTopo();
          return;
        }
        if (rodando) return;
        rodando = true;
        tocar(0);
      }, { threshold: 0.35 }).observe(bloco);

      // mouse em cima (ou dedo segurando) pausa o vídeo que estiver tocando
      var palco = bloco.querySelector('.projeto__palco') || bloco /* na vitrine, a própria tela */;
      function pausar() {
        pausado = true;
        palco.classList.add('sv-segurando');
        if (atual >= 0) videos[atual].pause();
      }
      function continuar() {
        pausado = false;
        palco.classList.remove('sv-segurando');
        if (!rodando || atual < 0) return;
        var promessa = videos[atual].play();
        if (promessa && promessa.catch) promessa.catch(function () {});
      }
      // depois de um toque, o celular imita um mouse que nunca sai: só vale o mouse de verdade
      palco.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pausar(); });
      palco.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') continuar(); });
      palco.addEventListener('touchstart', pausar, { passive: true });
      palco.addEventListener('touchend', continuar);
      palco.addEventListener('touchcancel', continuar);
      palco.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
  }

  /* Vitrine dos Sites: no celular, segurar o dedo na tela pausa o site que rola. */
  function segurarParaPausar() {
    Array.prototype.forEach.call(document.querySelectorAll('.sv-banner__tela'), function (tela) {
      function solta() { tela.classList.remove('sv-segurando'); }
      tela.addEventListener('touchstart', function () { tela.classList.add('sv-segurando'); }, { passive: true });
      tela.addEventListener('touchend', solta);
      tela.addEventListener('touchcancel', solta);
      tela.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
  }

  function tudo() { segurarParaPausar(); rolarAoVer(); iniciar(); grupo('.sv-vitrine', 'sv-com-vitrine'); grupo('.sv-demo', 'sv-com-atende'); grupo('.sv-esteira', 'sv-com-esteira'); grupo('.pg', 'pg--ligado'); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tudo);
  else tudo();
})();
