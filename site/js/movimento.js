/* =====================================================================
   MOVIMENTO.JS: as animações da página inicial (Task 11).
   Valores de docs/direcao-de-arte.md, seção "## Movimento".

   Regra de ouro: tudo aparece pronto por padrão. Este arquivo só esconde
   alguma coisa DEPOIS de pôr a classe movimento-ligado no <html>, e só
   pelo GSAP, na hora. Se algo der erro, tudo volta a aparecer.

   Não faz nada (a página fica parada e pronta) quando:
   - o GSAP não carregou (arquivo faltando, erro);
   - a pessoa pediu "reduzir movimento" (prefers-reduced-motion: reduce).

   O que se mexe e como desligar cada parte (tire o nome das listas,
   lá embaixo, em iniciarMovimento):
   - ligarRolagemSuave:  rolagem suave do Lenis (só mouse/touchpad).
   - entradaDoTopo:      o selo, o texto e os botões do topo surgem na
                         carga, como as entradas do resto da página.
   - montarTelasDoTopo:  as telas do topo se montam uma vez; depois
                         só o celular flutua e rola sozinho.
   - inclinarComMouse:   as telas inclinam seguindo o mouse.
   - luzDoTopo:          uma luz fraca segue o mouse no fundo do topo.
   - rolarTopo:          a vitrine do topo se afasta ao rolar (computador).
   - animarEntradas:     títulos, cartões e linhas de planta ao rolar.
   - ligarTransicaoDePagina: ajuste da transição entre o índice e os
                         exemplos (a transição em si é CSS, movimento.css).
   - fixarComoFunciona:  a tela de "Como funciona" se monta etapa por
                         etapa (presa no computador; mini-telas no celular).
   - vitrine3D:          as telas de Projetos giram com a rolagem.
   O título do topo (h1) nunca é animado: ele é o maior elemento da
   primeira tela e precisa aparecer na hora.
   ===================================================================== */

/* ---------- Contas (testadas pelo node em testes/movimento.test.js) ---------- */

/* Linha do tempo da montagem das telas do topo, em segundos.
   "largo": computador e tablet; "estreito": celular (até 599 px).
   atrasos: quando cada tela começa. fases: quando cada camada começa e
   quanto dura, dentro de cada tela. */
const TEMPOS = {
  espera: 0.15, // o tempo 0 é 150 ms depois do DOMContentLoaded
  largo: {
    atrasos: { computador: 0, navegador: 0.15, celular: 0.30 },
    fases: {
      rascunho: { inicio: 0, dura: 0.50 },
      blocos: { inicio: 0.35, dura: 0.55, cada: 0.40, intervalo: 0.05 },
      cores: { inicio: 0.80, dura: 0.45 },
      conteudo: { inicio: 1.15, dura: 0.65 },
    },
  },
  estreito: {
    atrasos: { computador: 0, celular: 0.15 },
    fases: {
      rascunho: { inicio: 0, dura: 0.35 },
      blocos: { inicio: 0.25, dura: 0.40, cada: 0.25, intervalo: 0.05 },
      cores: { inicio: 0.55, dura: 0.30 },
      conteudo: { inicio: 0.80, dura: 0.50 },
    },
  },
};

/* Quando a montagem inteira termina (a última tela), em segundos. */
function fimDaMontagem(tempos) {
  const fimDasFases = Math.max(...Object.values(tempos.fases).map((f) => f.inicio + f.dura));
  return Math.max(...Object.values(tempos.atrasos)) + fimDasFases;
}

/* Inclinação das telas para o mouse em (x, y), de -1 a 1 a partir do
   centro. No máximo 4 graus em Y e 3 graus em X. */
function inclinacao(x, y) {
  const limitar = (n) => Math.max(-1, Math.min(1, n));
  return {
    rotationY: limitar(x) * 4 || 0,
    rotationX: limitar(y) * -3 || 0,
  };
}

/* Quanto a rolagem para acima do alvo de uma âncora: a altura do
   cabeçalho (--altura-cabecalho) mais 16 px de folga, como o
   scroll-margin-top do CSS. Sem a variável, usa 72 px. */
function deslocamentoDaAncora(valorCss) {
  const altura = parseFloat(valorCss);
  return -((Number.isNaN(altura) ? 72 : altura) + 16);
}

/* Decide se a montagem do topo roda. Não roda se já rodou nesta aba
   (jaMontou) nem se o navegador já pintou a página há mais de 150 ms
   (fcpMs = momento da primeira pintura com conteúdo, agoraMs = agora,
   os dois em ms desde o início da página). Nesse caso, a pessoa já viu
   as telas prontas: esconder e montar de novo seria um "piscar".
   Sem a medida da pintura (fcpMs nulo), ainda não pintou: monta. */
function deveMontar(fcpMs, agoraMs, jaMontou) {
  if (jaMontou) return false;
  if (typeof fcpMs !== 'number' || Number.isNaN(fcpMs)) return true;
  return agoraMs - fcpMs <= 150;
}

/* "Como funciona" (Task 12): a tela que se monta etapa por etapa.
   estados: o que a tela mostra em cada etapa, na ordem das 6 etapas
   (os nomes são os do data-estado, usados no movimento.css).
   troca: quanto dura cada troca de estado, em segundos (o CSS usa a
   mesma medida em --troca-etapa). scrub: atraso da barra de carregar.
   largo: a partir de que largura a tela fica presa ao lado das etapas.
   linha: a etapa ativa é a última cujo topo passou desta altura da tela
   (0,5 = o meio). */
const COMO_FUNCIONA = {
  estados: ['rascunho', 'cores', 'conteudo', 'pronto', 'no-ar', 'cuidado'],
  // página inicial: 5 etapas (a versão beta já aparece com texto e foto)
  estados5: ['rascunho', 'conteudo', 'pronto', 'no-ar', 'cuidado'],
  troca: 0.4,
  scrub: 0.6,
  largo: '(min-width: 900px)',
  linha: 0.5,
};

/* Os estados da tela para essa quantidade de etapas (null: não anima). */
function estadosDasEtapas(total) {
  return [COMO_FUNCIONA.estados, COMO_FUNCIONA.estados5].find((e) => e.length === total) || null;
}

