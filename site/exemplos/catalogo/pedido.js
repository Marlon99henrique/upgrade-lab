/* =====================================================================
   ONDALTA: "Meu pedido", ajuda para escolher e destaques que trocam
   ---------------------------------------------------------------------
   Não é loja virtual: a pessoa junta os produtos e o pedido vira uma
   mensagem de WhatsApp. Sem valor e sem pagamento na página.
   O pedido fica só na tela aberta: nada é guardado no aparelho.
   Sem JavaScript nada disto aparece, e o catálogo continua completo
   (cada ficha tem o botão "Consultar disponibilidade").
   Os textos entram sempre com textContent (nunca como HTML).
   ===================================================================== */

const MAXIMO = 9; // de cada produto

/** "a", "a e b", "a, b e c" */
function juntar(partes) {
  if (partes.length < 2) return partes.join('');
  return partes.slice(0, -1).join(', ') + ' e ' + partes[partes.length - 1];
}

/** A mensagem que o cliente mandaria. itens: [{nome, quantidade}] */
function mensagemDoPedido(itens) {
  return `Olá! Vi o site da Ondalta e quero pedir: ${juntar(itens.map((i) => `${i.quantidade} ${i.nome}`))}.`;
}

function contarItens(quantidade) {
  if (!quantidade) return 'vazio';
  return quantidade === 1 ? '1 item' : `${quantidade} itens`;
}

/* Ajuda para escolher: o produto de cada resposta e o motivo */
const INDICACOES = {
  'rua-eu': ['leve', 'Cabe no bolso e o estojo carrega os fones enquanto você anda.'],
  'rua-todos': ['mini', 'Cabe na mão e toca para o grupo, sem fio nenhum.'],
  'casa-eu': ['brasa', 'As almofadas de tecido são para ouvir com calma, sem pressa.'],
  'casa-todos': ['estante', 'O som cheio dela dá conta da sala inteira.'],
  'trabalho-eu': ['estudio', 'As conchas fechadas deixam o barulho em volta do lado de fora.'],
  'trabalho-todos': ['cubo', 'São duas caixas pequenas, uma de cada lado do computador.'],
};

