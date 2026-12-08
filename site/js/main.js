/* =====================================================================
   MAIN.JS — liga as partes da página.
   Cada função procura o seu pedaço da página. Se não achar (porque a
   seção foi apagada no site de um cliente), ela simplesmente não faz nada.
   Usa CONFIG (config.js) e as funções de whatsapp.js.

   Regra da casa: tudo o que entra na página é criado com createElement
   e textContent. Assim, o que a pessoa digita aparece como texto e nunca
   vira código.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', iniciar);

function iniciar() {
  // Cada parte roda protegida: se uma der erro (ex.: algo errado no
  // config.js), as outras continuam funcionando.
  const partes = [aplicarLinksWhatsApp, iniciarMenu, iniciarBotaoFlutuante,
                  iniciarPaineis, iniciarAbas, iniciarTipos,
                  iniciarDemo, iniciarPortfolio, iniciarFormulario, iniciarFundo,
                  iniciarMaquina, iniciarDemoSite, iniciarDemoInstitucional,
                  iniciarDemoCatalogo, iniciarDemoAtendente,
                  iniciarDemoAutomacao, iniciarDemoEtapas, iniciarEscada, iniciarPrevia, preencherAno];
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

/* ---------- Ajudantes (usados pelas partes abaixo) ---------- */

/* Lê as chaves liga/desliga sem quebrar se a parte upgradeLab
   não existir (ex.: no site de um cliente). */
function chaves() {
  return (typeof CONFIG !== 'undefined' && CONFIG.upgradeLab) || {};
}

/* Espera um tempo, em milissegundos. */
function esperar(ms) {
  return new Promise((pronto) => setTimeout(pronto, ms));
}

/* Cria um elemento com classe e texto. */
function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

/* Hora no formato 14:05. Sem hora, usa a de agora. */
function formatarHora(totalMinutos) {
  if (totalMinutos === undefined) {
    const agora = new Date();
    totalMinutos = agora.getHours() * 60 + agora.getMinutes();
  }
  totalMinutos = ((totalMinutos % 1440) + 1440) % 1440;
  return String(Math.floor(totalMinutos / 60)).padStart(2, '0') + ':' +
         String(totalMinutos % 60).padStart(2, '0');
}

/* '23:14' + 1 minuto = '23:15' */
function somarMinutos(hora, minutos) {
  const [h, m] = hora.split(':').map(Number);
  return formatarHora(h * 60 + m + minutos);
}

/* Roda `acao` uma vez só, quando `alvo` aparece na tela. */
function quandoAparecer(alvo, acao, limiar) {
  if (!('IntersectionObserver' in window)) {
    acao();
    return;
  }
  const observador = new IntersectionObserver((entradas) => {
    if (!entradas.some((entrada) => entrada.isIntersecting)) return;
    observador.disconnect();
    acao();
  }, { threshold: limiar });
  observador.observe(alvo);
}

/* ---------- Partes da página ---------- */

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

/* Botão flutuante do WhatsApp: fica escondido enquanto o botão grande da
   primeira tela está à vista (os dois juntos competem e o flutuante
   cobria a legenda da máquina) e aparece quando a pessoa desce a página.
   O rootMargin desconta a altura do topo fixo, que cobre o alto da tela. */
function iniciarBotaoFlutuante() {
  const flutuante = document.querySelector('.whatsapp-flutuante');
  const principal = document.querySelector('.hero a[data-wa]');
  if (!flutuante || !principal || !('IntersectionObserver' in window)) return;
  // Já começa no estado certo, para o botão não piscar quando a página abre
  const caixa = principal.getBoundingClientRect();
  const aVista = caixa.bottom > 68 && caixa.top < window.innerHeight;
  flutuante.classList.toggle('whatsapp-flutuante--escondido', aVista);
  const observador = new IntersectionObserver(([entrada]) => {
    flutuante.classList.toggle('whatsapp-flutuante--escondido', entrada.isIntersecting);
  }, { rootMargin: '-68px 0px 0px 0px' });
  observador.observe(principal);
}