/* Vitrine 3D de Projetos (Task 12): as telas giram de -12° a 12° em Y e
   de 6° a 0° em X enquanto passam pela tela, presas à rolagem (scrub 1).
   perspectiva: a distância (px) de quem olha; quanto maior, mais calmo. */
const VITRINE = { giroY: [-12, 12], giroX: [6, 0], scrub: 1, perspectiva: 1200 };

/* Qual etapa está ativa: a última cujo topo (px a partir do alto da
   tela) já passou da linha. Antes da primeira passar, é a primeira.
   fimNaTela: o fim da lista já apareceu na tela. Aí a última etapa é a
   ativa, mesmo sem ter chegado à linha (em tela alta, como 1920x1080, a
   seção acaba antes de a última etapa chegar ao meio). Sem etapas, -1. */
function etapaAtiva(topos, linha, fimNaTela = false) {
  if (!topos.length) return -1;
  if (fimNaTela) return topos.length - 1;
  let ativa = 0;
  topos.forEach((topo, i) => { if (topo <= linha) ativa = i; });
  return ativa;
}

/* Largura que uma tela de `largura` px ocupa girada `graus` em Y, com a
   perspectiva dada: o lado que chega mais perto cresce um pouco. Conta
   os dois lados como o lado maior (o pior caso). */
function larguraGirada(largura, graus, perspectiva) {
  const rad = (Math.abs(graus) * Math.PI) / 180;
  const meia = largura / 2;
  return 2 * ((meia * Math.cos(rad) * perspectiva) / (perspectiva - meia * Math.sin(rad)));
}

/* Comprimento de uma linha passando pelos pontos (em pixels da tela). */
function comprimentoNaTela(pontos) {
  let total = 0;
  for (let i = 1; i < pontos.length; i++) {
    total += Math.hypot(pontos[i].x - pontos[i - 1].x, pontos[i].y - pontos[i - 1].y);
  }
  return total;
}

/* ---------- Ajudantes da página ---------- */

/* Propriedades que o movimento mexe. Para limpar, sempre esta lista:
   nunca "all", que apagaria o style inteiro (as caixas das telas guardam
   --x, --y, --l e --a no style). */
const LIMPAR = 'transform,transformOrigin,opacity,clipPath,filter,visibility,strokeDasharray,strokeDashoffset';

const CURVAS = { saida: 'expo.out', suave: 'power3.out', vaieVolta: 'sine.inOut', traco: 'power2.inOut' };

function aparece(el) {
  return el.getClientRects().length > 0;
}

function limpar(alvos) {
  if (!window.gsap || !alvos || ('length' in alvos && !alvos.length)) return;
  gsap.set(alvos, { clearProps: LIMPAR });
  // No SVG, o GSAP deixa um transform-origin no style; tiramos também.
  ('length' in alvos ? [...alvos] : [alvos]).forEach((el) => {
    if (el instanceof SVGElement) el.style.removeProperty('transform-origin');
    if (el.getAttribute && el.getAttribute('style') === '') el.removeAttribute('style');
  });
}

/* Comprimento de um traço SVG em pixels da tela. As linhas usam
   vector-effect: non-scaling-stroke, e aí o tracejado é medido na tela,
   não nas unidades do desenho. */
function comprimentoDoTraco(caminho) {
  const total = caminho.getTotalLength();
  const matriz = caminho.getScreenCTM();
  if (!matriz || !total) return total || 0;
  const pontos = [];
  const passos = 48;
  for (let i = 0; i <= passos; i++) {
    const p = caminho.getPointAtLength((total * i) / passos);
    pontos.push(new DOMPoint(p.x, p.y).matrixTransform(matriz));
  }
  return comprimentoNaTela(pontos);
}

/* Tudo que ainda espera para aparecer ao rolar. Cada item sabe se
   revelar. A rede de segurança (revelarPendentes) mostra o que já devia
   ter aparecido e, por algum motivo, não apareceu. */
const pendentes = new Map();

function revelarPendentes(tudo) {
  pendentes.forEach((revelar, el) => {
    if (tudo || !aparece(el) || el.getBoundingClientRect().top < window.innerHeight * 0.85) {
      pendentes.delete(el);
      try { revelar(); } catch (erro) { limpar(el); }
    }
  });
}

let lenis = null;

/* ---------- Rolagem suave (Lenis) ---------- */
/* Só com mouse ou touchpad (ponteiro fino). No toque, rolagem do próprio
   aparelho. As âncoras param abaixo do cabeçalho e o foco do teclado vai
   para a seção, como num link normal. */
function ligarRolagemSuave() {
  if (typeof Lenis === 'undefined' || !window.matchMedia('(pointer: fine)').matches) return;
  // O menu do celular rola sozinho; o Lenis não mexe nele.
  document.querySelectorAll('.topo__nav').forEach((nav) => nav.setAttribute('data-lenis-prevent', ''));
  lenis = new Lenis({ duration: 1.1, autoRaf: false });
  if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tempo) => { if (lenis) lenis.raf(tempo * 1000); });
  gsap.ticker.lagSmoothing(0);

  document.addEventListener('click', (evento) => {
    const link = evento.target.closest && evento.target.closest('a[href^="#"]');
    if (!link || evento.defaultPrevented || evento.button !== 0 ||
        evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    const hash = link.getAttribute('href');
    if (hash.length < 2) return;
    const alvo = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!alvo || !lenis) return;
    evento.preventDefault();
    // O Lenis já desconta o scroll-margin-top do alvo (as seções têm, com
    // --altura-cabecalho). Para os outros alvos, descontamos aqui.
    const temMargem = parseFloat(getComputedStyle(alvo).scrollMarginTop) > 0;
    const altura = getComputedStyle(document.documentElement).getPropertyValue('--altura-cabecalho');
    lenis.scrollTo(alvo, {
      offset: temMargem ? 0 : deslocamentoDaAncora(altura),
      onComplete: () => { focarAlvo(alvo); revelarPendentes(false); },
    });
    if (window.location.hash !== hash) history.pushState(null, '', hash);
  });
}

