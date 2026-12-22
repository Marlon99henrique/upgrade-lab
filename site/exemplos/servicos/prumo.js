/* =====================================================================
   PRUMO.JS: o movimento do site de exemplo Prumo (versão premium).

   Regra de ouro: a página funciona e mostra tudo sem este arquivo.
   Ele só esconde algo DEPOIS de pôr a classe movimento-ligado no
   <html>, e não faz isso com "reduzir movimento" nem sem
   IntersectionObserver.

   O que ele faz:
   - cabecalho:  uma sombra no cabeçalho depois que a página rola; no
                 celular ele sai ao descer e volta ao subir. O menu
                 mostra a seção atual e fecha ao tocar num item.
   - horarios:   marca a linha de hoje e diz se está aberto agora.
   - montar:     o painel "Monte o seu pedido" da chamada final.
   - aviso:      os botões de WhatsApp não abrem nada (é um exemplo):
                 mostram "Página de exemplo".
   - perguntas:  abrem e fecham deslizando.
   - vitrine:    em Tratamentos (computador), a foto parada troca para
                 o tratamento que está no meio da tela.
   - entradas:   textos e fotos sobem e aparecem ao entrar na tela.
   - rolagem:    a foto do topo e as do Espaço andam um pouco mais
                 devagar que a página; o fio da Avaliação se enche.
   - final:      o peso da chamada final balança quando ela aparece.
   - pendulo:    a rolagem e o mouse empurram o peso, que balança e para.
   ===================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduzir = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var temIO = 'IntersectionObserver' in window;

  /* ---------- Cabeçalho ---------- */
  var cabecalho = document.querySelector('.cabecalho');
  function marcarCabecalho() {
    if (cabecalho) cabecalho.classList.toggle('cabecalho--rolou', window.scrollY > 8);
  }
  marcarCabecalho();
  window.addEventListener('scroll', marcarCabecalho, { passive: true });

  /* ---------- Menu do celular: fecha ao escolher, ao tocar fora e no Esc ---------- */
  var menu = document.querySelector('.menu');
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) menu.open = false;
    });
    document.addEventListener('click', function (e) {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !menu.open) return;
      menu.open = false;
      menu.querySelector('summary').focus();
    });
  }

  /* ---------- No celular, o cabeçalho sai ao descer e volta ao subir ----------
     Só reage depois de 12 px na mesma direção (tremida do dedo não conta). */
  var ancora = window.scrollY;
  function mostrarOuEsconder() {
    if (!cabecalho) return;
    var fim = html.scrollHeight - window.innerHeight;
    var y = Math.min(Math.max(window.scrollY, 0), fim);
    var escondido = cabecalho.classList.contains('cabecalho--escondido');
    var emUso = (menu && menu.open) || cabecalho.querySelector(':focus-visible');
    if (y < 200 || emUso) {
      cabecalho.classList.remove('cabecalho--escondido');
      ancora = y;
      return;
    }
    ancora = escondido ? Math.max(ancora, y) : Math.min(ancora, y);
    if (Math.abs(y - ancora) > 12) {
      cabecalho.classList.toggle('cabecalho--escondido', !escondido);
      ancora = y;
    }
  }
  window.addEventListener('scroll', mostrarOuEsconder, { passive: true });
  if (cabecalho) cabecalho.addEventListener('focusin', mostrarOuEsconder);

  /* ---------- O menu mostra a seção atual ---------- */
  var secoes = document.querySelectorAll('main > section[id]');
  var linksMenu = document.querySelectorAll('.cabecalho__nav a, .menu__painel a');
  var secaoAtual = '';
  function marcarSecao() {
    var linha = window.innerHeight * 0.4;
    var atual = '';
    secoes.forEach(function (s) { if (s.getBoundingClientRect().top <= linha) atual = s.id; });
    if (atual === secaoAtual) return;
    secaoAtual = atual;
    linksMenu.forEach(function (a) {
      if (a.getAttribute('href') === '#' + atual) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  marcarSecao();
  window.addEventListener('scroll', marcarSecao, { passive: true });
  window.addEventListener('resize', marcarSecao);

  /* ---------- Horários: hoje e "aberto agora" (hora de Brasília) ----------
     Os horários ficam aqui e na tabela do index.html: mude nos dois. */
  var HORAS = { 0: null, 1: [7, 20], 2: [7, 20], 3: [7, 20], 4: [7, 20], 5: [7, 20], 6: [8, 13] };
  var NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function agoraNaClinica() {
    var partes = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { partes[p.type] = p.value; });
    return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(partes.weekday), hora: Number(partes.hour) };
  }
  function atualizarHorario() {
    var aviso = document.querySelector('.quadro-horarios__agora');
    if (!aviso) return;
    var t = agoraNaClinica();
    if (t.dia < 0 || isNaN(t.hora)) return;
    document.querySelectorAll('.quadro-horarios__linha').forEach(function (l) {
      var dias = (l.getAttribute('data-dias') || '').split(' ');
      l.classList.toggle('quadro-horarios__linha--hoje', dias.indexOf(String(t.dia)) >= 0);
    });
    var hoje = HORAS[t.dia];
    var aberto = !!hoje && t.hora >= hoje[0] && t.hora < hoje[1];
    var texto;
    if (aberto) texto = 'Aberto agora, até as ' + hoje[1] + 'h';
    else if (hoje && t.hora < hoje[0]) texto = 'Fechado agora. Abre hoje às ' + hoje[0] + 'h';
    else {
      var soma = 1;
      while (!HORAS[(t.dia + soma) % 7]) soma++;
      var prox = (t.dia + soma) % 7;
      texto = 'Fechado agora. Abre ' + (soma === 1 ? 'amanhã' : NOMES[prox]) + ' às ' + HORAS[prox][0] + 'h';
    }
    aviso.textContent = texto;
    aviso.classList.toggle('quadro-horarios__agora--aberto', aberto);
    aviso.hidden = false;
  }
  try {
    atualizarHorario();
    window.setInterval(atualizarHorario, 60000);
  } catch (erro) { /* navegador sem fuso horário: fica só a tabela */ }

  /* ---------- Monte o seu pedido ---------- */
  var montar = document.querySelector('.montar');
  if (montar) {
    var INTERESSES = {
      fisioterapia: 'Tenho interesse em fisioterapia.',
      aparelhos: 'Tenho interesse em pilates em aparelhos.',
      solo: 'Tenho interesse em pilates no solo.',
      duvida: 'Ainda não sei qual tratamento é o melhor para mim.'
    };
    var balao = montar.querySelector('.montar__balao');
    var avisoPeriodo = montar.querySelector('.montar__aviso');
    var valor = function (nome) {
      var marcado = montar.querySelector('input[name="' + nome + '"]:checked');
      return marcado ? marcado.value : '';
    };
    var atualizarPedido = function () {
      // sábado só abre até as 13h: tarde e noite saem da escolha
      var sabado = valor('dia') === 'sábado';
      montar.querySelectorAll('input[name="periodo"]').forEach(function (r) {
        r.disabled = sabado && r.value !== 'de manhã';
        if (r.disabled) r.checked = false;
      });
      avisoPeriodo.textContent = sabado ? 'No sábado, a clínica atende só de manhã.' : '';

      var dia = valor('dia');
      var periodo = valor('periodo');
      var texto = 'Olá! Vi o site da Prumo e quero agendar uma avaliação.';
      if (valor('interesse')) texto += ' ' + INTERESSES[valor('interesse')];
      if (dia && periodo) texto += ' O melhor para mim é ' + dia + ', ' + periodo + '.';
      else if (dia) texto += ' O melhor dia para mim é ' + dia + '.';
      else if (periodo) texto += ' Prefiro ' + periodo + '.';
      if (balao.textContent !== texto) balao.textContent = texto;
    };
    montar.addEventListener('change', atualizarPedido);
    montar.addEventListener('submit', function (e) { e.preventDefault(); });
    // "Agendar fisioterapia" (em Tratamentos) já chega com a escolha feita
    document.querySelectorAll('[data-escolher]').forEach(function (a) {
      a.addEventListener('click', function () {
        var r = montar.querySelector('input[value="' + a.getAttribute('data-escolher') + '"]');
        if (r) { r.checked = true; atualizarPedido(); }
      });
    });
    montar.hidden = false;
    atualizarPedido(); // o navegador pode lembrar as escolhas ao voltar
  }

  /* ---------- Botões de exemplo ----------
     Ao tocar, passar o mouse ou chegar pelo teclado, o aviso aparece
     em cima do botão (ou embaixo, se faltar espaço). */
  var avisoExemplo = document.querySelector('.aviso-exemplo');
  if (avisoExemplo) {
    var relogio = 0;
    var sumirAviso = function () {
      window.clearTimeout(relogio);
      avisoExemplo.textContent = '';
    };
    var mostrarAviso = function (botao) {
      window.clearTimeout(relogio);
      avisoExemplo.textContent = 'Página de exemplo';
      var r = botao.getBoundingClientRect();
      var l = avisoExemplo.offsetWidth;
      var a = avisoExemplo.offsetHeight;
      var x = Math.max(12, Math.min(r.left + r.width / 2 - l / 2, html.clientWidth - l - 12));
      var y = r.top - a - 10;
      if (y < 130) y = r.bottom + 10; // não fica por baixo do cabeçalho
      avisoExemplo.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
      relogio = window.setTimeout(sumirAviso, 2500);
    };
    document.querySelectorAll('[data-so-exemplo]').forEach(function (botao) {
      botao.addEventListener('click', function () { mostrarAviso(botao); });
      botao.addEventListener('mouseenter', function () { mostrarAviso(botao); });
      botao.addEventListener('mouseleave', sumirAviso);
      botao.addEventListener('focus', function () {
        if (botao.matches(':focus-visible')) mostrarAviso(botao);
      });
      botao.addEventListener('blur', sumirAviso);
    });
    window.addEventListener('scroll', function () {
      if (avisoExemplo.textContent) sumirAviso();
    }, { passive: true });
  }

  /* ---------- Botão do canto ----------
     Só entra depois que a pessoa passa pelo "Agendar avaliação" do topo,
     e sai enquanto o painel do pedido está na tela: um convite de cada vez. */
  var flutuante = document.querySelector('.flutuante');
  var alvos = document.querySelectorAll('.topo [data-so-exemplo], .agendar__lado');
  if (flutuante && alvos.length && temIO) {
    var aVista = [];
    // o botão do topo também conta quando ainda está abaixo da tela (celular pequeno)
    var ocupa = function (i, r, naTela) { return naTela || (i === 0 && r.top > 0); };
    var mostrarFlutuante = function () {
      var sair = aVista.indexOf(true) >= 0;
      flutuante.toggleAttribute('data-escondido', sair);
      flutuante.inert = sair;
    };
    var ioFlutuante = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var i = Array.prototype.indexOf.call(alvos, e.target);
        aVista[i] = ocupa(i, e.boundingClientRect, e.isIntersecting);
      });
      mostrarFlutuante();
    });
    alvos.forEach(function (alvo, i) {
      // já na abertura, para ele não aparecer e sumir em seguida
      var r = alvo.getBoundingClientRect();
      aVista[i] = ocupa(i, r, r.top < window.innerHeight && r.bottom > 0);
      ioFlutuante.observe(alvo);
    });
    mostrarFlutuante();
  }

  /* ---------- Perguntas: abrem e fecham deslizando ---------- */
  document.querySelectorAll('.pergunta').forEach(function (item) {
    var pergunta = item.querySelector('summary');
    if (reduzir || !pergunta || typeof item.animate !== 'function') return;
    var animacao = null;
    pergunta.addEventListener('click', function (e) {
      e.preventDefault();
      var de = item.offsetHeight;
      var abrir = !item.open || item.classList.contains('fechando');
      if (animacao) animacao.cancel();
      item.open = true;
      item.classList.toggle('fechando', !abrir);
      var borda = item.offsetHeight - item.clientHeight;
      var para = abrir ? item.offsetHeight : pergunta.offsetHeight + borda;
      item.style.overflow = 'hidden';
      animacao = item.animate({ height: [de + 'px', para + 'px'] },
        { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      animacao.onfinish = function () {
        if (!abrir) item.open = false;
        item.classList.remove('fechando');
        item.style.overflow = '';
        animacao = null;
      };
    });
  });

  /* ---------- Vitrine de Tratamentos ----------
     Funciona também com "reduzir movimento" (aí a troca é sem fade). */
  var vitrine = document.querySelector('.vitrine');
  var tratamentos = document.querySelectorAll('.tratamento');
  function ativarTratamento(i) {
    for (var k = 0; k < tratamentos.length; k++) {
      tratamentos[k].classList.toggle('tratamento--ativo', k === i);
    }
    if (!vitrine) return;
    vitrine.setAttribute('data-ativo', String(i));
    var contador = vitrine.querySelector('.vitrine__contador');
    var nome = vitrine.querySelector('.vitrine__nome');
    if (contador) contador.textContent = (i < 9 ? '0' : '') + (i + 1);
    if (nome) nome.textContent = tratamentos[i].getAttribute('data-nome') || '';
  }
  if (tratamentos.length) {
    ativarTratamento(0);
    if (temIO) {
      var ioTratamentos = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) ativarTratamento(Array.prototype.indexOf.call(tratamentos, e.target));
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      tratamentos.forEach(function (t) { ioTratamentos.observe(t); });
    }
  }

  if (reduzir || !temIO) return; // daqui para baixo, só movimento

  html.classList.add('movimento-ligado');

  /* ---------- Entradas ---------- */
  var ioEntradas = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visivel');
        ioEntradas.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('[data-revelar]').forEach(function (el) { ioEntradas.observe(el); });
  // garantia: se algo der errado, tudo aparece em 4 segundos
  window.setTimeout(function () {
    document.querySelectorAll('[data-revelar]:not(.visivel)').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('visivel');
    });
  }, 4000);

  /* ---------- Chamada final ---------- */
  var agendar = document.querySelector('.agendar');
  if (agendar) {
    var ioFinal = new IntersectionObserver(function (entradas) {
      if (entradas[0].isIntersecting) {
        agendar.classList.add('em-vista');
        ioFinal.disconnect();
      }
    }, { threshold: 0.35 });
    ioFinal.observe(agendar);
  }

  /* ---------- Rolagem: foto do topo, fotos do Espaço e fio dos passos ---------- */
  var fotoTopo = document.querySelector('.arco__img');
  var paralaxes = document.querySelectorAll('[data-paralaxe]');
  var passos = document.querySelector('.passos');
  var itensPassos = passos ? passos.querySelectorAll('.passo') : [];
  var pedido = false;

  function limitar(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function atualizar() {
    pedido = false;
    var alto = window.innerHeight;

    if (fotoTopo) {
      var r = fotoTopo.parentNode.getBoundingClientRect();
      // a foto tem 6% de sobra em cima e embaixo; anda no máximo 5% da altura
      var folga = r.height * 0.05;
      if (r.bottom > 0) fotoTopo.style.setProperty('--p-desloca', limitar(-r.top * 0.12, -folga, folga).toFixed(1) + 'px');
    }

    // a paralaxe do Espaço só vale com duas colunas
    var largo = window.innerWidth >= 900;
    paralaxes.forEach(function (el) {
      if (!largo) { el.style.removeProperty('--p-desloca'); return; }
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > alto + 200) return;
      var fator = parseFloat(el.getAttribute('data-paralaxe')) || 0;
      var meio = r.top + r.height / 2 - alto / 2;
      el.style.setProperty('--p-desloca', limitar(meio * fator, -60, 60).toFixed(1) + 'px');
    });

    if (passos) {
      var rp = passos.getBoundingClientRect();
      var progresso = limitar((alto * 0.62 - rp.top) / rp.height, 0, 1);
      passos.style.setProperty('--progresso', progresso.toFixed(3));
      var ponto = rp.top + progresso * rp.height;
      itensPassos.forEach(function (li) {
        li.classList.toggle('passo--alcancado', li.getBoundingClientRect().top + 24 <= ponto);
      });
    }
  }
  function pedirAtualizacao() {
    if (!pedido) { pedido = true; window.requestAnimationFrame(atualizar); }
  }
  window.addEventListener('scroll', pedirAtualizacao, { passive: true });
  window.addEventListener('resize', pedirAtualizacao);
  atualizar();

  /* ---------- Pêndulo ----------
     Um empurrão dá velocidade ao peso; a "mola" traz de volta para a
     vertical e o atrito faz parar. Parado, não gasta nada. */
  document.querySelectorAll('.fio').forEach(function (fio) {
    var angulo = 0, velocidade = 0, antes = 0, rodando = false;
    function passo(agora) {
      var dt = Math.min((agora - antes) / 1000, 0.032);
      antes = agora;
      velocidade += (-14 * angulo - 1.1 * velocidade) * dt;
      angulo = limitar(angulo + velocidade * dt, -9, 9);
      if (Math.abs(angulo) < 0.03 && Math.abs(velocidade) < 0.1) {
        angulo = velocidade = 0;
        rodando = false;
      }
      fio.style.setProperty('--p-angulo', angulo.toFixed(2) + 'deg');
      if (rodando) window.requestAnimationFrame(passo);
    }
    function empurrar(forca) {
      var r = fio.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      velocidade = limitar(velocidade + forca, -26, 26);
      if (!rodando) {
        rodando = true;
        antes = window.performance.now();
        window.requestAnimationFrame(passo);
      }
    }
    var y = window.scrollY;
    window.addEventListener('scroll', function () {
      var delta = window.scrollY - y;
      y = window.scrollY;
      empurrar(limitar(delta * 0.05, -4, 4));
    }, { passive: true });
    // passar o mouse por cima do peso dá um empurrão na direção do movimento
    var secao = fio.closest('section');
    if (secao && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      secao.addEventListener('mousemove', function (e) {
        var r = fio.getBoundingClientRect();
        var perto = e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.bottom - 150 && e.clientY < r.bottom + 20;
        if (perto && e.movementX) empurrar(limitar(-e.movementX * 0.9, -12, 12));
      }, { passive: true });
    }
  });
})();