/* Painéis dos serviços: ao clicar em "Ver detalhes", o texto do serviço
   "cresce" até o meio da tela e vira um painel com os detalhes. O efeito
   usa a transição de telas do navegador (View Transitions). Em navegador
   antigo, ou com "reduzir movimento" ligado, o painel só aparece. */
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
    // A parte que "cresce": o texto do serviço (a demonstração fica parada)
    const origem = botao.closest('.cartao__texto') || botao.closest('.cartao');
    if (!painel || !origem || typeof painel.showModal !== 'function') return;
    if (!temTransicao && !reduzirMovimento) painel.classList.add('painel--esmaecer');

    // O mesmo nome na origem (antes) e no painel (depois) faz o
    // navegador animar um virando o outro.
    function abrir() {
      origem.style.viewTransitionName = 'servico';
      trocar(() => {
        origem.style.viewTransitionName = '';
        painel.style.viewTransitionName = 'servico';
        painel.showModal();
      });
    }

    function fechar() {
      if (!painel.open) return;
      trocar(() => {
        painel.style.viewTransitionName = '';
        painel.close(); // o foco volta sozinho para o botão
        origem.style.viewTransitionName = 'servico';
      }).finally(() => {
        origem.style.viewTransitionName = '';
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

/* Conversa de exemplo do painel do WhatsApp: as mensagens aparecem uma
   a uma quando o painel abre. Sem JS, ou com "reduzir movimento" ligado,
   a conversa aparece inteira e parada. */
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

/* Tipos de cada serviço em "Como funciona": cada botão mostra o bloco
   que ele controla (aria-controls) e esconde os outros do mesmo grupo.
   Sem JavaScript, nada fica escondido: os blocos aparecem um embaixo do outro. */
function iniciarTipos() {
  document.querySelectorAll('[data-tipos]').forEach((grupo) => {
    const botoes = [...grupo.querySelectorAll('[data-tipo]')];
    const blocos = botoes.map((botao) => document.getElementById(botao.getAttribute('aria-controls')));
    if (!botoes.length || blocos.some((bloco) => !bloco)) return;

    function mostrar(escolhido) {
      botoes.forEach((botao, i) => {
        const marcado = botao === escolhido;
        botao.setAttribute('aria-pressed', String(marcado));
        blocos[i].hidden = !marcado;
      });
    }

    // No celular os botões ficam grudados no topo. Se a pessoa já desceu
    // pelo tipo anterior, leva a página para o começo do tipo novo.
    function irParaOComeco(bloco) {
      const distancia = bloco.getBoundingClientRect().top - grupo.getBoundingClientRect().bottom - 12;
      if (distancia >= 0) return;
      const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: window.scrollY + distancia, behavior: reduzir ? 'auto' : 'smooth' });
    }

    botoes.forEach((botao, i) => botao.addEventListener('click', () => {
      mostrar(botao);
      irParaOComeco(blocos[i]);
    }));
    mostrar(botoes.find((b) => b.getAttribute('aria-pressed') === 'true') || botoes[0]);
  });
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

/* Fundo da página: sinais que sobem em degraus pela malha de pontos,
   como o logo, do laranja (esperando) ao verde (feito). Os sinais só
   passam por espaço vazio, nunca por cima de texto, e somem quando a
   página rola. Perto do mouse, os pontos da malha acendem.
   A malha em si é desenhada pelo CSS: sem JavaScript, ou com "reduzir
   movimento" ligado, ela fica lá, parada.
   O desenho para quando a aba fica escondida (não gasta bateria à toa). */
function iniciarFundo() {
  const canvas = document.querySelector('canvas[data-sinais]');
  if (!canvas || !canvas.getContext) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  const PASSO = 32;     // distância entre os pontos da malha (igual ao CSS)
  const INICIO = 2;     // o primeiro ponto da malha fica em 2px, 2px (igual ao CSS)
  const LARANJA = [255, 138, 43];
  const VERDE = [46, 211, 160];
  const FIM = 1.4;      // segundos que o anel verde leva para sumir
  // Por cima destes o sinal não passa: textos, botões, telas de exemplo...
  const CONTEUDO = 'p, h1, h2, h3, h4, li, a, button, label, summary, dt, dd, figure, img, ' +
    'input, textarea, table, form, .marco, .degraus, .navegador, .busca, .zap, .planilha, ' +
    '.demo-auto__mesa, .demo-auto__comandos, .demo-site__trocar, .case__tela, .abas, ' +
    '.servicos__ajuda, .topo, .rodape, .whatsapp-flutuante, .tipos, .tipo__demo';
  let largura = 0;
  let altura = 0;
  let sinais = [];
  let mouse = null;
  let quadro = 0;
  let proximo = 0;
  let rolou = -Infinity; // quando a página rolou pela última vez

  function medir() {
    const escala = Math.min(window.devicePixelRatio || 1, 1.5);
    largura = window.innerWidth;
    altura = window.innerHeight;
    canvas.width = Math.round(largura * escala);
    canvas.height = Math.round(altura * escala);
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
  }

  // Um caminho em degraus: anda para a direita, sobe, anda, sobe...
  function caminho(agora) {
    const colunas = Math.floor(largura / PASSO);
    const linhas = Math.floor(altura / PASSO);
    let x = Math.floor(Math.random() * Math.max(1, colunas - 10));
    let y = Math.floor(linhas * 0.4 + Math.random() * linhas * 0.6);
    const pontos = [[x, y]];
    const degraus = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < degraus; i++) {
      x += 2 + Math.floor(Math.random() * 4);
      pontos.push([x, y]);
      y -= 1 + Math.floor(Math.random() * 3);
      pontos.push([x, y]);
    }
    const px = pontos.map(([cx, cy]) => [cx * PASSO + INICIO, cy * PASSO + INICIO]);
    const acumulado = [0];
    for (let i = 1; i < px.length; i++) {
      const trecho = Math.abs(px[i][0] - px[i - 1][0]) + Math.abs(px[i][1] - px[i - 1][1]);
      acumulado.push(acumulado[i - 1] + trecho);
    }
    return { px, acumulado, total: acumulado[acumulado.length - 1], inicio: agora, velocidade: 70 + Math.random() * 45 };
  }

  // O caminho só serve se passar por espaço vazio (confere de 20 em 20px)
  function livre(sinal) {
    for (let d = 0; d <= sinal.total; d += 20) {
      const [x, y] = pontoEm(sinal, d);
      if (x < 0 || y < 0 || x > largura || y > altura) continue;
      const debaixo = document.elementFromPoint(x, y);
      if (debaixo && debaixo.closest(CONTEUDO)) return false;
    }
    return true;
  }

  // Tenta alguns caminhos; se nenhum estiver livre, fica para a próxima
  function novoSinal(agora) {
    for (let tentativa = 0; tentativa < 8; tentativa++) {
      const sinal = caminho(agora);
      if (livre(sinal)) return sinal;
    }
    return null;
  }

  // O ponto do caminho a uma distância d do começo
  function pontoEm(sinal, d) {
    const { px, acumulado } = sinal;
    for (let i = 1; i < px.length; i++) {
      if (d <= acumulado[i]) {
        const t = (d - acumulado[i - 1]) / ((acumulado[i] - acumulado[i - 1]) || 1);
        return [px[i - 1][0] + (px[i][0] - px[i - 1][0]) * t, px[i - 1][1] + (px[i][1] - px[i - 1][1]) * t];
      }
    }
    return px[px.length - 1];
  }

  // Cor entre o laranja (t = 0) e o verde (t = 1)
  function cor(t, alfa) {
    const c = LARANJA.map((v, i) => Math.round(v + (VERDE[i] - v) * t));
    return 'rgba(' + c[0] + ', ' + c[1] + ', ' + c[2] + ', ' + alfa.toFixed(3) + ')';
  }

  // Risca o caminho entre as distâncias a e b
  function riscar(sinal, a, b) {
    const inicio = pontoEm(sinal, a);
    const fim = pontoEm(sinal, b);
    ctx.beginPath();
    ctx.moveTo(inicio[0], inicio[1]);
    for (let i = 1; i < sinal.px.length; i++) {
      if (sinal.acumulado[i] > a && sinal.acumulado[i] < b) ctx.lineTo(sinal.px[i][0], sinal.px[i][1]);
    }
    ctx.lineTo(fim[0], fim[1]);
    ctx.stroke();
  }

  function bolinha(x, y, raio, estilo) {
    ctx.fillStyle = estilo;
    ctx.beginPath();
    ctx.arc(x, y, raio, 0, Math.PI * 2);
    ctx.fill();
  }

  function desenhar(agora) {
    quadro = requestAnimationFrame(desenhar);
    ctx.clearRect(0, 0, largura, altura);

    // Os pontos da malha perto do mouse acendem
    if (mouse) {
      const raio = 150;
      const coluna0 = Math.max(0, Math.floor((mouse.x - raio) / PASSO));
      const coluna1 = Math.ceil((mouse.x + raio) / PASSO);
      const linha0 = Math.max(0, Math.floor((mouse.y - raio) / PASSO));
      const linha1 = Math.ceil((mouse.y + raio) / PASSO);
      for (let cx = coluna0; cx <= coluna1; cx++) {
        for (let cy = linha0; cy <= linha1; cy++) {
          const x = cx * PASSO + INICIO;
          const y = cy * PASSO + INICIO;
          const d = Math.hypot(x - mouse.x, y - mouse.y);
          if (d < raio) bolinha(x, y, 1.4, 'rgba(176, 205, 255, ' + (Math.pow(1 - d / raio, 1.5) * 0.7).toFixed(3) + ')');
        }
      }
    }

    // Um sinal novo de vez em quando (menos sinais em tela pequena).
    // Enquanto a página rola, não nasce nenhum.
    const maximo = largura < 720 ? 2 : 5;
    if (agora >= proximo && agora - rolou > 400 && sinais.length < maximo) {
      const novo = novoSinal(agora);
      if (novo) sinais.push(novo);
      proximo = agora + 1100 + Math.random() * 1000;
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    sinais = sinais.filter((sinal) => {
      const andado = ((agora - sinal.inicio) / 1000) * sinal.velocidade;
      const cabeca = Math.min(andado, sinal.total);
      const depois = (andado - sinal.total) / sinal.velocidade; // segundos desde que chegou
      // a página rolou: o sinal some depressa (o texto pode ter ido para baixo dele)
      const sumindo = sinal.corte ? 1 - (agora - sinal.corte) / 350 : 1;
      if (depois > FIM || sumindo <= 0) return false;
      const apagando = (depois > 0 ? 1 - depois / FIM : 1) * sumindo;

      // Por onde o sinal passou fica um risco fraco: a trilha acesa
      ctx.lineWidth = 1;
      ctx.strokeStyle = cor(cabeca / sinal.total, 0.16 * apagando);
      riscar(sinal, 0, cabeca);

      if (depois <= 0) {
        // A cauda brilha mais perto do sinal
        const cauda = 96;
        const partes = 8;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < partes; i++) {
          const a = Math.max(0, cabeca - cauda + (cauda / partes) * i);
          const b = Math.max(0, cabeca - cauda + (cauda / partes) * (i + 1));
          if (b <= a) continue;
          ctx.strokeStyle = cor(b / sinal.total, ((i + 1) / partes) * 0.6 * apagando);
          riscar(sinal, a, b);
        }
        const [x, y] = pontoEm(sinal, cabeca);
        bolinha(x, y, 6, cor(cabeca / sinal.total, 0.16 * apagando));
        bolinha(x, y, 2, cor(cabeca / sinal.total, 0.95 * apagando));
      } else {
        // Chegou: um anel verde se abre no fim do caminho (feito)
        const [x, y] = sinal.px[sinal.px.length - 1];
        const t = depois / FIM;
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = cor(1, 0.7 * (1 - t) * sumindo);
        ctx.beginPath();
        ctx.arc(x, y, 3 + t * 16, 0, Math.PI * 2);
        ctx.stroke();
        bolinha(x, y, 2.2, cor(1, 0.9 * (1 - t) * sumindo));
      }
      return true;
    });
  }

  function ligar() {
    if (!quadro && !document.hidden) quadro = requestAnimationFrame(desenhar);
  }
  function parar() {
    cancelAnimationFrame(quadro);
    quadro = 0;
    sinais = [];
  }

  medir();
  let ajustando = 0;
  window.addEventListener('resize', () => {
    clearTimeout(ajustando);
    ajustando = setTimeout(medir, 200);
  });
  window.addEventListener('scroll', () => {
    rolou = performance.now();
    sinais.forEach((sinal) => { if (!sinal.corte) sinal.corte = rolou; });
  }, { passive: true });
  window.addEventListener('pointermove', (evento) => {
    if (evento.pointerType === 'touch') return;
    mouse = { x: evento.clientX, y: evento.clientY };
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse = null; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) parar();
    else ligar();
  });
  ligar();
}