/* Leva o foco do teclado para o alvo da âncora, sem rolar de novo. */
function focarAlvo(alvo) {
  if (!alvo.matches('a[href], button, input, select, textarea, [tabindex]')) {
    alvo.setAttribute('tabindex', '-1');
    alvo.setAttribute('data-alvo-ancora', '');
  }
  alvo.focus({ preventScroll: true });
}

/* ---------- Montagem das telas do topo ---------- */
/* Uma vez por visita, ao abrir: rascunho tracejado, blocos, cores e o
   site pronto. No fim, limpa tudo o que o GSAP pôs: o resultado é igual
   ao HTML parado. Depois, só o celular flutua e rola sozinho.
   Quem volta de um exemplo na mesma visita (mesma aba) já vê as telas
   prontas: a transição de página traz o exemplo de volta para a tela.
   Se a página já foi pintada pronta (internet lenta: o script chegou
   depois), também não monta: nada pisca (veja deveMontar). */
/* O selo, o texto de apoio e os botões do topo surgem na carga, do mesmo
   jeito que os cartões ao rolar (subir com desfoque). O h1 fica de fora:
   ele aparece na hora (é o maior elemento da primeira tela).
   Usa a mesma trava da montagem das telas: se a página já pintou há mais
   de 150 ms ou se já rodou nesta aba, não esconde nada (sem "piscar").
   Roda ANTES de montarTelasDoTopo, que é quem marca a aba como vista. */
function entradaDoTopo() {
  const texto = document.querySelector('.inicio__texto');
  if (!texto) return;
  const alvos = [...texto.querySelectorAll('.selo, .inicio__apoio, .inicio__acoes')].filter(aparece);
  if (!alvos.length) return;

  let jaMontou = false;
  try {
    jaMontou = window.sessionStorage.getItem('upgradeLab:telasMontadas') === '1';
  } catch (erro) { /* sem sessionStorage: anima sempre */ }
  let fcp = null;
  try {
    const pintura = performance.getEntriesByName('first-contentful-paint', 'paint')[0];
    if (pintura) fcp = pintura.startTime;
  } catch (erro) { /* sem a medida: conta como "ainda não pintou" */ }
  if (!deveMontar(fcp, performance.now(), jaMontou)) return;

  gsap.set(alvos, { opacity: 0, y: 24, filter: 'blur(6px)' });
  gsap.to(alvos, {
    opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: CURVAS.saida,
    stagger: 0.12, delay: TEMPOS.espera, onComplete: () => limpar(alvos),
  });
}

