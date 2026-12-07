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
  const partes = [aplicarLinksWhatsApp, iniciarMenu, iniciarPaineis, iniciarAbas,
                  iniciarDemo, iniciarPortfolio, iniciarFormulario, iniciarFundoVivo, preencherAno];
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

/* Painéis dos serviços: ao clicar num cartão, ele "cresce" até o meio
   da tela e vira um painel com os detalhes. O efeito usa a transição de
   telas do navegador (View Transitions). Em navegador antigo, ou com
   "reduzir movimento" ligado, o painel só aparece, sem o crescimento. */
function iniciarPaineis() {
  const botoes = document.querySelectorAll('[data-painel]');
  if (!botoes.length) return;

  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const temTransicao = typeof document.startViewTransition === 'function' && !reduzirMovimento;

  // Roda a mudança com a transição, se der; devolve quando terminar.
  function trocar(mudanca) {
    if (!temTransicao) {
      mudanca();
      return Promise.resolve();
    }
    return document.startViewTransition(mudanca).finished;
  }

  botoes.forEach((botao) => {
    const painel = document.getElementById(botao.getAttribute('aria-controls'));
    const cartao = botao.closest('.cartao');
    if (!painel || !cartao || typeof painel.showModal !== 'function') return;
    if (!temTransicao && !reduzirMovimento) painel.classList.add('painel--esmaecer');

    // O mesmo nome no cartão (antes) e no painel (depois) faz o
    // navegador animar um virando o outro.
    function abrir() {
      cartao.style.viewTransitionName = 'servico';
      trocar(() => {
        cartao.style.viewTransitionName = '';
        painel.style.viewTransitionName = 'servico';
        painel.showModal();
      });
    }

    function fechar() {
      if (!painel.open) return;
      trocar(() => {
        painel.style.viewTransitionName = '';
        painel.close(); // o foco volta sozinho para o cartão
        cartao.style.viewTransitionName = 'servico';
      }).finally(() => {
        cartao.style.viewTransitionName = '';
      });
    }

    botao.addEventListener('click', abrir);
    painel.querySelectorAll('[data-fechar]').forEach((x) => x.addEventListener('click', fechar));
    // Tecla Esc: fecha com a mesma animação.
    painel.addEventListener('cancel', (evento) => {
      evento.preventDefault();
      fechar();
    });
    // Clique fora do painel (no fundo escurecido) também fecha.
    painel.addEventListener('click', (evento) => {
      if (evento.target === painel) fechar();
    });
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
  }, { threshold: 0.15 });
  observador.observe(chat);
}

/* Abas de "Como funciona": mostra os passos de um serviço por vez.
   Sem JavaScript, os três aparecem um embaixo do outro.
   Teclado: setas esquerda/direita trocam de aba; Home e End vão às pontas. */
function iniciarAbas() {
  const lista = document.querySelector('[role="tablist"]');
  if (!lista) return;
  const abas = [...lista.querySelectorAll('[role="tab"]')];

  function mostrar(abaEscolhida, darFoco) {
    for (const aba of abas) {
      const escolhida = aba === abaEscolhida;
      const painel = document.getElementById(aba.getAttribute('aria-controls'));
      aba.setAttribute('aria-selected', String(escolhida));
      aba.tabIndex = escolhida ? 0 : -1;
      painel.hidden = !escolhida;
      if (escolhida) {
        painel.classList.remove('como__painel--entrando');
        void painel.offsetWidth; // reinicia a animação de entrada
        painel.classList.add('como__painel--entrando');
      }
    }
    if (darFoco) abaEscolhida.focus();
  }

  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => mostrar(aba, false));
    aba.addEventListener('keydown', (evento) => {
      const destino = {
        ArrowRight: abas[(i + 1) % abas.length],
        ArrowLeft: abas[(i - 1 + abas.length) % abas.length],
        Home: abas[0],
        End: abas[abas.length - 1],
      }[evento.key];
      if (!destino) return;
      evento.preventDefault();
      mostrar(destino, true);
    });
  });

  // Começa com a aba marcada no HTML (a primeira), sem animar
  const inicial = abas.find((a) => a.getAttribute('aria-selected') === 'true') || abas[0];
  mostrar(inicial, false);
  document.getElementById(inicial.getAttribute('aria-controls')).classList.remove('como__painel--entrando');
}

/* Projetos (portfólio): a seção e o link "Projetos" do menu começam
   escondidos no HTML e só aparecem quando CONFIG.upgradeLab.mostrarPortfolio
   for true. */