/* A máquina do topo: os três serviços trabalhando juntos, num exemplo.
   1) a mensagem chega no WhatsApp e o atendente de IA responde;
   2) um sinal sobe pela trilha e o pedido entra na planilha;
   3) outro sinal sobe e o dono recebe o resumo.
   Depois recomeça com o próximo exemplo de CONFIG.upgradeLab.cenarios.
   Pausa quando a máquina sai da tela ou a aba fica escondida.
   Com "reduzir movimento" ligado (prefers-reduced-motion), fica parada no
   primeiro exemplo, já pronto: é o que está escrito no HTML. */
function iniciarMaquina() {
  const palco = document.querySelector('[data-maquina]');
  const cenarios = chaves().cenarios;
  if (!palco || !Array.isArray(cenarios) || !cenarios.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const chat = palco.querySelector('[data-chat]');
  const linhas = palco.querySelector('[data-linhas]');
  const resumo = palco.querySelector('[data-resumo]');
  const estados = [...palco.querySelectorAll('[data-estado]')];
  const estacoes = [...palco.querySelectorAll('.estacao')];
  const trilhas = [...palco.querySelectorAll('[data-trilha]')];
  const sinal = palco.querySelector('[data-sinal]');
  const desenho = palco.querySelector('svg');
  if (!chat || !linhas || !resumo || estados.length < 3 || estacoes.length < 3 ||
      trilhas.length < 2 || !sinal || !desenho) return;

  // O que cada estação diz em cada estado.
  // parado = ainda não chegou nada; esperando = trabalhando (laranja); feito = pronto (verde)
  const FALAS = [
    { parado: 'aguardando mensagem', esperando: 'IA respondendo', feito: 'IA respondeu' },
    { parado: 'aguardando pedido', esperando: 'anotando o pedido', feito: 'planilha atualizada' },
    { parado: 'aguardando', esperando: 'enviando', feito: 'enviado' },
  ];

  // Uma cópia de cada trilha, por cima, que acende enquanto o sinal passa
  const brilhos = trilhas.map((trilha) => {
    const brilho = trilha.cloneNode();
    brilho.removeAttribute('data-trilha');
    brilho.setAttribute('class', 'trilha-brilho');
    brilho.setAttribute('pathLength', '1');
    trilha.after(brilho);
    return brilho;
  });

  // Pausa: quando a máquina sai da tela ou a aba fica escondida,
  // a próxima etapa espera até ela voltar.
  let naTela = true;
  let acordar = null;
  function liberado() {
    if (naTela && !document.hidden) return Promise.resolve();
    return new Promise((pronto) => { acordar = pronto; });
  }
  function conferir() {
    if (acordar && naTela && !document.hidden) {
      const pronto = acordar;
      acordar = null;
      pronto();
    }
  }
  document.addEventListener('visibilitychange', conferir);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entradas) => {
      naTela = entradas[0].isIntersecting;
      conferir();
    }).observe(palco);
  }
  async function pausa(ms) {
    await esperar(ms);
    await liberado();
  }

  function marcar(i, estado, texto) {
    estados[i].className = 'estado estado--' + estado;
    estados[i].textContent = texto || FALAS[i][estado];
    estacoes[i].classList.toggle('estacao--trabalhando', estado === 'esperando');
  }

  function bolha(de, texto, hora) {
    const li = criar('li', 'bolha bolha--' + (de === 'ia' ? 'ia' : 'cliente') + ' bolha--entrando', texto);
    const tempo = criar('time', '', hora);
    if (de === 'ia') {
      tempo.append(' ');
      tempo.append(criar('span', 'vistos', '✓✓'));
    }
    li.append(tempo);
    return li;
  }

  function digitando() {
    const li = criar('li', 'bolha bolha--ia bolha--digitando');
    for (let i = 0; i < 3; i++) li.append(criar('i'));
    return li;
  }

  // O sinal sobe pela trilha n. No celular as trilhas não aparecem
  // (as estações ficam uma embaixo da outra): só a ligação entre elas pisca.
  function viajar(n, duracao) {
    const trilha = trilhas[n];
    const brilho = brilhos[n];
    const destino = estacoes[n + 1];
    destino.classList.add('estacao--recebendo');
    if (!desenho.getClientRects().length) {
      return esperar(duracao).then(() => {
        brilho.style.strokeDashoffset = '0';
        destino.classList.remove('estacao--recebendo');
      });
    }
    const total = trilha.getTotalLength();
    const inicio = performance.now();
    sinal.classList.add('sinal--andando');
    return new Promise((pronto) => {
      function passo(agora) {
        const t = Math.min(1, (agora - inicio) / duracao);
        const suave = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const ponto = trilha.getPointAtLength(total * suave);
        sinal.setAttribute('cx', ponto.x.toFixed(1));
        sinal.setAttribute('cy', ponto.y.toFixed(1));
        brilho.style.strokeDashoffset = String(1 - suave);
        if (t < 1) {
          requestAnimationFrame(passo);
          return;
        }
        sinal.classList.remove('sinal--andando');
        destino.classList.remove('estacao--recebendo');
        pronto();
      }
      requestAnimationFrame(passo);
    });
  }

  // O pedido entra na planilha, uma célula de cada vez.
  // A planilha guarda só as 3 linhas mais novas.
  async function novaLinha(cenario) {
    linhas.querySelectorAll('.linha--nova').forEach((linha) => linha.classList.remove('linha--nova'));
    while (linhas.rows.length >= 3) linhas.deleteRow(0);
    const tr = criar('tr', 'linha--nova');
    const valores = [cenario.cliente, cenario.servico, cenario.bairro, cenario.visita];
    const celulas = valores.map(() => tr.appendChild(criar('td')));
    linhas.append(tr);
    for (let i = 0; i < valores.length; i++) {
      await pausa(170);
      celulas[i].textContent = valores[i];
    }
  }

  function zerar() {
    chat.replaceChildren();
    resumo.textContent = '';
    resumo.classList.add('estacao__resumo--vazio');
    brilhos.forEach((brilho) => { brilho.style.strokeDashoffset = '1'; });
    marcar(0, 'parado');
    marcar(1, 'parado');
    marcar(2, 'parado');
  }

  async function rodar(cenario) {
    zerar();
    await pausa(800);

    // 1) WhatsApp: duas perguntas, duas respostas
    marcar(0, 'esperando');
    for (let i = 0; i < cenario.conversa.length; i++) {
      const fala = cenario.conversa[i];
      const hora = somarMinutos(cenario.hora, Math.floor(i / 2));
      if (fala.de === 'ia') {
        const pontinhos = digitando();
        chat.append(pontinhos);
        await pausa(1100);
        pontinhos.remove();
      }
      chat.append(bolha(fala.de, fala.texto, hora));
      await pausa(fala.de === 'ia' ? 1000 : 750);
    }
    marcar(0, 'feito');

    // 2) Planilha
    marcar(1, 'esperando');
    await viajar(0, 900);
    await novaLinha(cenario);
    await pausa(350);
    marcar(1, 'feito');

    // 3) Resumo para o dono
    marcar(2, 'esperando');
    await viajar(1, 800);
    resumo.textContent = cenario.resumo;
    resumo.classList.remove('estacao__resumo--vazio');
    marcar(2, 'feito', 'enviado às ' + cenario.resumoHora);
    await pausa(4500);
  }

  async function repetir() {
    for (let i = 0; ; i++) {
      await rodar(cenarios[i % cenarios.length]);
    }
  }

  // O HTML traz o primeiro exemplo pronto. A máquina recomeça do zero,
  // então a linha dele sai da planilha (ela entra de novo, ao vivo).
  const linhaPronta = linhas.querySelector('.linha--nova');
  if (linhaPronta) linhaPronta.remove();
  palco.classList.add('maquina__palco--ao-vivo');
  repetir().catch((erro) => console.error('Erro na máquina do topo:', erro));
}

