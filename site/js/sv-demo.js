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

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
