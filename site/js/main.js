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
  const partes = [aplicarLinksWhatsApp, iniciarMenu, iniciarSecaoAtual, iniciarTopoQueSome, iniciarBotaoFlutuante, iniciarDuvidas,
                  iniciarPortfolio, iniciarFormulario,
                  preencherAno, iniciarAncora];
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

/* Menu do celular. Quem abre e fecha a lista é o próprio navegador
   (atributo popover no <nav>, botão com popovertarget): funciona mesmo
   se este arquivo não carregar. Aqui só fica o acabamento: o foco vai para
   o primeiro item ao abrir e volta ao botão ao fechar, e tocar num item fecha. */
function iniciarMenu() {
  const botao = document.querySelector('.topo__menu-botao');
  const menu = document.getElementById('menu-principal');
  if (!botao || !menu || typeof menu.hidePopover !== 'function') return;
  botao.setAttribute('aria-expanded', 'false');

  menu.addEventListener('toggle', (evento) => {
    const aberto = evento.newState === 'open';
    botao.setAttribute('aria-expanded', String(aberto));
    if (aberto) {
      const primeiro = menu.querySelector('a');
      if (primeiro) primeiro.focus();
    }
  });
  menu.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) menu.hidePopover();
  });
  // girou o tablet ou alargou a janela com o menu aberto: fecha, porque ali os links já ficam no cabeçalho
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (evento) => {
    if (evento.matches && menu.matches(':popover-open')) menu.hidePopover();
  });
}

/* Andando com Tab, o navegador deixa o campo de texto grande atrás do
   cabeçalho (ele só olha para o cursor). Aqui o campo volta a aparecer. */
document.addEventListener('focusin', (evento) => {
  const topo = document.getElementById('topo');
  if (!topo || !evento.target.matches('textarea')) return;
  if (evento.target.getBoundingClientRect().top < topo.offsetHeight) evento.target.scrollIntoView({ block: 'start' });
});

/* O menu mostra em que parte da página a pessoa está: o link ganha
   aria-current e, no computador, um traço âmbar desliza até ele
   (cores-atuais.css). A página tem mais partes do que o menu: SEM_ITEM diz
   a que item cada uma pertence; null = nenhum item fica marcado. */
function iniciarSecaoAtual() {
  const SEM_ITEM = { 'por-que': 'inicio', assinatura: document.getElementById('metodo') ? 'metodo' : 'como-funciona', sobre: null, perguntas: null };
  const lista = document.querySelector('#menu-principal ul');
  const secoes = [...document.querySelectorAll('main > section[id]')];
  if (!lista || !secoes.length) return;
  const links = new Map([...lista.querySelectorAll('a[href^="#"]')]
    .map((link) => [link.getAttribute('href').slice(1), link]));
  if (!links.size) return;
  let marcado; // undefined: ainda não marcou nada
  let pedido = 0;

  function marcar(link) {
    if (marcado) marcado.removeAttribute('aria-current');
    if (link) link.setAttribute('aria-current', 'true');
    marcado = link;
    posicionar();
  }
  function posicionar() {
    // Sem item marcado, o traço encolhe no lugar em que estava.
    if (marcado && marcado.offsetWidth) {
      lista.style.setProperty('--traco-x', `${marcado.offsetLeft}px`);
      lista.style.setProperty('--traco-l', `${marcado.offsetWidth}px`);
    } else {
      lista.style.setProperty('--traco-l', '0px');
    }
  }
  function conferir() {
    pedido = 0;
    // Vale a parte que passa pela linha a 40% da altura da janela.
    const linha = window.innerHeight * 0.4;
    let atual = secoes[0];
    secoes.forEach((secao) => {
      if (!secao.hidden && secao.getBoundingClientRect().top <= linha) atual = secao;
    });
    const item = atual.id in SEM_ITEM ? SEM_ITEM[atual.id] : atual.id;
    const link = links.get(item) || null;
    if (link !== marcado) marcar(link);
  }
  const agendar = () => { if (!pedido) pedido = window.requestAnimationFrame(conferir); };
  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', () => { posicionar(); agendar(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(posicionar);
  conferir();
}

/* No celular, o cabeçalho sai ao descer a página e volta ao subir um pouco
   (o CSS está em cores-atuais.css). No computador ele fica sempre à vista.
   Com o menu aberto, ou com o foco do teclado nele, não se esconde. */