/* Demonstração do site: os botões mostram o mesmo site de exemplo
   no computador e no celular. */
function iniciarDemoSite() {
  document.querySelectorAll('[data-demo-site]').forEach((demo) => {
    const botoes = [...demo.querySelectorAll('[data-tela]')];
    botoes.forEach((botao) => {
      botao.addEventListener('click', () => {
        botoes.forEach((outro) => outro.setAttribute('aria-pressed', String(outro === botao)));
        demo.dataset.modo = botao.dataset.tela;
      });
    });
  });
}

/* Tipo "Site institucional": o menu do site de exemplo troca a página.
   Sem JavaScript, as três páginas aparecem uma embaixo da outra. */
function iniciarDemoInstitucional() {
  document.querySelectorAll('[data-demo-institucional]').forEach((demo) => {
    const botoes = [...demo.querySelectorAll('[data-pagina]')];
    const paginas = [...demo.querySelectorAll('[data-pagina-conteudo]')];
    if (!botoes.length || !paginas.length) return;

    function abrir(nome) {
      botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pagina === nome)));
      paginas.forEach((p) => { p.hidden = p.dataset.paginaConteudo !== nome; });
    }

    botoes.forEach((botao) => botao.addEventListener('click', () => abrir(botao.dataset.pagina)));
    abrir(botoes[0].dataset.pagina);
  });
}

