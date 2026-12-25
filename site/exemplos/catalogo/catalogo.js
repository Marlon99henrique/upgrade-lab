/* =====================================================================
   ONDALTA (site de exemplo de catálogo): filtro e detalhe do produto
   ---------------------------------------------------------------------
   Sem JavaScript o catálogo já funciona: todos os produtos aparecem e o
   link de cada um leva à ficha dele na seção #detalhes (#produto-<id>).
   Este arquivo só melhora a experiência:
   1. Mostra os filtros (o grupo nasce com o atributo hidden) e esconde os
      produtos de outras categorias, também com hidden.
   2. Abre o detalhe do produto num <dialog>, preenchido com a ficha dele.
      Nesse caso a seção #detalhes fica escondida (hidden), para a página
      não repetir os produtos.
   3. Liga o movimento da versão premium, só para quem não pediu
      "reduzir movimento" no aparelho.
   Os textos entram sempre com textContent (nunca como HTML).
   ===================================================================== */

/**
 * Devolve os produtos de uma categoria (lista nova, na mesma ordem).
 * 'todas' devolve todos; uma categoria que não existe devolve [].
 * @param {Array<{categoria: string}>} produtos
 * @param {string} categoria
 */
function filtrarProdutos(produtos, categoria) {
  if (categoria === 'todas') return produtos.slice();
  return produtos.filter((produto) => produto.categoria === categoria);
}

/** A frase que o leitor de tela anuncia depois de filtrar. */
function textoDaContagem(quantidade, categoria, rotulo) {
  if (categoria === 'todas') return `Mostrando todos os ${quantidade} produtos`;
  const palavra = quantidade === 1 ? 'produto' : 'produtos';
  return `Mostrando ${quantidade} ${palavra} de ${rotulo}`;
}

/* O que cada produto pede junto ("Combina com", na janela de detalhes) */
const COMBINA = {
  estudio: 'suporte', leve: 'capa', brasa: 'suporte', trilho: 'pulso', mini: 'leve', estante: 'cabo',
  cubo: 'estudio', pulso: 'leve', giro: 'trilho', capa: 'leve', suporte: 'estudio', cabo: 'estante',
};