function iniciarPedido() {
  const janela = document.getElementById('pedido');
  const sacola = document.querySelector('.sacola');
  if (!janela || !sacola || typeof janela.showModal !== 'function') return;

  const produtos = new Map();
  document.querySelectorAll('li.produto').forEach((item) => {
    const link = item.querySelector('.produto__link');
    produtos.set(link.dataset.produto, {
      nome: link.lastChild.textContent.trim(),
      categoria: item.querySelector('.produto__categoria').textContent,
      foto: item.querySelector('img').getAttribute('src'),
    });
  });

  const pedido = new Map(); // id -> quantidade
  const controles = [];
  const detalhe = document.getElementById('detalhe');
  const lista = janela.querySelector('.pedido__lista');
  const anuncio = document.querySelector('.pedido-anuncio');

  function criar(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  }

  function mudar(id, quantidade) {
    const nova = Math.max(0, Math.min(MAXIMO, quantidade));
    if (nova) pedido.set(id, nova); else pedido.delete(id);
    atualizar();
    const total = Array.from(pedido.values()).reduce((a, b) => a + b, 0);
    anuncio.textContent = `${produtos.get(id).nome}: ${nova || 'fora do pedido'}. Pedido: ${contarItens(total)}.`;
  }

  /* Um controle: "Adicionar" que vira − 1 + depois do toque.
     pegarId é uma função porque o da janela de detalhes muda de produto. */
  function criarControle(pegarId, texto) {
    const caixa = criar('div', 'quanto');
    const por = criar('button', 'quanto__por', texto);
    const passos = criar('div', 'quanto__passos');
    const menos = criar('button', 'quanto__passo', '−');
    const numero = criar('span', 'quanto__numero');
    const mais = criar('button', 'quanto__passo', '+');
    [por, menos, mais].forEach((b) => { b.type = 'button'; });
    passos.setAttribute('role', 'group');
    passos.append(menos, numero, mais);
    caixa.append(por, passos);

    por.addEventListener('click', () => {
      voar(caixa);
      mudar(pegarId(), 1);
      mais.focus({ preventScroll: true });
    });
    mais.addEventListener('click', () => mudar(pegarId(), (pedido.get(pegarId()) || 0) + 1));
    menos.addEventListener('click', () => {
      mudar(pegarId(), (pedido.get(pegarId()) || 0) - 1);
      if (!pedido.has(pegarId())) por.focus({ preventScroll: true });
    });

    function mostrar() {
      const id = pegarId();
      const produto = produtos.get(id);
      if (!produto) return;
      const q = pedido.get(id) || 0;
      por.hidden = q > 0;
      passos.hidden = q === 0;
      numero.textContent = q;
      mais.disabled = q >= MAXIMO;
      por.setAttribute('aria-label', `${texto}: ${produto.nome}`);
      passos.setAttribute('aria-label', `Quantidade de ${produto.nome}`);
      menos.setAttribute('aria-label', q === 1 ? `Tirar ${produto.nome} do pedido` : `Um ${produto.nome} a menos`);
      mais.setAttribute('aria-label', `Mais um ${produto.nome}`);
    }
    controles.push(mostrar);
    return caixa;
  }

  /* A foto do produto voa até a sacola (só com movimento ligado). */
  function voar(origem) {
    if (!document.documentElement.classList.contains('movimento-ligado')) return;
    const quadro = origem.closest('.produto, .guia__resposta, .destaque__grade');
    const foto = quadro && quadro.querySelector('img');
    if (foto && typeof foto.animate === 'function') {
      const a = foto.getBoundingClientRect();
      const b = sacola.getBoundingClientRect();
      const lado = Math.min(a.width, a.height, 150);
      const copia = criar('img', 'voo');
      copia.src = foto.currentSrc || foto.src;
      copia.alt = '';
      copia.style.width = copia.style.height = lado + 'px';
      copia.style.left = a.left + (a.width - lado) / 2 + 'px';
      copia.style.top = a.top + (a.height - lado) / 2 + 'px';
      document.body.append(copia);
      const x = b.left + b.width / 2 - (a.left + a.width / 2);
      const y = b.top + b.height / 2 - (a.top + a.height / 2);
      const tirar = () => copia.remove();
      copia.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${x}px, ${y}px) scale(0.16)`, opacity: 0.6 },
      ], { duration: 650, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' }).finished.then(tirar, tirar);
    }
    sacola.classList.remove('recebeu');
    void sacola.offsetWidth; // reinicia a animação
    sacola.classList.add('recebeu');
  }

  function linhaDoPedido(id) {
    const produto = produtos.get(id);
    const li = criar('li', 'pedido__item');
    li.dataset.id = id;
    const foto = criar('img');
    foto.src = produto.foto;
    foto.alt = '';
    foto.width = foto.height = 72;
    const texto = criar('div', 'pedido__nome');
    texto.append(criar('span', 'produto__categoria', produto.categoria), criar('strong', '', produto.nome));
    const passos = criar('div', 'quanto__passos');
    passos.setAttribute('role', 'group');
    passos.setAttribute('aria-label', `Quantidade de ${produto.nome}`);
    const menos = criar('button', 'quanto__passo', '−');
    const mais = criar('button', 'quanto__passo', '+');
    menos.type = mais.type = 'button';
    menos.addEventListener('click', () => {
      mudar(id, pedido.get(id) - 1);
      if (!pedido.has(id)) janela.querySelector('.pedido__titulo').focus();
    });
    mais.addEventListener('click', () => mudar(id, pedido.get(id) + 1));
    passos.append(menos, criar('span', 'quanto__numero'), mais);
    li.append(foto, texto, passos);
    return li;
  }

  /* A lista muda só no que precisa, para o foco não sair do botão apertado. */
  function atualizarLista() {
    Array.from(lista.children).forEach((li) => { if (!pedido.has(li.dataset.id)) li.remove(); });
    pedido.forEach((q, id) => {
      let li = lista.querySelector(`[data-id="${id}"]`);
      if (!li) { li = linhaDoPedido(id); lista.append(li); }
      const nome = produtos.get(id).nome;
      const [menos, mais] = li.querySelectorAll('button');
      li.querySelector('.quanto__numero').textContent = q;
      menos.setAttribute('aria-label', q === 1 ? `Tirar ${nome} do pedido` : `Um ${nome} a menos`);
      mais.setAttribute('aria-label', `Mais um ${nome}`);
      mais.disabled = q >= MAXIMO;
    });
  }

  const verPedido = detalhe && detalhe.querySelector('.detalhe__ver-pedido');
  function atualizar() {
    const itens = Array.from(pedido, ([id, quantidade]) => ({ id, quantidade, nome: produtos.get(id).nome }));
    const total = itens.reduce((soma, i) => soma + i.quantidade, 0);
    controles.forEach((mostrar) => mostrar());
    atualizarLista();
    sacola.querySelector('.sacola__conta').textContent = total;
    sacola.classList.toggle('sacola--cheia', total > 0);
    sacola.setAttribute('aria-label', `Meu pedido: ${contarItens(total)}`);
    janela.querySelector('.pedido__vazio').hidden = total > 0;
    janela.querySelector('.pedido__pe').hidden = total === 0;
    janela.querySelector('.pedido__conta').textContent = total ? contarItens(total) : '';
    if (total) janela.querySelector('.pedido__mensagem').textContent = mensagemDoPedido(itens);
    if (verPedido) verPedido.hidden = total === 0;
    // Em "Como pedir", o desenho passa a mostrar o pedido de verdade.
    const exemplo = [{ id: 'brasa', quantidade: 1, nome: 'Fone Brasa' }, { id: 'suporte', quantidade: 1, nome: 'Suporte Haste' }];
    const mostra = total ? itens : exemplo;
    document.querySelectorAll('.cena__item').forEach((linha, i) => {
      const item = mostra[i];
      linha.hidden = !item;
      if (!item) return;
      linha.querySelector('img').src = produtos.get(item.id).foto;
      linha.querySelector('.cena__nome').textContent = item.nome;
      linha.querySelector('.cena__quanto').textContent = item.quantidade;
    });
    const balao = document.querySelector('.cena__mensagem');
    if (balao) {
      const curto = mostra.length > 3 ? mostra.slice(0, 3) : mostra;
      const resto = mostra.length - curto.length;
      balao.textContent = resto
        ? `${mensagemDoPedido(curto).slice(0, -1)} e mais ${resto}.`.replace(' e ' + curto[2].quantidade, ', ' + curto[2].quantidade)
        : mensagemDoPedido(mostra);
    }
  }

  let quemAbriu = null;
  function abrirPedido(origem) {
    quemAbriu = origem;
    janela.showModal();
    janela.scrollTop = 0;
    janela.querySelector('.pedido__titulo').focus();
  }

  /* ---------- Onde entram os botões ---------- */
  document.querySelectorAll('li.produto').forEach((item) => {
    const id = item.querySelector('.produto__link').dataset.produto;
    item.querySelector('.produto__pe').append(criarControle(() => id, 'Adicionar'));
  });
  document.querySelectorAll('.destaque__grade').forEach((item) => {
    const consultar = item.querySelector('[data-so-exemplo]');
    consultar.after(criarControle(() => item.dataset.id, 'Adicionar ao pedido'));
    consultar.hidden = true;
    item.querySelector('.nota').hidden = true;
  });
  if (detalhe) {
    detalhe.querySelector('.detalhe__acoes').prepend(
      criarControle(() => detalhe.dataset.produto || 'estudio', 'Adicionar ao pedido'));
    detalhe.addEventListener('trocou', atualizar);
    verPedido.addEventListener('click', () => { detalhe.close(); abrirPedido(sacola); });
  }

  sacola.hidden = false;
  sacola.addEventListener('click', () => abrirPedido(sacola));
  janela.querySelector('.pedido__fechar').addEventListener('click', () => janela.close());
  janela.querySelector('.pedido__continuar').addEventListener('click', () => {
    quemAbriu = null;
    janela.close();
    document.getElementById('catalogo').scrollIntoView();
  });
  janela.addEventListener('click', (evento) => { if (evento.target === janela) janela.close(); });
  janela.addEventListener('close', () => { if (quemAbriu) quemAbriu.focus({ preventScroll: true }); });

  /* ---------- Ajuda para escolher ---------- */
  const guia = document.getElementById('ajuda');
  if (guia) {
    const form = guia.querySelector('form');
    const resposta = guia.querySelector('.guia__resposta');
    const foto = resposta.querySelector('img');
    const link = resposta.querySelector('a[data-produto]');
    let indicado = 'leve';
    const responder = () => {
      const [id, motivo] = INDICACOES[`${form.elements.onde.value}-${form.elements.quem.value}`];
      const produto = produtos.get(id);
      indicado = id;
      foto.src = produto.foto.replace('-400.', '-800.');
      resposta.querySelector('.guia__nome').textContent = produto.nome;
      resposta.querySelector('.guia__motivo').textContent = motivo;
      link.dataset.produto = id;
      link.href = '#produto-' + id;
      resposta.classList.remove('trocou');
      void resposta.offsetWidth;
      resposta.classList.add('trocou');
      atualizar();
    };
    resposta.querySelector('.guia__acoes').prepend(criarControle(() => indicado, 'Adicionar ao pedido'));
    form.addEventListener('change', responder);
    form.addEventListener('submit', (evento) => evento.preventDefault());
    guia.hidden = false;
    document.querySelector('.catalogo__ajuda').hidden = false;
    responder();
  }

  /* ---------- Destaques: um por vez ---------- */
  const palco = document.querySelector('.destaque');
  const cenas = Array.from(palco.querySelectorAll('.destaque__grade'));
  const troca = palco.querySelector('.destaque__troca');
  const botoes = Array.from(troca.querySelectorAll('button'));
  const mostrarCena = (n) => {
    cenas.forEach((cena, i) => { cena.classList.toggle('atual', i === n); cena.inert = i !== n; });
    botoes.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    palco.querySelector('.destaque__palavra').textContent = cenas[n].dataset.palavra;
  };
  botoes.forEach((b, i) => b.addEventListener('click', () => mostrarCena(i)));
  palco.classList.add('destaque--troca');
  troca.hidden = false;
  mostrarCena(0);

  atualizar();
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') iniciarPedido();

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') module.exports = { juntar, mensagemDoPedido, contarItens, INDICACOES };
