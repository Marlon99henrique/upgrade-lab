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
    lista.replaceChildren(...Array.from(ficha.querySelectorAll('.caracteristicas li'), (li) => {
      const novo = document.createElement('li');
      novo.textContent = li.textContent;
      return novo;
    }));
    quemAbriu = origem;
    if (!dialogo.open) dialogo.showModal();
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

if (typeof document !== 'undefined' && typeof window !== 'undefined') iniciarCatalogo();

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') module.exports = { filtrarProdutos, textoDaContagem };
