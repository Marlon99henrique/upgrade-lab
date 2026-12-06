/* =====================================================================
   MAIN.JS — liga as partes da página.
   Cada função procura o seu pedaço da página. Se não achar (porque a
   seção foi apagada no site de um cliente), ela simplesmente não faz nada.
   Usa CONFIG (config.js) e as funções de whatsapp.js.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', iniciar);

function iniciar() {
  // Cada parte roda protegida: se uma der erro (ex.: algo errado no
  // config.js), as outras continuam funcionando.
  const partes = [aplicarLinksWhatsApp, iniciarMenu, iniciarDemo,
                  iniciarPortfolio, iniciarFormulario, preencherAno];
  let tudoCerto = true;
  for (const parte of partes) {
    try {
      parte();
    } catch (erro) {
      tudoCerto = false;
      console.error('Erro em ' + parte.name + ':', erro);
    }
  }

  // Só sai do modo "sem JS" se tudo iniciou bem. Se algo falhou, o site
  // fica no modo sem JS: menu sempre aberto e botão direto do WhatsApp.
  if (tudoCerto) document.documentElement.classList.remove('sem-js');
}

/* Lê as chaves liga/desliga sem quebrar se a parte upgradeLab
   não existir (ex.: no site de um cliente). */
function chaves() {
  return (typeof CONFIG !== 'undefined' && CONFIG.upgradeLab) || {};
}

/* Todo link com data-wa="nome" vira um link do WhatsApp com a mensagem
   CONFIG.mensagens.nome e o número de CONFIG.geral.whatsapp.
   (O href escrito no HTML é a reserva, caso o JS falhe.) */
function aplicarLinksWhatsApp() {
  document.querySelectorAll('a[data-wa]').forEach((link) => {
    const mensagem = CONFIG.mensagens[link.dataset.wa] || CONFIG.mensagens.padrao;
    link.href = montarLinkWhatsApp(CONFIG.geral.whatsapp, mensagem);
    link.target = '_blank';
    link.rel = 'noopener';
  });
}

/* Menu do celular: o botão "Menu" abre e fecha a lista de links. */
function iniciarMenu() {
  const botao = document.querySelector('.topo__menu-botao');
  const menu = document.getElementById('menu-principal');
  if (!botao || !menu) return;

  function definirAberto(aberto) {
    botao.setAttribute('aria-expanded', String(aberto));
    menu.classList.toggle('aberto', aberto);
  }

  botao.addEventListener('click', () => {
    definirAberto(botao.getAttribute('aria-expanded') !== 'true');
  });
  // Ao clicar num link do menu, ele fecha.
  menu.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) definirAberto(false);
  });
  // A tecla Esc também fecha.
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') {
      definirAberto(false);
      botao.focus();
    }
  });
}

/* Conversa de exemplo: as mensagens aparecem uma a uma quando a seção
   entra na tela. Sem JS, ou com "reduzir movimento" ligado, a conversa
   aparece inteira e parada. */
function iniciarDemo() {
  const botao = document.querySelector('[data-demo-botao]');
  if (botao && chaves().demoAoVivo) botao.textContent = 'Teste você mesmo';

  const chat = document.querySelector('.demo-chat');
  if (!chat) return;
  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduzirMovimento || !('IntersectionObserver' in window)) return;

  const mensagens = chat.querySelectorAll('.msg');
  chat.classList.add('demo--animando'); // o CSS esconde as mensagens

  const observador = new IntersectionObserver((entradas) => {
    if (!entradas[0].isIntersecting) return;
    observador.disconnect(); // anima uma vez só
    mensagens.forEach((msg, i) => {
      setTimeout(() => msg.classList.add('msg--visivel'), 400 + i * 900);
    });
  }, { threshold: 0.4 });
  observador.observe(chat);
}

/* Portfólio: a seção começa escondida no HTML e só aparece
   quando CONFIG.upgradeLab.mostrarPortfolio for true. */
function iniciarPortfolio() {
  const secao = document.getElementById('resultados');
  if (secao && chaves().mostrarPortfolio) secao.hidden = false;
}

/* Formulário de contato: monta a mensagem e abre o WhatsApp.
   Nada é enviado para servidor nenhum. */
function iniciarFormulario() {
  const form = document.getElementById('form-contato');
  if (!form) return;
  const erro = form.querySelector('.form-erro');

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = {
      nome: form.elements.nome.value,
      negocio: form.elements.negocio.value,
      precisa: form.elements.precisa.value,
    };
    const mensagem = montarMensagemFormulario(dados);

    if (mensagem === null) {
      erro.textContent = 'Preencha seu nome e o tipo do seu negócio.';
      // Coloca o cursor no primeiro campo que ficou vazio.
      const vazio = !dados.nome.trim() ? form.elements.nome : form.elements.negocio;
      vazio.focus();
      return;
    }

    erro.textContent = '';
    // location.href abre o app do WhatsApp no celular sem ser bloqueado.
    window.location.href = montarLinkWhatsApp(CONFIG.geral.whatsapp, mensagem);
  });
}

/* Coloca o ano atual no rodapé (© 2027, 2028...). */
function preencherAno() {
  document.querySelectorAll('[data-ano]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}
