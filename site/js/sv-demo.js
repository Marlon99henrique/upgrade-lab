/* Aba Atendimento 24h: o chatbot de exemplo responde quando o visitante toca numa opção do menu.
   As respostas ficam escritas no HTML (atributo data-resposta de cada botão).
   Sem JavaScript, a conversa já mostra a resposta de "Horários". */
(function () {
  'use strict';

  function iniciar() {
    var bot = document.querySelector('.sv-zap--bot');
    if (!bot) return;
    var conversa = bot.querySelector('.sv-zap__conversa');
    var botoes = bot.querySelectorAll('[data-opcao]');
    if (!conversa || !botoes.length) return;

    var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // começa só com a saudação: o visitante escolhe
    Array.prototype.forEach.call(conversa.querySelectorAll('[data-inicial]'), function (m) { m.remove(); });

    function balao(texto, quem) {
      var p = document.createElement('p');
      p.className = 'sv-msg sv-msg--' + quem + (semMovimento ? '' : ' sv-msg--nova');
      p.textContent = texto;
      conversa.appendChild(p);
      conversa.scrollTop = conversa.scrollHeight;
    }

    Array.prototype.forEach.call(botoes, function (botao) {
      botao.addEventListener('click', function () {
        var pergunta = botao.textContent.replace(/\s+/g, ' ').trim();
        balao(pergunta, 'cli');
        balao(botao.getAttribute('data-resposta'), 'bot');
      });
    });
  }


  /* Agente de IA: a conversa acontece "ao vivo". O cliente manda a mensagem, o agente aparece
     digitando e responde. Repete depois de uma pausa, só enquanto estiver na tela.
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
    var naTela = false, rodando = false, timer = null;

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
        timer = setTimeout(function () { rodando = false; if (naTela) comecar(); }, 7000);
        return;
      }
      var m = msgs[i];
      if (m.classList.contains('sv-msg--cli')) {
        timer = setTimeout(function () { mostrar(m); passo(i + 1); }, i === 0 ? 600 : 1300);
      } else {
        timer = setTimeout(function () {
          conversa.appendChild(digitando);
          conversa.scrollTop = conversa.scrollHeight;
          if (status) status.textContent = 'digitando…';
          timer = setTimeout(function () {
            digitando.remove();
            if (status) status.textContent = statusOriginal;
            mostrar(m);
            passo(i + 1);
          }, 1600 + Math.min(m.textContent.length * 12, 1600));
        }, 500);
      }
    }
    function comecar() {
      if (rodando) return;
      rodando = true;
      esconderTudo();
      passo(0);
    }
    new IntersectionObserver(function (entradas) {
      naTela = entradas[0].isIntersecting;
      if (naTela) comecar();
    }, { threshold: 0.4 }).observe(ia);
  }

  function tudo() { iniciar(); conversaAoVivo(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tudo);
  else tudo();
})();