function iniciarTopoQueSome() {
  const topo = document.getElementById('topo');
  if (!topo || !window.matchMedia) return;
  const celular = window.matchMedia('(max-width: 767px), (max-height: 500px) and (hover: none)');
  const botaoMenu = topo.querySelector('.topo__menu-botao');
  const FOLGA = 12; // px na mesma direção antes de reagir: tremidas do dedo não contam
  let ancora = window.scrollY;

  const esconder = (sim) => document.documentElement.classList.toggle('topo-escondido', sim);
  const emUso = () => (botaoMenu && botaoMenu.getAttribute('aria-expanded') === 'true') ||
    !!topo.querySelector(':focus-visible');

  window.addEventListener('scroll', () => {
    const fim = document.documentElement.scrollHeight - window.innerHeight;
    const y = Math.min(Math.max(window.scrollY, 0), fim); // sem o "elástico" do iPhone
    const escondido = document.documentElement.classList.contains('topo-escondido');
    // topo-fica: um botão da página está levando a pessoa a um começo (servicos-abas.js)
    const fica = document.documentElement.classList.contains('topo-fica');
    if (!celular.matches || fica || y < topo.offsetHeight * 2) { esconder(false); ancora = y; return; }
    // a âncora acompanha o ponto mais longe na direção atual
    ancora = escondido ? Math.max(ancora, y) : Math.min(ancora, y);
    if (!escondido && y - ancora > FOLGA && !emUso()) {
      esconder(true); ancora = y;
    } else if (escondido && ancora - y > FOLGA) {
      esconder(false); ancora = y;
    }
  }, { passive: true });
  topo.addEventListener('focusin', () => esconder(false));
  celular.addEventListener('change', () => esconder(false));
}

/* Dúvidas: a resposta abre e fecha deslizando. Sem JavaScript, ou com
   "reduzir movimento", abre na hora, como o navegador já faz. */
function iniciarDuvidas() {
  const calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.perguntas__lista details').forEach((item) => {
    const pergunta = item.querySelector('summary');
    if (!pergunta || typeof item.animate !== 'function') return;
    let animacao = null;

    pergunta.addEventListener('click', (evento) => {
      if (calmo && calmo.matches) return;
      evento.preventDefault();
      const de = item.offsetHeight;
      const abrir = !item.open || item.classList.contains('fechando');
      if (animacao) animacao.cancel();
      item.open = true;
      item.classList.toggle('fechando', !abrir);
      const borda = item.offsetHeight - item.clientHeight;
      const para = abrir ? item.offsetHeight : pergunta.offsetHeight + borda;
      item.style.overflow = 'hidden';
      animacao = item.animate({ height: [`${de}px`, `${para}px`] },
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      animacao.onfinish = () => {
        if (!abrir) item.open = false;
        item.classList.remove('fechando');
        item.style.overflow = '';
        animacao = null;
      };
    });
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

  // "Ainda não sei" não combina com os outros serviços: marcar um desmarca o outro.
  form.addEventListener('change', (evento) => {
    const caixa = evento.target;
    if (caixa.name !== 'servico' || !caixa.checked) return;
    form.querySelectorAll('input[name="servico"]').forEach((outra) => {
      if (outra.hasAttribute('data-nao-sei') !== caixa.hasAttribute('data-nao-sei')) outra.checked = false;
    });
  });

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = {
      nome: form.elements.nome.value,
      negocio: form.elements.negocio.value,
      precisa: form.elements.precisa.value,
    };
    let mensagem = montarMensagemFormulario(dados);

    // Serviços marcados nas pílulas (só na página inicial): entram no começo da mensagem.
    const marcados = Array.from(form.querySelectorAll('input[name="servico"]:checked'))
      .map((caixa) => caixa.value);
    if (mensagem !== null && marcados.length) {
      const servico = marcados.length === 1 ? marcados[0]
        : `${marcados.slice(0, -1).join(', ')} e ${marcados[marcados.length - 1]}`;
      mensagem = montarMensagemFormulario({ ...dados, servico });
    }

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

/* Coloca o ano atual no rodapé (© 2027, 2028...). */
function preencherAno() {
  document.querySelectorAll('[data-ano]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

/* Link direto para uma parte da página (ex.: index.html#contato).
   Enquanto a página carrega, as abas e as animações mudam a altura dela.
   No fim da carga, coloca a pessoa de novo na parte certa, a menos que ela
   já tenha mexido na página. Só depois disso liga a rolagem suave. */
function iniciarAncora() {
  let mexeu = false;
  const sinais = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  const marcar = () => { mexeu = true; };
  sinais.forEach((sinal) => window.addEventListener(sinal, marcar, { passive: true }));

  function arrumar() {
    if (mexeu || window.location.hash.length < 2) return;
    let id = window.location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (erro) { /* endereço estranho: usa como veio */ }
    const alvo = document.getElementById(id);
    if (alvo) alvo.scrollIntoView({ behavior: 'instant' });
  }
  function depoisDaCarga() {
    arrumar();
    // 1,8 s: depois da última medida das animações (movimento.js, 1,5 s).
    window.setTimeout(() => {
      arrumar();
      sinais.forEach((sinal) => window.removeEventListener(sinal, marcar));
      document.documentElement.classList.add('rolagem-suave');
    }, 1800);
  }
  if (document.readyState === 'complete') depoisDaCarga();
  else window.addEventListener('load', depoisDaCarga);
}
