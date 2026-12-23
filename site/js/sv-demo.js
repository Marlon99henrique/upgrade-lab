/* Aba Atendimento 24h: o chatbot de exemplo responde quando o visitante toca numa opção do menu.
   As respostas ficam escritas no HTML (atributo data-resposta de cada botão).
   Sem JavaScript, a conversa já mostra a resposta da opção 1. */
(function () {
  'use strict';

  function iniciar() {
    var bot = document.querySelector('.sv-zap--bot');
    if (!bot) return;
    var conversa = bot.querySelector('.sv-zap__conversa');
    var botoes = bot.querySelectorAll('[data-opcao]');
    if (!conversa || !botoes.length) return;

    var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // a conversa já começa com a opção 1 respondida; o visitante segue pelas outras opções
    botoes[0].disabled = true;
    // em tela pequena, ao abrir o Chatbot a última resposta já aparece inteira
    var escolher = document.getElementById('esc-chatbot');
    if (escolher) escolher.addEventListener('click', function () {
      requestAnimationFrame(function () { conversa.scrollTop = conversa.scrollHeight; });
    });

    function balao(texto, quem) {
      var p = document.createElement('p');
      p.className = 'sv-msg sv-msg--' + quem + (semMovimento ? '' : ' sv-msg--nova');
      p.textContent = texto;
      conversa.appendChild(p);
      conversa.scrollTop = conversa.scrollHeight;
    }

    var menu = bot.querySelector('.sv-zap__menu');
    var horarios = bot.querySelector('.sv-zap__horarios');
    var dica = bot.querySelector('.sv-zap__dica');
    var saudacao = conversa.querySelector('.sv-msg');
    var recomecar = document.createElement('button');
    recomecar.type = 'button';
    recomecar.className = 'sv-zap__recomecar';
    recomecar.textContent = 'Recomeçar a conversa';
    recomecar.hidden = true;
    menu.appendChild(recomecar);

    function numero(botao) { return botao.querySelector('b').textContent; }
    // a lista que vai dentro da mensagem ("1 - Pão de campanha") sai dos próprios botões
    function escolhas() {
      if (!horarios) return '';
      return Array.prototype.map.call(horarios.querySelectorAll('button'), function (b) {
        return '\n' + b.textContent.trim().replace(/^(\d+)\s+/, '$1 - ');
      }).join('');
    }
    function livres() { return Array.prototype.filter.call(botoes, function (b) { return !b.disabled; }); }
    function verFim() { conversa.scrollTop = conversa.scrollHeight; }

    // o cliente responde com o número, como no WhatsApp de verdade
    Array.prototype.forEach.call(botoes, function (botao) {
      botao.addEventListener('click', function () {
        if (botao.disabled) return;
        var opcao = botao.getAttribute('data-opcao');
        balao(numero(botao), 'cli');
        balao(botao.getAttribute('data-resposta') + (opcao === '3' ? escolhas() : ''), 'bot');
        botao.disabled = true; // cada opção uma vez só: a conversa segue sem repetir
        if (dica) dica.hidden = true;
        if (opcao === '3' && horarios) { // encomendar: o visitante escolhe entre as opções
          menu.hidden = true;
          horarios.hidden = false;
          verFim();
          horarios.querySelector('button').focus({ preventScroll: true });
          return;
        }
        if (opcao === '4') { // uma pessoa assumiu: o chatbot para de responder
          Array.prototype.forEach.call(botoes, function (b) { b.disabled = true; });
          recomecar.hidden = false;
          verFim();
          recomecar.focus({ preventScroll: true });
          return;
        }
        livres()[0].focus({ preventScroll: true });
      });
    });
    if (horarios) {
      Array.prototype.forEach.call(horarios.querySelectorAll('button'), function (botao) {
        botao.addEventListener('click', function () {
          balao(numero(botao), 'cli');
          balao(botao.getAttribute('data-horario'), 'bot');
          horarios.hidden = true;
          menu.hidden = false;
          verFim();
          livres()[0].focus({ preventScroll: true }); // a opção 4 encerra, então sempre sobra uma
        });
      });
    }
    recomecar.addEventListener('click', function () {
      Array.prototype.slice.call(conversa.querySelectorAll('.sv-msg')).forEach(function (m) {
        if (m !== saudacao) m.remove();
      });
      Array.prototype.forEach.call(botoes, function (b) { b.disabled = false; });
      recomecar.hidden = true;
      if (dica) dica.hidden = false;
      botoes[0].focus({ preventScroll: true });
    });
  }


  /* Agente de IA: a conversa acontece "ao vivo". O cliente manda a mensagem, o agente aparece
     digitando e responde, e as etapas de "O que ele fez" acendem ao lado, na hora certa. Toca uma vez e a conversa fica completa na tela; só recomeça
     quando o visitante sai da aba Atendimento e volta.
     Com "reduzir movimento" ou sem JavaScript, a conversa fica inteira e parada. */
  function conversaAoVivo() {
    var ia = document.querySelector('.sv-zap--ia');
    if (!ia || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var conversa = ia.querySelector('.sv-zap__conversa');
    var status = ia.querySelector('.sv-zap__topo small');
    var msgs = Array.prototype.slice.call(conversa.querySelectorAll('.sv-msg'));
    if (!msgs.length) return;
    var statusOriginal = status ? status.textContent : '';

    /* As etapas ao lado do celular. Em tela larga acendem junto com a conversa. Em tela estreita
       elas ficam embaixo do celular: acendem em sequência quando o visitante chega nelas. */
    var bloco = ia.closest('.sv-atende');
    var lista = bloco && bloco.querySelector('.sv-bastidor');
    var etapas = lista ? Array.prototype.slice.call(lista.children) : [];
    var embaixo = window.matchMedia('(max-width: 899px)');
    var listaNaTela = false, sequencia = [];
    if (lista) lista.classList.add('sv-bastidor--viva');

    function acender(n) { if (etapas[n]) etapas[n].classList.add('sv-acesa'); }
    function apagarEtapas() {
      sequencia.forEach(clearTimeout);
      sequencia = [];
      etapas.forEach(function (e) { e.classList.remove('sv-acesa'); });
    }
    function acenderEmSequencia() {
      if (!embaixo.matches || !listaNaTela || sequencia.length) return;
      sequencia = etapas.map(function (e, n) { return setTimeout(function () { acender(n); }, 200 + n * 600); });
    }
    if (lista) {
      new IntersectionObserver(function (entradas) {
        listaNaTela = entradas[0].isIntersecting;
        acenderEmSequencia();
      }, { threshold: 0.5 }).observe(lista);
    }

    var rodando = false, jaTocou = false, podeRepetir = false, timer = null;

    function esconderTudo() {
      msgs.forEach(function (m) { m.hidden = true; m.classList.remove('sv-msg--nova'); });
    }
    function mostrar(m) {
      m.hidden = false;
      m.classList.add('sv-msg--nova');
      conversa.scrollTop = conversa.scrollHeight;
    }
    var digitando = document.createElement('p');
    digitando.className = 'sv-msg sv-msg--bot sv-msg--digitando';
    digitando.setAttribute('aria-hidden', 'true');
    for (var d = 0; d < 3; d++) digitando.appendChild(document.createElement('i'));

    function passo(i) {
      if (i >= msgs.length) {
        rodando = false;
        if (!embaixo.matches) etapas.forEach(function (e, n) { acender(n); });
        return;
      }
      var m = msgs[i];
      if (m.classList.contains('sv-msg--cli')) {
        timer = setTimeout(function () { mostrar(m); passo(i + 1); }, i === 0 ? 250 : 1300);
      } else {
        timer = setTimeout(function () {
          conversa.appendChild(digitando);
          conversa.scrollTop = conversa.scrollHeight;
          if (status) status.textContent = 'digitando…';
          if (!embaixo.matches) acender(i - 1); // entendeu o pedido / marcou o horário
          timer = setTimeout(function () {
            digitando.remove();
            if (status) status.textContent = statusOriginal;
            mostrar(m);
            if (!embaixo.matches) acender(i); // consultou a agenda / programou o lembrete
            passo(i + 1);
          }, 1600 + Math.min(m.textContent.length * 12, 1600));
        }, 500);
      }
    }
    function comecar() {
      if (rodando) return;
      rodando = true;
      jaTocou = true;
      podeRepetir = false;
      esconderTudo();
      apagarEtapas();
      acenderEmSequencia();
      passo(0);
    }
    new IntersectionObserver(function (entradas) {
      var e = entradas[0];
      if (!e.isIntersecting) {
        // a aba foi trocada (o celular sumiu da página): na volta, a conversa recomeça
        if (ia.offsetParent === null) podeRepetir = true;
        return;
      }
      // voltou com a conversa ainda andando: ela segue, sem recomeçar depois
      if (rodando) { podeRepetir = false; return; }
      if (!jaTocou || podeRepetir) comecar();
    }, { threshold: 0.4 }).observe(ia);
  }

  function tudo() { iniciar(); conversaAoVivo(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tudo);
  else tudo();
})();