/* Tipo "Catálogo": ao tocar em "Pedir no WhatsApp", aparece a mensagem
   pronta que o cliente mandaria, já com o nome do produto. */
function iniciarDemoCatalogo() {
  document.querySelectorAll('[data-demo-catalogo]').forEach((demo) => {
    const msg = demo.querySelector('[data-catalogo-msg]');
    if (!msg) return;
    demo.querySelectorAll('[data-produto]').forEach((botao) => {
      botao.addEventListener('click', () => {
        msg.textContent = 'Olá! Vi no site e quero: ' + botao.dataset.produto + '.';
      });
    });
  });
}

/* Demonstração do atendente: a pessoa toca numa pergunta e o atendente
   responde, como no WhatsApp. As respostas ficam no HTML, em data-resposta.
   Quando a demonstração aparece na tela pela primeira vez, ela mesma faz
   a primeira pergunta, para mostrar como funciona. */
function iniciarDemoAtendente() {
  document.querySelectorAll('[data-demo-atendente]').forEach((demo) => {
    const conversa = demo.querySelector('[data-conversa]');
    const botoes = [...demo.querySelectorAll('[data-resposta]')];
    if (!conversa || !botoes.length) return;
    const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ocupado = false;
    let jaUsou = false;

    function rolarParaOFim() {
      // rola só a caixa da conversa, nunca a página
      conversa.scrollTop = conversa.scrollHeight;
    }

    function mensagem(lado, texto) {
      const li = criar('li', 'zap__msg zap__msg--' + lado + ' zap__msg--entrando', texto);
      const tempo = criar('time', '', formatarHora());
      if (lado === 'voce') {
        tempo.append(' ');
        tempo.append(criar('span', 'vistos', '✓✓'));
      }
      li.append(tempo);
      conversa.append(li);
      rolarParaOFim();
    }

    async function perguntar(botao) {
      if (ocupado) return;
      ocupado = true;
      botoes.forEach((b) => b.setAttribute('aria-disabled', 'true'));
      mensagem('voce', botao.textContent.trim());
      await esperar(reduzirMovimento ? 300 : 500);
      if (!reduzirMovimento) {
        const pontinhos = criar('li', 'zap__msg zap__msg--empresa zap__digitando');
        pontinhos.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < 3; i++) pontinhos.append(criar('i'));
        conversa.append(pontinhos);
        rolarParaOFim();
        await esperar(Math.min(2200, 800 + botao.dataset.resposta.length * 10));
        pontinhos.remove();
      }
      mensagem('empresa', botao.dataset.resposta);
      botoes.forEach((b) => b.removeAttribute('aria-disabled'));
      ocupado = false;
    }

    botoes.forEach((botao) => {
      botao.addEventListener('click', () => {
        jaUsou = true;
        perguntar(botao);
      });
    });

    if (!reduzirMovimento) {
      quandoAparecer(demo, () => {
        setTimeout(() => {
          if (!jaUsou) perguntar(botoes[0]);
        }, 900);
      }, 0.6);
    }
  });
}