function iniciarPortfolio() {
  const secao = document.getElementById('projetos');
  if (!secao || !chaves().mostrarPortfolio) return;
  secao.hidden = false;
  document.querySelectorAll('li[data-link-projetos]').forEach((item) => { item.hidden = false; });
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
      erro.textContent = 'Preencha seu nome e qual é a sua empresa.';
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

/* Fundo vivo da primeira tela: pontos que flutuam e se ligam por linhas,
   nas cores da marca. Perto do mouse, os pontos são puxados de leve.
   Para quando a primeira tela sai da tela (não gasta bateria à toa) e
   não roda com "reduzir movimento" ligado. */
function iniciarFundoVivo() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('canvas[data-rede]').forEach(montarFundoVivo);
}

// Liga a rede de um canvas (cada seção tem o seu).
function montarFundoVivo(canvas) {
  if (!canvas.getContext) return;
  if (!canvas.getClientRects().length) return; // escondido (ex.: com o fundo contínuo ligado)

  const ctx = canvas.getContext('2d');
  const area = canvas.parentElement;
  // Fundo escuro: verde, laranja e branco. Fundo claro (data-tema="claro"): azul-noite.
  const claro = canvas.dataset.tema === 'claro';
  const cores = claro ? ['11, 27, 51'] : ['46, 211, 160', '255, 138, 43', '255, 255, 255'];
  const forca = claro ? 0.6 : 1; // no fundo claro, linhas e pontos ficam mais discretos
  const distanciaLigacao = 140;
  let largura = 0;
  let altura = 0;
  let pontos = [];
  let mouse = null;
  let quadro = 0;
  let emTela = true;

  function medir() {
    const caixa = area.getBoundingClientRect();
    const escala = Math.min(window.devicePixelRatio || 1, 2);
    largura = caixa.width;
    altura = caixa.height;
    canvas.width = largura * escala;
    canvas.height = altura * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    // Menos pontos em telas pequenas: o celular continua leve
    const quantidade = Math.max(24, Math.min(90, Math.round((largura * altura) / 16000)));
    pontos = Array.from({ length: quantidade }, () => ({
      x: Math.random() * largura,
      y: Math.random() * altura,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      raio: 1 + Math.random() * 1.8,
      cor: cores[Math.floor(Math.random() * cores.length)],
    }));
  }

  function desenhar() {
    quadro = requestAnimationFrame(desenhar);
    ctx.clearRect(0, 0, largura, altura);

    for (const p of pontos) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > largura) p.vx *= -1;
      if (p.y < 0 || p.y > altura) p.vy *= -1;
      if (mouse) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 200 && d > 1) {
          p.x += (dx / d) * 0.6;
          p.y += (dy / d) * 0.6;
        }
      }
    }

    // Linhas entre pontos próximos
    ctx.lineWidth = 1;
    for (let i = 0; i < pontos.length; i++) {
      const a = pontos[i];
      for (let j = i + 1; j < pontos.length; j++) {
        const b = pontos[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < distanciaLigacao) {
          ctx.strokeStyle = `rgba(${a.cor}, ${((1 - d / distanciaLigacao) * 0.28 * forca).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Linhas do mouse até os pontos perto dele
    if (mouse) {
      for (const p of pontos) {
        const d = Math.hypot(mouse.x - p.x, mouse.y - p.y);
        if (d < 180) {
          ctx.strokeStyle = `rgba(255, 138, 43, ${((1 - d / 180) * 0.5).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      }
    }

    // Os pontos
    for (const p of pontos) {
      ctx.fillStyle = `rgba(${p.cor}, ${(0.85 * forca).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.raio, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function ligar() {
    if (!quadro && emTela) quadro = requestAnimationFrame(desenhar);
  }
  function parar() {
    cancelAnimationFrame(quadro);
    quadro = 0;
  }

  medir();
  let ajustando = 0;
  window.addEventListener('resize', () => {
    clearTimeout(ajustando);
    ajustando = setTimeout(medir, 200);
  });

  // O fundo não recebe o mouse (pointer-events: none), então o mouse é lido na seção inteira
  // (no fundo contínuo não há seção: o mouse é lido na página toda)
  const secao = canvas.closest('section') || document.documentElement;
  secao.addEventListener('pointermove', (evento) => {
    const caixa = canvas.getBoundingClientRect();
    mouse = { x: evento.clientX - caixa.left, y: evento.clientY - caixa.top };
  });
  secao.addEventListener('pointerleave', () => { mouse = null; });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entradas) => {
      emTela = entradas[0].isIntersecting;
      if (emTela) ligar(); else parar();
    }).observe(area);
  }
  ligar();
}

/* Coloca o ano atual no rodapé (© 2027, 2028...). */
function preencherAno() {
  document.querySelectorAll('[data-ano]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}