function montarTelasDoTopo() {
  const caixa = document.querySelector('.telas');
  if (!caixa) return;
  const telas = [...caixa.querySelectorAll('.tela')].filter(aparece);
  if (!telas.length) return;

  const CHAVE = 'upgradeLab:telasMontadas';
  let jaMontou = false;
  try {
    jaMontou = window.sessionStorage.getItem(CHAVE) === '1';
    window.sessionStorage.setItem(CHAVE, '1');
  } catch (erro) { /* sem sessionStorage: monta sempre */ }
  let fcp = null;
  try {
    const pintura = performance.getEntriesByName('first-contentful-paint', 'paint')[0];
    if (pintura) fcp = pintura.startTime;
  } catch (erro) { /* sem a medida: conta como "ainda não pintou" */ }

  lacosDoTopo = criarLacos(caixa);
  if (!deveMontar(fcp, performance.now(), jaMontou)) {
    telas.forEach((tela) => lacosDoTopo.flutuar(tela));
    lacosDoTopo.rolarCelular();
    return;
  }

  const estreito = window.matchMedia('(max-width: 599px)').matches;
  const T = estreito ? TEMPOS.estreito : TEMPOS.largo;
  const F = T.fases;
  const mexidos = [];
  const linhaDoTempo = gsap.timeline({ delay: TEMPOS.espera, onComplete: terminar });
  let terminou = false;

  function terminar() {
    if (terminou) return;
    terminou = true;
    limpar(mexidos);
    if (lacosDoTopo) lacosDoTopo.rolarCelular();
  }

  try {
    telas.forEach((tela) => {
      const tipo = (tela.className.match(/tela--(\w+)/) || [])[1];
      const atraso = T.atrasos[tipo] || 0;
      const camada = (nome) => tela.querySelector(`[data-camada="${nome}"]`);
      const rascunho = camada('rascunho');
      const blocos = camada('blocos');
      const cores = camada('cores');
      const conteudo = camada('conteudo');
      if (!rascunho || !blocos || !cores || !conteudo) return;

      const tracos = rascunho.querySelectorAll('.ms__caixa');
      const cheios = [...blocos.querySelectorAll('.ms__caixa')].slice(0, 4);
      const fotos = conteudo.querySelectorAll('img');
      const textos = textosDe(conteudo);
      mexidos.push(rascunho, cores, conteudo, ...tracos, ...cheios, ...fotos, ...textos);

      // Estado inicial (na hora): nada disso existe no CSS.
      gsap.set(tracos, { clipPath: 'inset(0% 100% 100% 0%)' });
      gsap.set(cheios, { scaleY: 0, transformOrigin: '50% 100%' });
      gsap.set([cores, conteudo], { opacity: 0 });
      gsap.set(fotos, { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(textos, { y: 8, opacity: 0 });

      // 1. rascunho: o tracejado se desenha.
      const r = F.rascunho;
      linhaDoTempo.to(tracos, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: CURVAS.traco,
        duration: r.dura * 0.7, stagger: { amount: r.dura * 0.3 },
      }, atraso + r.inicio);
      // 2. blocos: cada um cresce de baixo para cima.
      const b = F.blocos;
      linhaDoTempo.to(cheios, {
        scaleY: 1, ease: CURVAS.saida, duration: b.cada, stagger: b.intervalo,
      }, atraso + b.inicio);
      // 3. cores aparecem; o rascunho some junto.
      const c = F.cores;
      linhaDoTempo.to(cores, { opacity: 1, ease: CURVAS.suave, duration: c.dura }, atraso + c.inicio);
      linhaDoTempo.to(rascunho, { opacity: 0, ease: CURVAS.suave, duration: c.dura }, atraso + c.inicio);
      // 4. conteúdo: fotos sobem por máscara; textos sobem 8 px.
      const k = F.conteudo;
      const inicio = atraso + k.inicio;
      linhaDoTempo.to(conteudo, { opacity: 1, ease: CURVAS.suave, duration: Math.min(0.2, k.dura) }, inicio);
      linhaDoTempo.to(fotos, { clipPath: 'inset(0% 0% 0% 0%)', ease: CURVAS.saida, duration: k.dura }, inicio);
      linhaDoTempo.to(textos, {
        y: 0, opacity: 1, ease: CURVAS.saida,
        duration: k.dura * 0.6, stagger: { amount: k.dura * 0.4 },
      }, inicio);
      // Quando a tela termina, tenta ligar a flutuação (só o celular liga).
      linhaDoTempo.call(() => { if (lacosDoTopo) lacosDoTopo.flutuar(tela); }, null, inicio + k.dura);
    });

    // Linhas de planta do topo: de 0,2 s a 1,4 s; o quadradinho no fim.
    const linhas = [...caixa.querySelectorAll('.telas__linhas [data-linha]')].filter(aparece);
    const quadrados = [...caixa.querySelectorAll('.telas__linhas rect')].filter(aparece);
    linhas.forEach((linha) => {
      const tamanho = comprimentoDoTraco(linha) + 2;
      gsap.set(linha, { strokeDasharray: `${tamanho} ${tamanho}`, strokeDashoffset: tamanho });
      linhaDoTempo.to(linha, { strokeDashoffset: 0, ease: CURVAS.traco, duration: 1.2 }, 0.2);
    });
    gsap.set(quadrados, { opacity: 0 });
    linhaDoTempo.to(quadrados, { opacity: 1, ease: CURVAS.suave, duration: 0.2 }, 1.4);
    mexidos.push(...linhas, ...quadrados);

    // Rede de segurança: se o relógio do GSAP não andar (aba escondida
    // desde o começo, erro), a montagem pula para o fim.
    window.setTimeout(() => {
      if (!terminou && !document.hidden) linhaDoTempo.progress(1);
    }, (TEMPOS.espera + fimDaMontagem(T) + 2.5) * 1000);
  } catch (erro) {
    // Vai para o fim sem disparar nada (nem flutuação, nem rolagem do
    // celular) e devolve o HTML parado. O DESFAZER desliga os laços.
    terminou = true;
    linhaDoTempo.progress(1, true).kill();
    limpar(mexidos);
    throw erro;
  }
}

/* Os pedaços de texto de um mini-site (sem repetir o que está dentro de
   outro pedaço já escolhido). */
function textosDe(conteudo) {
  const escolhidos = [];
  conteudo.querySelectorAll('strong, span, em, b, small, figcaption, li, i').forEach((el) => {
    if (el.querySelector('img') || escolhidos.some((pai) => pai.contains(el))) return;
    escolhidos.push(el);
  });
  return escolhidos;
}

/* Os laços do topo: flutuação leve de cada tela e o celular rolando o
   próprio site. Tudo pausa quando o topo sai da tela ou a aba fica
   escondida. desligar() para tudo e tira os ouvintes (usado se der erro). */
let lacosDoTopo = null;

function criarLacos(caixa) {
  const ciclos = { celular: 5.5 };
  const lacos = [];
  const celular = caixa.querySelector('.tela--celular');
  const janela = celular && celular.querySelector('.tela__tela');
  const site = janela && janela.querySelector('.ms');
  let rolagem = null;
  let mouseNoCelular = false;
  let naTela = true;
  let espera = null;
  let observador = null;

  function atualizar() {
    const ligado = naTela && !document.hidden;
    lacos.forEach((laco) => (ligado ? laco.resume() : laco.pause()));
    if (rolagem) (ligado && !mouseNoCelular ? rolagem.resume() : rolagem.pause());
  }
  function criarRolagem() {
    if (rolagem) { rolagem.kill(); gsap.set(site, { clearProps: 'transform' }); }
    rolagem = null;
    const distancia = site.offsetHeight - janela.clientHeight;
    if (distancia <= 0 || !aparece(celular)) return;
    // Começa logo depois que a tela se monta (0,3 s): com 2 s de espera
    // parecia parado (pedido do Marlon). 10 s para descer, pausa 2 s, volta.
    rolagem = gsap.to(site, {
      y: -distancia, ease: CURVAS.vaieVolta, duration: 10,
      yoyo: true, repeat: -1, repeatDelay: 2, delay: 0.3,
    });
    atualizar();
  }
  const entrar = () => { mouseNoCelular = true; atualizar(); };
  const sair = () => { mouseNoCelular = false; atualizar(); };
  const redimensionar = () => { clearTimeout(espera); espera = setTimeout(criarRolagem, 300); };

  if ('IntersectionObserver' in window) {
    observador = new IntersectionObserver((entradas) => {
      naTela = entradas[0].isIntersecting;
      atualizar();
    });
    observador.observe(caixa);
  }
  document.addEventListener('visibilitychange', atualizar);

  return {
    flutuar(tela) {
      const corpo = tela.querySelector('.tela__corpo');
      const tipo = (tela.className.match(/tela--(\w+)/) || [])[1];
      // Só o celular flutua: no computador e no navegador o sobe-e-desce
      // parecia uma rolagem que começa e volta (pedido do Marlon).
      // data-parado: a tela fica parada (o celular da conversa, para o texto ficar nítido).
      if (tipo !== 'celular' || !corpo || tela.hasAttribute('data-parado') || gsap.isTweening(corpo)) return;
      lacos.push(gsap.to(corpo, {
        y: -6, ease: CURVAS.vaieVolta, duration: (ciclos[tipo] || 6) / 2,
        yoyo: true, repeat: -1,
      }));
      atualizar();
    },
    rolarCelular() {
      if (!site || rolagem) return;
      criarRolagem();
      celular.addEventListener('mouseenter', entrar);
      celular.addEventListener('mouseleave', sair);
      window.addEventListener('resize', redimensionar);
    },
    desligar() {
      clearTimeout(espera);
      if (observador) observador.disconnect();
      document.removeEventListener('visibilitychange', atualizar);
      window.removeEventListener('resize', redimensionar);
      if (celular) {
        celular.removeEventListener('mouseenter', entrar);
        celular.removeEventListener('mouseleave', sair);
      }
      lacos.forEach((laco) => laco.kill());
      if (rolagem) rolagem.kill();
      lacos.length = 0;
      rolagem = null;
    },
  };
}

/* ---------- Inclinar com o mouse ---------- */
/* Só com ponteiro fino e 1024 px ou mais. As telas giram no máximo 4° em
   Y e 3° em X, seguindo o mouse, e voltam ao normal quando ele sai. */
function inclinarComMouse() {
  const caixa = document.querySelector('.telas');
  // data-sem-inclinar: as telas ficam retas (o texto do celular borrava inclinado).
  if (!caixa || caixa.hasAttribute('data-sem-inclinar') || !window.matchMedia('(pointer: fine)').matches) return;
  const largo = window.matchMedia('(min-width: 1024px)');
  let girarY = null;
  let girarX = null;
  let medida = null; // a caixa parada, medida quando o mouse entra

  caixa.addEventListener('pointerenter', () => { medida = null; });
  window.addEventListener('scroll', () => { medida = null; }, { passive: true });
  caixa.addEventListener('pointermove', (evento) => {
    if (!largo.matches || evento.pointerType !== 'mouse') return;
    if (!girarY) {
      // Só mexe na caixa quando o mouse chega nela.
      gsap.set(caixa, { transformPerspective: 1600 });
      girarY = gsap.quickTo(caixa, 'rotationY', { duration: 0.8, ease: CURVAS.suave });
      girarX = gsap.quickTo(caixa, 'rotationX', { duration: 0.8, ease: CURVAS.suave });
    }
    if (!medida) medida = caixa.getBoundingClientRect();
    const r = medida;
    const giro = inclinacao(
      (evento.clientX - (r.left + r.width / 2)) / (r.width / 2),
      (evento.clientY - (r.top + r.height / 2)) / (r.height / 2));
    girarY(giro.rotationY);
    girarX(giro.rotationX);
  });
  caixa.addEventListener('pointerleave', () => { if (girarY) { girarY(0); girarX(0); } });
}

/* ---------- Entradas ao rolar ---------- */
/* Títulos h2 (data-entrada="mascara"): revelam de baixo para cima.
   Cartões e listas (data-entrada="subir"): sobem 24 px com leve desfoque.
   Linhas de planta (data-linha): se desenham.
   Só esconde o que ainda está abaixo da tela. O que já está na tela ou
   acima dela (quem chegou por um link #contato, por exemplo) fica pronto. */
const gatilhosDasEntradas = [];

function animarEntradas() {
  if (!window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const abaixoDaTela = (el) => aparece(el) && el.getBoundingClientRect().top > window.innerHeight;

  // Títulos: máscara de baixo para cima, 0,9 s, aos 85% da tela.
  document.querySelectorAll('[data-entrada="mascara"]').forEach((titulo) => {
    if (!abaixoDaTela(titulo)) return;
    const tween = gsap.fromTo(titulo,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: CURVAS.saida, immediateRender: true,
        paused: true, onComplete: () => limpar(titulo) });
    const revelar = () => { pendentes.delete(titulo); tween.play(); };
    pendentes.set(titulo, revelar);
    gatilhosDasEntradas.push(
      ScrollTrigger.create({ trigger: titulo, start: 'top 85%', once: true, onEnter: revelar }));
  });

  // Cartões e listas: sobem juntos, com 0,08 s entre um e outro.
  const subir = [...document.querySelectorAll('[data-entrada="subir"]')].filter(abaixoDaTela);
  function revelarLote(lote) {
    lote.forEach((el) => pendentes.delete(el));
    gsap.to(lote, {
      opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: CURVAS.saida,
      stagger: 0.08, overwrite: true, onComplete: () => limpar(lote),
    });
  }
  if (subir.length) {
    gsap.set(subir, { opacity: 0, y: 24, filter: 'blur(6px)' });
    subir.forEach((el) => pendentes.set(el, () => revelarLote([el])));
    gatilhosDasEntradas.push(
      ...ScrollTrigger.batch(subir, { start: 'top 85%', once: true, onEnter: revelarLote }));
  }

  // Linhas de planta das seções: 1,2 s quando a seção chega a 80% da tela.
  document.querySelectorAll('.linha-planta').forEach((desenho) => {
    const linhas = [...desenho.querySelectorAll('[data-linha]')];
    if (!linhas.length || !abaixoDaTela(desenho)) return;
    const quadrados = desenho.querySelectorAll('rect');
    const linhaDoTempo = gsap.timeline({ paused: true, onComplete: () => limpar([...linhas, ...quadrados]) });
    linhas.forEach((linha) => {
      const tamanho = comprimentoDoTraco(linha) + 2;
      linhaDoTempo.fromTo(linha,
        { strokeDasharray: `${tamanho} ${tamanho}`, strokeDashoffset: tamanho },
        { strokeDashoffset: 0, duration: 1.2, ease: CURVAS.traco, immediateRender: true }, 0);
    });
    linhaDoTempo.fromTo(quadrados, { opacity: 0 },
      { opacity: 1, duration: 0.2, ease: CURVAS.suave, immediateRender: true }, 1.2);
    const revelar = () => { pendentes.delete(desenho); linhaDoTempo.play(); };
    pendentes.set(desenho, revelar);
    gatilhosDasEntradas.push(ScrollTrigger.create({
      trigger: desenho.closest('section') || desenho, start: 'top 80%', once: true, onEnter: revelar,
    }));
  });

  // Rede de segurança: o que já passou do ponto e não apareceu, aparece.
  let espera;
  const conferir = () => { clearTimeout(espera); espera = setTimeout(() => revelarPendentes(false), 250); };
  window.addEventListener('scroll', conferir, { passive: true });
  window.addEventListener('resize', conferir);
  window.addEventListener('hashchange', conferir);
  const depoisDeCarregar = () => window.setTimeout(() => {
    try { ScrollTrigger.refresh(); } catch (erro) { revelarPendentes(true); return; }
    revelarPendentes(false);
  }, 1500);
  if (document.readyState === 'complete') depoisDeCarregar();
  else window.addEventListener('load', depoisDeCarregar);
}

/* ---------- Como funciona: a tela que se monta ---------- */
/* Computador (900 px ou mais): a tela-montagem fica presa ao lado das
   etapas (position: sticky, no estilo.css: nada de "pin" do GSAP, então
   as âncoras e o Tab seguem normais). Cada etapa que passa do meio da
   tela troca o estado da tela em 0,4 s: rascunho → cores → conteúdo →
   pronto → selo "No ar" → indicador "Cuidado todo mês". Uma barra de
   carregar, na barra do navegador desenhado, enche junto (scrub 0,6).
   Celular e tablet (até 899 px): nada fica preso. Cada etapa ganha a
   própria mini-tela (uma cópia pequena da tela, no estado daquela
   etapa), que entra quando a etapa chega a 85% da tela.
   Nos dois: a etapa ativa ganha aria-current="step".
   O HTML parado mostra o estado "pronto" (sem data-estado). Os estados
   ficam no movimento.css, todos debaixo de html.movimento-ligado.
   O gsap.matchMedia troca de um jeito para o outro ao mudar a largura
   e desfaz tudo sozinho. */
let comoFunciona = null; // o gsap.matchMedia desta parte
let conferirComoFunciona = null; // ouvinte da rede de segurança
let versaoDaMontagem = 0; // muda a cada montagem e desmontagem: o que
                          // sobrou da montagem antiga (timer, gatilho) para

function fixarComoFunciona() {
  if (!window.ScrollTrigger || typeof gsap.matchMedia !== 'function') return;
  const secao = document.querySelector('#como-funciona');
  const lista = secao && secao.querySelector('ol.etapas');
  const tela = secao && secao.querySelector('.tela-montagem');
  if (!lista || !tela || !aparece(lista)) return;
  const etapas = [...lista.querySelectorAll('li[data-etapa]')];
  const C = COMO_FUNCIONA;
  if (!estadosDasEtapas(etapas.length)) return;
  gsap.registerPlugin(ScrollTrigger);

  comoFunciona = gsap.matchMedia();
  comoFunciona.add({ largo: C.largo, estreito: '(max-width: 899.98px)' }, (contexto) => {
    try {
      montarComoFunciona(contexto.conditions.largo, lista, etapas, tela);
    } catch (erro) {
      console.error('Erro no movimento (fixarComoFunciona):', erro);
      desmontarComoFunciona();
    }
    return desmontarComoFunciona;
  });

  // As posições mudam quando a fonte chega: o ScrollTrigger mede de novo.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { if (comoFunciona) ScrollTrigger.refresh(); });
  }
}