/* Demonstração das automações: as notas de exemplo viram linhas na
   planilha, uma por uma, e o registro conta o que a automação fez.
   Roda sozinha uma vez quando aparece na tela; o botão roda de novo.
   Com "reduzir movimento" ligado, a planilha já começa preenchida
   (como no HTML) e o botão preenche tudo de uma vez. */
function iniciarDemoAutomacao() {
  document.querySelectorAll('[data-demo-automacao]').forEach((demo) => {
    const botao = demo.querySelector('[data-rodar]');
    const notas = [...demo.querySelectorAll('.nota')];
    const planilha = demo.querySelector('[data-planilha]');
    const registro = demo.querySelector('[data-registro]');
    if (!botao || !notas.length || !planilha || !registro) return;
    const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ritmo = reduzirMovimento ? 0 : 1;
    let rodando = false;
    let jaUsou = false;

    function planilhaVazia() {
      const tr = criar('tr', 'planilha__vazia');
      const td = criar('td', '', 'Vazia: as notas ainda não foram lidas.');
      td.colSpan = 3;
      tr.append(td);
      planilha.replaceChildren(tr);
    }

    function anotar(texto, feito) {
      registro.append(criar('li', feito ? 'registro--feito' : 'registro--andando', texto));
    }

    // '1.250,00' -> 1250
    function emNumero(valor) {
      return Number(valor.replace(/\./g, '').replace(',', '.'));
    }

    async function rodar() {
      if (rodando) return;
      rodando = true;
      demo.classList.add('demo-auto--rodando');
      botao.setAttribute('aria-disabled', 'true');
      planilhaVazia();
      registro.replaceChildren();
      notas.forEach((nota) => nota.classList.remove('nota--lendo', 'nota--lida'));

      anotar('Lendo a pasta de notas: ' + notas.length + ' arquivos', false);
      await esperar(600 * ritmo);
      let total = 0;
      for (const nota of notas) {
        nota.classList.add('nota--lendo');
        await esperar(750 * ritmo);
        const { fornecedor, vencimento, valor } = nota.dataset;
        const tr = criar('tr', 'linha--nova');
        [fornecedor, vencimento, valor].forEach((texto) => tr.append(criar('td', '', texto)));
        const vazia = planilha.querySelector('.planilha__vazia');
        if (vazia) vazia.remove();
        planilha.querySelectorAll('.linha--nova').forEach((linha) => linha.classList.remove('linha--nova'));
        planilha.append(tr);
        nota.classList.remove('nota--lendo');
        nota.classList.add('nota--lida');
        total += emNumero(valor);
        anotar('Nota de ' + fornecedor + ' copiada para a planilha', true);
        await esperar(350 * ritmo);
      }
      const soma = total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      anotar('Total a pagar conferido: ' + soma, true);
      await esperar(300 * ritmo);
      anotar('Aviso marcado para 2 dias antes de cada vencimento', true);

      botao.textContent = 'Rodar de novo';
      botao.removeAttribute('aria-disabled');
      demo.classList.remove('demo-auto--rodando');
      rodando = false;
    }

    botao.addEventListener('click', () => {
      jaUsou = true;
      rodar();
    });

    if (!reduzirMovimento) {
      planilhaVazia();
      quandoAparecer(demo, () => {
        setTimeout(() => {
          if (!jaUsou) rodar();
        }, 700);
      }, 0.5);
    }
  });
}

