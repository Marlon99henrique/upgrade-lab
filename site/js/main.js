/* =====================================================================
   MAIN.JS — liga as partes da página.
   Cada função procura o seu pedaço da página. Se não achar (porque a
   seção foi apagada no site de um cliente), ela simplesmente não faz nada.
   Usa CONFIG (config.js) e as funções de whatsapp.js.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', iniciar);

function iniciar() {
  // O JS está funcionando: tira a classe que mostra a versão "sem JS".
  document.documentElement.classList.remove('sem-js');

  aplicarLinksWhatsApp();
  iniciarMenu();
  iniciarDemo();
  iniciarPortfolio();
  iniciarFormulario();
  preencherAno();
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

/* Task 5: conversa de exemplo animada. */
function iniciarDemo() {}

/* Task 5: mostrar o portfólio quando houver case real. */
function iniciarPortfolio() {}

/* Task 6: formulário que abre o WhatsApp. */
function iniciarFormulario() {}

/* Task 6: ano atual no rodapé. */
function preencherAno() {}