function montarComoFunciona(largo, lista, etapas, tela) {
  const C = COMO_FUNCIONA;
  const estados = estadosDasEtapas(etapas.length);
  const versao = ++versaoDaMontagem;
  let ativa = -1;
  lista.setAttribute('data-montagem', largo ? 'largo' : 'estreito');

  function marcar(indice) {
    if (indice === ativa || indice < 0) return;
    ativa = indice;
    etapas.forEach((li, i) => {
      if (i === indice) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      li.toggleAttribute('data-feita', i <= indice);
    });
    if (largo) tela.setAttribute('data-estado', estados[indice]);
  }
  const atualizar = () => {
    if (versao !== versaoDaMontagem) return;
    const linha = window.innerHeight * C.linha;
    // Só no computador: no celular as etapas são curtas e o fim da lista
    // aparece cedo demais.
    const fimNaTela = largo && lista.getBoundingClientRect().bottom <= window.innerHeight;
    marcar(etapaAtiva(etapas.map((li) => li.getBoundingClientRect().top), linha, fimNaTela));
  };

  if (largo) {
    // O rascunho tracejado só existe com o movimento (no HTML, hidden).
    const rascunho = tela.querySelector('.tm-rascunho');
    if (rascunho) rascunho.hidden = false;
    // Barra de carregar na barra do navegador desenhado.
    const barra = tela.querySelector('.tela-montagem__barra');
    if (barra) {
      const progresso = document.createElement('i');
      progresso.className = 'tm-progresso';
      barra.appendChild(progresso);
      gsap.fromTo(progresso, { scaleX: 0 }, {
        scaleX: 1, ease: 'none', immediateRender: true,
        scrollTrigger: {
          trigger: etapas[0], start: 'top 85%',
          endTrigger: etapas[etapas.length - 1], end: `top ${C.linha * 100}%`,
          scrub: C.scrub,
        },
      });
    }
  } else if (!lista.hasAttribute('data-sem-mini')) {
    montarMiniTelas(etapas, tela);
  }

  // Um gatilho para a lista toda: a cada passo da rolagem, confere qual
  // etapa passou do meio da tela (as contas ficam em etapaAtiva).
  ScrollTrigger.create({
    trigger: lista, start: 'top bottom', end: 'bottom top',
    onUpdate: atualizar, onToggle: atualizar, onRefresh: atualizar,
  });
  atualizar();

  // Rede de segurança: depois que a rolagem para, confere de novo (se
  // algum gatilho não rodou, a tela não fica parada num estado errado).
  let espera;
  conferirComoFunciona = () => { clearTimeout(espera); espera = setTimeout(atualizar, 250); };
  window.addEventListener('scroll', conferirComoFunciona, { passive: true });
  window.addEventListener('resize', conferirComoFunciona);
}