/* Automações de exemplo em "Como funciona" (relatório, cobrança, formulário).
   Os passos ficam no HTML: cada parte com data-etapa="frase" aparece na
   ordem em que está escrita, e a frase vai para o registro.
   Para criar outra, basta escrever o desenho com data-etapa: não precisa
   mexer aqui. Roda sozinha uma vez quando aparece; o botão roda de novo.
   Com "reduzir movimento", tudo já aparece pronto e o botão só refaz o registro. */
function iniciarDemoEtapas() {
  document.querySelectorAll('[data-demo-etapas]').forEach((demo) => {
    const botao = demo.querySelector('[data-rodar]');
    const registro = demo.querySelector('[data-registro]');
    const etapas = [...demo.querySelectorAll('[data-etapa]')];
    if (!botao || !registro || !etapas.length) return;
    const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ritmo = reduzirMovimento ? 0 : 1;
    let rodando = false;
    let jaUsou = false;

    async function rodar() {
      if (rodando) return;
      rodando = true;
      botao.setAttribute('aria-disabled', 'true');
      registro.replaceChildren();
      etapas.forEach((etapa) => etapa.classList.remove('etapa--feita'));
      if (!reduzirMovimento) demo.classList.add('demo-etapas--esperando');
      await esperar(400 * ritmo);
      for (const etapa of etapas) {
        await esperar(700 * ritmo);
        etapa.classList.add('etapa--feita');
        registro.append(criar('li', 'registro--feito', etapa.dataset.etapa));
      }
      botao.textContent = 'Rodar de novo';
      botao.removeAttribute('aria-disabled');
      rodando = false;
    }

    botao.addEventListener('click', () => {
      jaUsou = true;
      rodar();
    });

    if (!reduzirMovimento) {
      demo.classList.add('demo-etapas--esperando');
      quandoAparecer(demo, () => {
        setTimeout(() => {
          if (!jaUsou) rodar();
        }, 700);
      }, 0.3);
    }
  });
}

