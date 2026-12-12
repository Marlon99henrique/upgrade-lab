/* =====================================================================
   MAIN.JS: liga as partes básicas da página.
   Cada função procura o seu pedaço da página. Se não achar, ela
   simplesmente não faz nada. Usa CONFIG (config.js) e as funções de
   whatsapp.js. As animações ficam em movimento.js.

   Regra da casa: o que a pessoa digita só entra na página com
   textContent (ou createTextNode). Nunca vira código.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', iniciar);

function iniciar() {
  // Cada parte roda protegida: se uma der erro, as outras continuam.
  // O simulador vem do simulador.js (só a página inicial carrega). Fica depois
  // de aplicarLinksWhatsApp, porque troca o href do botão do simulador.
  const partes = [aplicarLinksWhatsApp, iniciarMenu, iniciarBotaoFlutuante,
                  iniciarPortfolio, iniciarFormulario, iniciarPrevia, ligarSimulador,
                  preencherAno];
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
  // fica no modo sem JS: menu aberto e link direto do WhatsApp.
  if (tudoCerto) document.documentElement.classList.remove('sem-js');
}

/* ---------- Ajudantes ---------- */

/* Lê as chaves liga/desliga sem quebrar se a parte upgradeLab não existir. */
function chaves() {
  return (typeof CONFIG !== 'undefined' && CONFIG.upgradeLab) || {};
}

/* Cria um elemento com classe e texto. */
function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto) elemento.textContent = texto;
  return elemento;
}

/* Menu do celular: o botão "Menu" abre e fecha a lista de links.
   Fecha com o botão, com Esc e ao tocar num item. Ao abrir, o foco vai
   para o primeiro item; ao fechar pelo botão ou pelo Esc, volta ao botão. */
function iniciarMenu() {
  const botao = document.querySelector('.topo__menu-botao');
  const menu = document.getElementById('menu-principal');
  if (!botao || !menu) return;

  function definirAberto(aberto) {
    botao.setAttribute('aria-expanded', String(aberto));
    menu.classList.toggle('aberto', aberto);
  }

  botao.addEventListener('click', () => {
    const abrir = botao.getAttribute('aria-expanded') !== 'true';
    definirAberto(abrir);
    if (abrir) {
      const primeiro = menu.querySelector('a');
      if (primeiro) primeiro.focus();
    }
  });
  menu.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) definirAberto(false);
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') {
      definirAberto(false);
      botao.focus();
    }
  });
}

/* Botão flutuante do WhatsApp: visível por padrão. Só sai de cena
   (data-escondido + inert; o CSS apenas o desloca) enquanto o botão
   principal do topo ou o botão "Enviar pelo WhatsApp" estão na tela. */
function iniciarBotaoFlutuante() {
  const flutuante = document.querySelector('.flutuante');
  if (!flutuante) return;
  const alvos = [
    document.querySelector('#inicio a.botao[href="#contato"]'),
    document.querySelector('#form-contato button[type="submit"]'),
  ].filter(Boolean);
  if (!alvos.length || !('IntersectionObserver' in window)) return;

  const aVista = new Map(alvos.map((alvo) => [alvo, false]));
  function atualizar() {
    const esconder = [...aVista.values()].some(Boolean);
    flutuante.toggleAttribute('data-escondido', esconder);
    flutuante.toggleAttribute('inert', esconder);
  }
  // O desconto de 64 px é a altura do cabeçalho fixo.
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => aVista.set(entrada.target, entrada.isIntersecting));
    atualizar();
  }, { rootMargin: '-64px 0px 0px 0px' });
  alvos.forEach((alvo) => observador.observe(alvo));
}

/* Portfólio: a seção Projetos aparece por padrão. Se a chave
   mostrarPortfolio for false, escondemos a seção e todo link que
   depende dela (data-depende="projetos"), para não sobrar link morto. */
function iniciarPortfolio() {
  if (chaves().mostrarPortfolio !== false) return;
  const secao = document.getElementById('projetos');
  if (secao) secao.hidden = true;
  document.querySelectorAll('[data-depende="projetos"]').forEach((el) => {
    const item = el.closest('li') || el;
    item.hidden = true;
  });
}

/* Formulário de contato: confere os campos e abre o WhatsApp numa aba nova.
   Cada erro aparece embaixo do seu campo (ligado por aria-describedby). */
function iniciarFormulario() {
  const form = document.getElementById('form-contato');
  if (!form) return;

  const campos = [
    { campo: form.elements.nome, erro: document.getElementById('erro-nome'),
      texto: 'Escreva seu nome para a mensagem sair completa.' },
    { campo: form.elements.negocio, erro: document.getElementById('erro-negocio'),
      texto: 'Escreva o nome da sua empresa para a mensagem sair completa.' },
  ];

  function mostrarErro({ campo, erro, texto }, ligado) {
    if (erro) erro.textContent = ligado ? texto : '';
    campo.setAttribute('aria-invalid', String(ligado));
  }

  campos.forEach((item) => {
    item.campo.addEventListener('input', () => {
      if (item.campo.value.trim()) mostrarErro(item, false);
    });
  });

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = {
      nome: form.elements.nome.value,
      negocio: form.elements.negocio.value,
      precisa: form.elements.precisa.value,
    };
    const mensagem = montarMensagemFormulario(dados);

    if (mensagem === null) {
      let primeiro = null;
      campos.forEach((item) => {
        const vazio = !item.campo.value.trim();
        mostrarErro(item, vazio);
        if (vazio && !primeiro) primeiro = item.campo;
      });
      if (primeiro) primeiro.focus();
      return;
    }

    campos.forEach((item) => mostrarErro(item, false));
    const link = montarLinkWhatsApp(CONFIG.geral.whatsapp, mensagem);
    // Aba nova. Se o navegador bloquear, abre na própria aba.
    const aba = window.open(link, '_blank');
    if (aba) aba.opener = null;
    else window.location.href = link;
  });
}

/* Prévia da mensagem: se atualiza enquanto a pessoa digita (só textContent). */
function iniciarPrevia() {
  const form = document.getElementById('form-contato');
  const alvo = document.querySelector('[data-previa]');
  if (!form || !alvo || typeof partesDaPrevia !== 'function') return;

  function atualizar() {
    const partes = partesDaPrevia({
      nome: form.elements.nome.value,
      negocio: form.elements.negocio.value,
      precisa: form.elements.precisa.value,
    });
    alvo.replaceChildren(...partes.map((parte) =>
      parte.vazio ? criar('span', 'previa__vazio', parte.texto) : document.createTextNode(parte.texto)));
  }

  form.addEventListener('input', atualizar);
  atualizar();
}

/* Chama iniciarSimulador (simulador.js). As páginas sem simulador não carregam
   esse arquivo, então só chama se ele existir. */
function ligarSimulador() {
  if (typeof iniciarSimulador === 'function') iniciarSimulador();
}

/* Coloca o ano atual no rodapé (© 2027, 2028...). */
function preencherAno() {
  document.querySelectorAll('[data-ano]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}