/* Mini-telas do celular: uma cópia da tela em cada etapa, pequena e
   escondida dos leitores de tela (a lista já diz tudo em texto). */
function montarMiniTelas(etapas, tela) {
  const estados = estadosDasEtapas(etapas.length);
  const abaixoDaTela = (el) => el.getBoundingClientRect().top > window.innerHeight;
  etapas.forEach((li, i) => {
    const mini = document.createElement('div');
    mini.className = 'etapa-mini';
    mini.setAttribute('aria-hidden', 'true');
    const copia = tela.cloneNode(true);
    copia.removeAttribute('role');
    copia.removeAttribute('aria-label');
    copia.classList.add('etapa-mini__tela');
    copia.querySelectorAll('[hidden]').forEach((el) => { el.hidden = false; });
    mini.appendChild(copia);
    li.appendChild(mini);

    const estado = estados[i];
    if (!abaixoDaTela(li)) {
      copia.setAttribute('data-estado', estado);
      return;
    }
    // Entra: a mini-tela sobe e, logo depois, troca do estado da etapa
    // anterior para o desta (a troca em si é a transição do CSS).
    copia.setAttribute('data-estado', i ? estados[i - 1] : 'vazio');
    gsap.set(mini, { opacity: 0, y: 12 });
    const revelar = () => {
      pendentes.delete(mini);
      gsap.to(mini, {
        opacity: 1, y: 0, duration: 0.6, ease: CURVAS.saida, overwrite: true,
        onComplete: () => limpar(mini),
      });
      gsap.delayedCall(0.2, () => copia.setAttribute('data-estado', estado));
    };
    pendentes.set(mini, revelar);
    ScrollTrigger.create({ trigger: li, start: 'top 85%', once: true, onEnter: revelar });
  });
  // A altura da mini-tela acompanha a da cópia (que muda com a largura).
  const primeira = etapas[0].querySelector('.etapa-mini');
  const copia = primeira && primeira.firstElementChild;
  if (copia && copia.offsetWidth) {
    const escala = primeira.offsetWidth / copia.offsetWidth;
    etapas[0].parentElement.style.setProperty('--mini-escala', escala.toFixed(4));
    etapas[0].parentElement.style.setProperty('--mini-altura', `${Math.ceil(copia.offsetHeight * escala)}px`);
  }
}