/* "Como funciona" em escada: quando a escada aparece, os degraus acendem
   um depois do outro, do laranja ao verde, e cada um só acende depois do
   anterior. Ao trocar de aba, a escada nova acende do mesmo jeito.
   Sem JavaScript, ou com "reduzir movimento" ligado (prefers-reduced-motion),
   os degraus já aparecem todos acesos. */
function iniciarEscada() {
  const escadas = [...document.querySelectorAll('.escada')];
  if (!escadas.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const relogios = new Map();
  let jaApareceu = false;

  function acender(escada) {
    (relogios.get(escada) || []).forEach(clearTimeout);
    const passos = [...escada.querySelectorAll('.passo')];
    passos.forEach((passo) => passo.classList.remove('passo--feito'));
    relogios.set(escada, passos.map((passo, i) =>
      setTimeout(() => passo.classList.add('passo--feito'), 250 + i * 550)));
  }

  function escadaAberta() {
    return escadas.find((escada) => !escada.closest('[hidden]'));
  }

  escadas.forEach((escada) => escada.classList.add('escada--esperando'));
  const primeira = escadaAberta() || escadas[0];
  quandoAparecer(primeira, () => {
    jaApareceu = true;
    const aberta = escadaAberta();
    if (aberta) acender(aberta);
  }, 0.25);

  // Troca de aba: o painel que aparece perde o atributo hidden
  const observador = new MutationObserver((mudancas) => {
    if (!jaApareceu) return;
    mudancas.forEach((mudanca) => {
      if (mudanca.target.hidden) return;
      const escada = mudanca.target.querySelector('.escada');
      if (escada) acender(escada);
    });
  });
  escadas.forEach((escada) => {
    const painel = escada.closest('[role="tabpanel"]');
    if (painel) observador.observe(painel, { attributes: true, attributeFilter: ['hidden'] });
  });
}

/* Prévia da mensagem do contato: enquanto a pessoa preenche o formulário,
   a mensagem que vai chegar no WhatsApp se monta ao lado. O texto vem de
   partesDaPrevia (whatsapp.js) e entra na página só como texto. */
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

/* Coloca o ano atual no rodapé (© 2027, 2028...). */
function preencherAno() {
  document.querySelectorAll('[data-ano]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}