function iniciarCatalogo() {
  const grupo = document.querySelector('.filtros');
  const botoes = grupo ? Array.from(grupo.querySelectorAll('button[data-categoria]')) : [];
  const itens = Array.from(document.querySelectorAll('li.produto[data-categoria]'));
  const contagem = document.querySelector('.catalogo__contagem');
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Filtro por categoria ---------- */
  const produtos = itens.map((item) => ({ categoria: item.dataset.categoria, item }));

  function filtrar(categoria) {
    const botao = botoes.find((b) => b.dataset.categoria === categoria);
    if (!botao) return;
    const visiveis = new Set(filtrarProdutos(produtos, categoria).map((p) => p.item));
    itens.forEach((item) => { item.hidden = !visiveis.has(item); });
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    if (contagem) contagem.textContent = textoDaContagem(visiveis.size, categoria, botao.textContent.trim());
    // No celular a linha de filtros rola de lado: traz o filtro ativo para a vista.
    const esquerda = botao.offsetLeft;
    const direita = esquerda + botao.offsetWidth;
    if (esquerda < grupo.scrollLeft || direita > grupo.scrollLeft + grupo.clientWidth) {
      grupo.scrollTo({ left: Math.max(0, esquerda - 16), behavior: reduzir ? 'auto' : 'smooth' });
    }
  }

  if (grupo && botoes.length) {
    grupo.hidden = false;
    // O foco fica no botão apertado (comportamento normal do botão).
    botoes.forEach((b) => b.addEventListener('click', () => filtrar(b.dataset.categoria)));
    // Os links de categoria do cabeçalho levam ao catálogo já filtrado.
    document.querySelectorAll('a[data-filtro]').forEach((link) => {
      link.addEventListener('click', () => {
        filtrar(link.dataset.filtro);
        const menu = link.closest('details');
        if (menu) menu.open = false;
      });
    });
  }

  /* ---------- 2. Detalhe do produto no <dialog> ---------- */
  const dialogo = document.getElementById('detalhe');
  const secaoDetalhes = document.getElementById('detalhes');
  if (!dialogo || typeof dialogo.showModal !== 'function' || !secaoDetalhes) return; // fica a reserva sem JS

  const foto = dialogo.querySelector('.detalhe__foto img');
  const categoria = dialogo.querySelector('.detalhe__categoria');
  const titulo = dialogo.querySelector('#detalhe-titulo');
  const descricao = dialogo.querySelector('.detalhe__descricao');
  const lista = dialogo.querySelector('.caracteristicas');
  const combina = dialogo.querySelector('.combina');
  let quemAbriu = null;

  secaoDetalhes.hidden = true;

  function abrir(id, origem) {
    const ficha = document.getElementById('produto-' + id);
    if (!ficha) return false;
    const fotoFicha = ficha.querySelector('.ficha__foto img');
    foto.loading = 'eager';
    foto.src = fotoFicha.getAttribute('src');
    foto.srcset = fotoFicha.getAttribute('srcset') || '';
    foto.alt = fotoFicha.alt;
    categoria.textContent = ficha.querySelector('.ficha__categoria').textContent;
    titulo.textContent = ficha.querySelector('.ficha__nome').textContent;
    descricao.textContent = ficha.querySelector('.ficha__descricao').textContent;
    dialogo.querySelector('.detalhe__preco').replaceChildren(...ficha.querySelector('.preco').cloneNode(true).childNodes);
    lista.replaceChildren(...Array.from(ficha.querySelectorAll('.caracteristicas li'), (li) => {
      const novo = document.createElement('li');
      novo.textContent = li.textContent;
      return novo;
    }));
    dialogo.dataset.produto = id;
    const par = COMBINA[id];
    const fichaPar = document.getElementById('produto-' + par);
    combina.hidden = !fichaPar;
    if (fichaPar) {
      combina.dataset.produto = par;
      combina.href = '#produto-' + par;
      combina.querySelector('.combina__nome').textContent = fichaPar.querySelector('.ficha__nome').textContent;
      combina.querySelector('img').src = fichaPar.querySelector('img').getAttribute('src').replace('-800.', '-400.');
    }
    if (!dialogo.open) {
      quemAbriu = origem;
      dialogo.showModal();
    }
    dialogo.dispatchEvent(new Event('trocou')); // o loja.js acerta a quantidade
    dialogo.scrollTop = 0;
    titulo.focus();
    return true;
  }

  document.querySelectorAll('a[data-produto]').forEach((link) => {
    link.addEventListener('click', (evento) => {
      // Ctrl, Shift, Cmd ou botão do meio: deixa o navegador abrir o link
      // (ficha do produto) em outra aba, como a pessoa pediu.
      if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey || evento.button !== 0) return;
      if (abrir(link.dataset.produto, link)) evento.preventDefault();
    });
  });

  // Anterior e Próximo passam pelos produtos que o filtro deixou na tela.
  function passar(passo) {
    const ids = itens.filter((item) => !item.hidden).map((item) => item.querySelector('.produto__link').dataset.produto);
    const lugar = ids.indexOf(dialogo.dataset.produto);
    abrir(ids[lugar < 0 ? 0 : (lugar + passo + ids.length) % ids.length]);
  }
  dialogo.querySelectorAll('[data-passo]').forEach((botao) => {
    botao.addEventListener('click', () => { passar(Number(botao.dataset.passo)); botao.focus(); });
  });
  dialogo.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowRight') passar(1);
    if (evento.key === 'ArrowLeft') passar(-1);
  });

  dialogo.querySelector('.detalhe__fechar').addEventListener('click', () => dialogo.close());
  // Tocar fora da caixa (no fundo escurecido) fecha. A tecla Esc o navegador já trata.
  dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) dialogo.close();
  });
  // Ao fechar, o foco volta para o produto que abriu o detalhe.
  dialogo.addEventListener('close', () => {
    if (quemAbriu && document.contains(quemAbriu)) quemAbriu.focus();
    quemAbriu = null;
  });

  // Quem chega com o endereço de um produto (#produto-<id>) vê o detalhe aberto.
  const alvo = location.hash.match(/^#produto-([\w-]+)$/);
  if (alvo) {
    const link = document.querySelector(`.produto__link[data-produto="${alvo[1]}"]`);
    abrir(alvo[1], link);
  }
}

/* ---------- 3. Movimento (só quando a pessoa não pediu "reduzir movimento") ----------
   Tudo aqui é enfeite: sem este bloco a página fica igual, só parada.
   O CSS só esconde algo para animar debaixo de html.movimento-ligado, e
   essa classe sai se qualquer coisa der errado. */