/* Volta o Como funciona ao HTML parado. Serve para o matchMedia (ao
   mudar a largura), para erro e para o DESFAZER. Pode rodar várias vezes. */
function desmontarComoFunciona() {
  versaoDaMontagem += 1;
  if (conferirComoFunciona) {
    window.removeEventListener('scroll', conferirComoFunciona);
    window.removeEventListener('resize', conferirComoFunciona);
    conferirComoFunciona = null;
  }
  const secao = document.querySelector('#como-funciona');
  if (!secao) return;
  secao.querySelectorAll('.etapa-mini').forEach((mini) => {
    pendentes.delete(mini);
    gsap.killTweensOf(mini);
    mini.remove();
  });
  secao.querySelectorAll('.tm-progresso').forEach((barra) => { gsap.killTweensOf(barra); barra.remove(); });
  secao.querySelectorAll('ol.etapas').forEach((lista) => {
    lista.removeAttribute('data-montagem');
    lista.style.removeProperty('--mini-escala');
    lista.style.removeProperty('--mini-altura');
    if (lista.getAttribute('style') === '') lista.removeAttribute('style');
  });
  secao.querySelectorAll('li[data-etapa]').forEach((li) => {
    li.removeAttribute('aria-current');
    li.removeAttribute('data-feita');
  });
  secao.querySelectorAll('.tela-montagem').forEach((tela) => {
    tela.removeAttribute('data-estado');
    const rascunho = tela.querySelector('.tm-rascunho');
    if (rascunho) rascunho.hidden = true;
  });
}

/* ---------- Vitrine 3D de Projetos ---------- */
/* As telas dos projetos giram devagar enquanto passam pela tela: de -12°
   a 12° em Y e de 6° a 0° em X (no meio da tela, quase de frente). Só
   giram: nada some, o texto e os links ficam parados ao lado. A conta
   de larguraGirada mostra que a tela girada cresce poucos pixels, menos
   que a margem; e a seção ainda corta o que passar (overflow-x: clip,
   no movimento.css), para nunca haver rolagem para o lado. */
const giroDaVitrine = [];

function vitrine3D() {
  if (!window.ScrollTrigger) return;
  const telas = [...document.querySelectorAll('.vitrine .projeto__tela')].filter(aparece);
  if (!telas.length) return;
  gsap.registerPlugin(ScrollTrigger);
  const V = VITRINE;
  telas.forEach((tela) => {
    giroDaVitrine.push(gsap.fromTo(tela,
      { rotationY: V.giroY[0], rotationX: V.giroX[0], transformPerspective: V.perspectiva },
      {
        rotationY: V.giroY[1], rotationX: V.giroX[1], ease: 'none', immediateRender: true,
        scrollTrigger: { trigger: tela, start: 'top bottom', end: 'bottom top', scrub: V.scrub },
      }));
  });
}

/* ---------- Topo: luz que segue o mouse ---------- */
/* Só com ponteiro fino. Uma luz azul bem fraca acompanha o mouse no
   fundo do topo (as variáveis --luz-x e --luz-y, usadas no premium.css).
   Uma atualização por quadro, no máximo. */
let luzDoTopoLigada = null;

function luzDoTopo() {
  const secao = document.querySelector('#inicio');
  if (!secao || !window.matchMedia('(pointer: fine)').matches) return;
  let quadro = 0;
  let x = 0;
  let y = 0;
  const mover = (evento) => {
    const r = secao.getBoundingClientRect();
    x = evento.clientX - r.left;
    y = evento.clientY - r.top;
    if (quadro) return;
    quadro = window.requestAnimationFrame(() => {
      quadro = 0;
      secao.style.setProperty('--luz-x', x + 'px');
      secao.style.setProperty('--luz-y', y + 'px');
    });
  };
  secao.addEventListener('pointermove', mover, { passive: true });
  luzDoTopoLigada = { secao, mover };
}

/* ---------- Topo: as telas se afastam ao rolar ---------- */
/* Computador (1024 px ou mais): enquanto o topo sai da tela, a vitrine
   sobe um pouco e diminui (de 100% para 94%), e o brilho azul desce e
   enfraquece. Presos à rolagem (scrub). O texto não se mexe. */
let topoAoRolar = null;