function iniciarMovimento() {
  const raiz = document.documentElement;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window) || !('requestAnimationFrame' in window)) return;

  try {
    raiz.classList.add('movimento-ligado');
    const ligar = () => requestAnimationFrame(() => raiz.classList.add('topo-pronto'));
    if (document.readyState === 'complete') ligar();
    else window.addEventListener('load', ligar, { once: true });
    // Rede lenta: o topo aparece mesmo que a foto demore.
    setTimeout(() => raiz.classList.add('topo-pronto'), 1800);

    const naTela = new Set();
    const vigia = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.target.hasAttribute('data-revelar')) {
          if (e.isIntersecting) { e.target.classList.add('visivel'); vigia.unobserve(e.target); }
          return;
        }
        if (e.isIntersecting) naTela.add(e.target); else naTela.delete(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-revelar]').forEach((el) => vigia.observe(el));

    /* Onda do topo: as barras sobem e descem como um medidor de som. */
    const topo = document.querySelector('.topo');
    const barras = Array.from(document.querySelectorAll('.onda__svg rect'));
    const onda = document.querySelector('.onda');
    if (onda && barras.length) vigia.observe(onda);
    let tempo = 0;
    function animarOnda(agora) {
      if (onda && naTela.has(onda)) {
        const t = agora / 1000;
        barras.forEach((barra, i) => {
          const a = Math.sin(t * 2.1 + i * 0.42) * 0.5 + Math.sin(t * 3.3 + i * 0.17) * 0.35 + Math.sin(t * 0.9 + i * 0.9) * 0.15;
          barra.style.transform = `scaleY(${(0.35 + Math.abs(a) * 0.75).toFixed(3)})`;
        });
      }
      tempo = requestAnimationFrame(animarOnda);
    }
    if (barras.length) tempo = requestAnimationFrame(animarOnda);

    /* Topo: a luz segue o mouse e a foto mexe um pouco (só com mouse). */
    const palco = document.querySelector('.topo__palco');
    if (topo && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      topo.addEventListener('pointermove', (ev) => {
        const caixa = topo.getBoundingClientRect();
        const x = (ev.clientX - caixa.left) / caixa.width;
        const y = (ev.clientY - caixa.top) / caixa.height;
        topo.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        topo.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        if (palco) {
          palco.style.setProperty('--px', ((x - 0.5) * 18).toFixed(1) + 'px');
          palco.style.setProperty('--py', ((y - 0.5) * 12).toFixed(1) + 'px');
        }
      });
    }

    /* Cartões: a luz vermelha da foto segue o mouse. */
    document.querySelectorAll('li.produto').forEach((item) => {
      const foto = item.querySelector('.produto__foto');
      if (!foto) return;
      item.addEventListener('pointermove', (ev) => {
        const caixa = foto.getBoundingClientRect();
        item.style.setProperty('--mx', (((ev.clientX - caixa.left) / caixa.width) * 100).toFixed(1) + '%');
        item.style.setProperty('--my', (((ev.clientY - caixa.top) / caixa.height) * 100).toFixed(1) + '%');
      });
    });

    /* Depois de um filtro, os produtos que ficaram entram em sequência. */
    const reentrar = () => {
      let n = 0;
      document.querySelectorAll('li.produto[data-categoria]').forEach((item) => {
        item.classList.remove('entrando');
        if (item.hidden) return;
        void item.offsetWidth; // reinicia a animação
        item.style.animationDelay = Math.min(n, 8) * 45 + 'ms';
        item.classList.add('entrando');
        n += 1;
      });
    };
    document.querySelectorAll('.filtros button[data-categoria], a[data-filtro]').forEach((el) => {
      el.addEventListener('click', reentrar);
    });

    /* Rolagem: barra de filtros grudada, nome gigante do destaque e o cabo dos passos. */
    const barra = document.querySelector('.catalogo__barra');
    const destaque = document.querySelector('.destaque');
    const passosArea = document.querySelector('.passos-area');
    const passos = passosArea ? Array.from(passosArea.querySelectorAll('.passo')) : [];
    let pedido = false;
    function aoRolar() {
      pedido = false;
      const alto = window.innerHeight;
      if (barra) {
        const topoBarra = parseFloat(getComputedStyle(barra).top) || 0;
        barra.classList.toggle('grudada', barra.getBoundingClientRect().top <= topoBarra + 1);
      }
      if (destaque) {
        const c = destaque.getBoundingClientRect();
        if (c.bottom > 0 && c.top < alto) {
          const meio = (c.top + c.height / 2 - alto / 2) / alto; // -1 a 1
          destaque.style.setProperty('--sobe', (meio * 60).toFixed(1) + 'px');
        }
      }
      if (passosArea) {
        const c = passosArea.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (alto * 0.75 - c.top) / (c.height || 1)));
        passosArea.style.setProperty('--progresso', p.toFixed(3));
        passos.forEach((passo, i) => passo.classList.toggle('aceso', p >= (i / Math.max(1, passos.length - 1)) * 0.92));
      }
    }
    const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); } };
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    aoRolar();
  } catch (erro) {
    // Se algo falhar, a página volta a ser a versão parada (tudo visível).
    raiz.classList.remove('movimento-ligado', 'topo-pronto');
  }
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  iniciarCatalogo();
  iniciarMovimento();
}

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') module.exports = { filtrarProdutos, textoDaContagem, COMBINA };