function rolarTopo() {
  if (!window.ScrollTrigger || typeof gsap.matchMedia !== 'function') return;
  const secao = document.querySelector('#inicio');
  const vitrine = secao && secao.querySelector('.inicio__vitrine');
  if (!vitrine || !aparece(vitrine)) return;
  gsap.registerPlugin(ScrollTrigger);
  const brilho = secao.querySelector('.inicio__brilho');
  topoAoRolar = gsap.matchMedia();
  topoAoRolar.add('(min-width: 1024px)', () => {
    const linha = gsap.timeline({
      scrollTrigger: { trigger: secao, start: 'top top', end: 'bottom top', scrub: 0.6 },
    });
    linha.to(vitrine, { yPercent: -8, scale: 0.94, ease: 'none' }, 0);
    if (brilho) linha.to(brilho, { yPercent: 22, opacity: 0.45, ease: 'none' }, 0);
    return () => limpar(brilho ? [vitrine, brilho] : [vitrine]);
  });
}

/* ---------- Transição de página ---------- */
/* A transição em si é CSS (movimento.css, @view-transition): a tela do
   topo vira o topo do exemplo. Se a tela não estiver na vista quando a
   pessoa sai (ela clicou num link mais embaixo), a tela não participa,
   para nada voar de fora da tela. */
function ligarTransicaoDePagina() {
  window.addEventListener('pageswap', (evento) => {
    if (!evento.viewTransition) return;
    document.querySelectorAll('.telas .tela').forEach((tela) => {
      const r = tela.getBoundingClientRect();
      const naVista = r.bottom > 0 && r.top < window.innerHeight && aparece(tela);
      tela.style.viewTransitionName = naVista ? '' : 'none';
    });
  });
}

/* ---------- Começo ---------- */

/* Se uma parte der erro, desfaz só o que ela mexeu: tudo volta a
   aparecer, parado, como no HTML. */
const DESFAZER = {
  ligarRolagemSuave() {
    if (lenis) { lenis.destroy(); lenis = null; }
  },
  entradaDoTopo() {
    const alvos = document.querySelectorAll('.inicio__texto > *');
    gsap.killTweensOf(alvos);
    limpar(alvos);
  },
  montarTelasDoTopo() {
    if (lacosDoTopo) { lacosDoTopo.desligar(); lacosDoTopo = null; }
    const alvos = document.querySelectorAll('.telas *');
    gsap.killTweensOf(alvos);
    limpar(alvos);
  },
  inclinarComMouse() {
    const caixa = document.querySelector('.telas');
    if (caixa) { gsap.killTweensOf(caixa); limpar(caixa); }
  },
  animarEntradas() {
    // Só os gatilhos desta parte: os do Como funciona e da vitrine seguem.
    gatilhosDasEntradas.splice(0).forEach((gatilho) => gatilho.kill());
    pendentes.forEach((revelar, el) => {
      if (el.matches('[data-entrada], .linha-planta')) pendentes.delete(el);
    });
    const alvos = document.querySelectorAll('[data-entrada], .linha-planta [data-linha], .linha-planta rect');
    gsap.killTweensOf(alvos);
    limpar(alvos);
  },
  ligarTransicaoDePagina() {},
  luzDoTopo() {
    if (!luzDoTopoLigada) return;
    luzDoTopoLigada.secao.removeEventListener('pointermove', luzDoTopoLigada.mover);
    luzDoTopoLigada.secao.style.removeProperty('--luz-x');
    luzDoTopoLigada.secao.style.removeProperty('--luz-y');
    luzDoTopoLigada = null;
  },
  rolarTopo() {
    if (topoAoRolar) { topoAoRolar.revert(); topoAoRolar = null; }
    limpar(document.querySelectorAll('.inicio__vitrine, .inicio__brilho'));
  },
  fixarComoFunciona() {
    if (comoFunciona) { comoFunciona.revert(); comoFunciona = null; }
    desmontarComoFunciona();
  },
  vitrine3D() {
    giroDaVitrine.splice(0).forEach((giro) => {
      if (giro.scrollTrigger) giro.scrollTrigger.kill();
      giro.kill();
    });
    limpar(document.querySelectorAll('.vitrine .projeto__tela'));
  },
};

/* Erro geral: desliga tudo e tira a classe movimento-ligado. */
function desligarTudo() {
  document.documentElement.classList.remove('movimento-ligado');
  Object.values(DESFAZER).forEach((desfazer) => {
    try { desfazer(); } catch (erro) { console.error('Erro ao desligar o movimento:', erro); }
  });
}

function iniciarMovimento() {
  if (typeof window.gsap === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const html = document.documentElement;
  html.classList.add('movimento-ligado');

  // Cada parte roda protegida: se uma der erro, ela se desfaz e as
  // outras continuam.
  const rodar = (parte) => {
    try {
      parte();
    } catch (erro) {
      console.error('Erro no movimento (' + parte.name + '):', erro);
      try { DESFAZER[parte.name](); } catch (outro) { desligarTudo(); }
    }
  };
  try {
    [ligarRolagemSuave, entradaDoTopo, montarTelasDoTopo, inclinarComMouse, luzDoTopo, ligarTransicaoDePagina].forEach(rodar);
    // As entradas esperam o navegador ter um respiro, para não atrasar a
    // primeira pintura. Só escondem o que ainda está abaixo da tela.
    const quandoDer = window.requestIdleCallback
      ? (fn) => window.requestIdleCallback(fn, { timeout: 800 })
      : (fn) => window.setTimeout(fn, 100);
    // O Como funciona e a vitrine vêm antes das entradas: as mini-telas
    // mudam a altura das etapas, e as entradas medem depois disso.
    quandoDer(() => {
      if (!html.classList.contains('movimento-ligado')) return;
      [fixarComoFunciona, vitrine3D, rolarTopo, animarEntradas].forEach(rodar);
    });
  } catch (erro) {
    console.error('Erro no movimento:', erro);
    desligarTudo();
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', iniciarMovimento);
}

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') {
  module.exports = { TEMPOS, fimDaMontagem, inclinacao, deslocamentoDaAncora, comprimentoNaTela,
                     deveMontar, COMO_FUNCIONA, estadosDasEtapas, VITRINE, etapaAtiva, larguraGirada };
}
