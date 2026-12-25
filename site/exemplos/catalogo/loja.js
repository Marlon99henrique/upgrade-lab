/* =====================================================================
   ONDALTA: a loja virtual (carrinho, entrega, pagamento e acompanhamento),
   a ajuda para escolher e os destaques que trocam
   ---------------------------------------------------------------------
   É uma loja de exemplo: nada é cobrado, enviado ou guardado no aparelho,
   e a página não pede nenhum dado da pessoa.
   Os preços ficam no index.html (cartão, ficha e destaque): mude nos três.
   A entrega e a compra mínima para ela sair de graça ficam logo abaixo.
   Sem JavaScript, os produtos e os preços continuam todos na página.
   Os textos entram sempre com textContent (nunca como HTML).
   ===================================================================== */

const ENTREGA = { normal: 18, rapida: 36, loja: 0 }; // R$
const GRATIS_A_PARTIR = 500; // R$ em produtos: a entrega normal sai de graça
const PARCELAS = [1, 2, 3, 6];
const MAXIMO = 9; // de cada produto

/** 1234.5 vira "R$ 1.234,50"; valor redondo fica sem os centavos. */
function reais(valor) {
  const [inteiro, centavos] = valor.toFixed(2).split('.');
  return 'R$ ' + inteiro.replace(/\B(?=(\d{3})+$)/g, '.') + (centavos === '00' ? '' : ',' + centavos);
}

/** Soma os produtos e a entrega. itens: [{preco, quantidade}] */
function fazerConta(itens, entrega) {
  const produtos = itens.reduce((soma, i) => soma + i.preco * i.quantidade, 0);
  const frete = entrega === 'normal' && produtos >= GRATIS_A_PARTIR ? 0 : ENTREGA[entrega];
  return { produtos, frete, total: produtos + frete };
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

function iniciarLoja() {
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
      preco: Number(item.querySelector('.produto__preco').firstChild.textContent.replace(/\D/g, '')),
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
    anuncio.textContent = `${produtos.get(id).nome}: ${nova || 'fora do carrinho'}. Carrinho: ${contarItens(total)}.`;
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
      menos.setAttribute('aria-label', q === 1 ? `Tirar ${produto.nome} do carrinho` : `Um ${produto.nome} a menos`);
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
    texto.append(criar('span', 'produto__categoria', produto.categoria), criar('strong', '', produto.nome), criar('span', 'pedido__preco'));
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
      li.querySelector('.pedido__preco').textContent = reais(produtos.get(id).preco * q);
      menos.setAttribute('aria-label', q === 1 ? `Tirar ${nome} do carrinho` : `Um ${nome} a menos`);
      mais.setAttribute('aria-label', `Mais um ${nome}`);
      mais.disabled = q >= MAXIMO;
    });
  }

  let etapa = 'carrinho';
  const verPedido = detalhe && detalhe.querySelector('.detalhe__ver-pedido');
  function atualizar() {
    const itens = Array.from(pedido, ([id, quantidade]) => ({ id, quantidade, nome: produtos.get(id).nome, preco: produtos.get(id).preco }));
    const total = itens.reduce((soma, i) => soma + i.quantidade, 0);
    controles.forEach((mostrar) => mostrar());
    atualizarLista();
    sacola.querySelector('.sacola__conta').textContent = total;
    sacola.classList.toggle('sacola--cheia', total > 0);
    sacola.setAttribute('aria-label', `Carrinho: ${contarItens(total)}`);
    janela.querySelector('.pedido__vazio').hidden = total > 0;
    janela.querySelector('.pedido__conta').textContent = total && etapa !== 'feito' ? contarItens(total) : '';
    mostrarContas(itens);
    if (verPedido) verPedido.hidden = total === 0;
    // Em "Como comprar", o desenho passa a mostrar o carrinho de verdade.
    const exemplo = [{ id: 'brasa', quantidade: 1, nome: 'Fone Brasa', preco: produtos.get('brasa').preco }, { id: 'suporte', quantidade: 1, nome: 'Suporte Haste', preco: produtos.get('suporte').preco }];
    const mostra = total ? itens : exemplo;
    document.querySelectorAll('.cena__item').forEach((linha, i) => {
      const item = mostra[i];
      linha.hidden = !item;
      if (!item) return;
      linha.querySelector('img').src = produtos.get(item.id).foto;
      linha.querySelector('.cena__nome').textContent = item.nome;
      linha.querySelector('.cena__quanto').textContent = item.quantidade;
    });
    const conta = fazerConta(mostra, entrega());
    document.querySelector('.cena__produtos').textContent = reais(conta.produtos);
    document.querySelector('.cena__entrega').textContent = conta.frete ? reais(conta.frete) : 'Grátis';
    document.querySelector('.cena__total').textContent = reais(conta.total);
  }

  /* ---------- As telas da compra ---------- */
  const TELAS = {
    carrinho: ['Carrinho', 'Escolher a entrega'],
    entrega: ['Entrega', 'Ir para o pagamento'],
    pagamento: ['Pagamento', 'Finalizar a compra'],
    feito: ['Pedido 1042', ''],
  };
  const ORDEM = ['carrinho', 'entrega', 'pagamento', 'feito'];
  let andamento = 1; // em que etapa do acompanhamento o pedido está
  function entrega() { return janela.querySelector('[name=entrega]:checked').value; }
  const rastro = Array.from(janela.querySelectorAll('.rastro li'));
  const passar = janela.querySelector('.rastro__passar');
  const escolheParcela = janela.querySelector('#parcelas');

  function mostrarContas(itens) {
    const conta = fazerConta(itens, entrega());
    const noCartao = janela.querySelector('[name=pagar]:checked').value === 'cartao';
    const falta = GRATIS_A_PARTIR - conta.produtos;
    const gratis = janela.querySelector('.gratis');
    gratis.hidden = !itens.length;
    gratis.textContent = falta > 0 ? `Faltam ${reais(falta)} para a entrega sair de graça.` : 'A entrega normal saiu de graça.';
    gratis.style.setProperty('--cheio', Math.min(1, conta.produtos / GRATIS_A_PARTIR));
    janela.querySelector('.pedido__pe').hidden = !itens.length || etapa === 'feito';
    janela.querySelector('[data-valor-normal]').textContent = falta > 0 ? reais(ENTREGA.normal) : 'Grátis';
    janela.querySelector('[data-conta-produtos]').textContent = reais(conta.produtos);
    janela.querySelector('[data-conta-entrega]').textContent = conta.frete ? reais(conta.frete) : 'Grátis';
    janela.querySelector('[data-linha-entrega]').hidden = etapa === 'carrinho';
    janela.querySelector('[data-conta-total]').textContent = reais(etapa === 'carrinho' ? conta.produtos : conta.total);
    janela.querySelector('.parcelas').hidden = !noCartao;
    const escolhida = escolheParcela.value || '1';
    escolheParcela.replaceChildren(...PARCELAS.map((n) => {
      const opcao = criar('option', '', `${n}x de ${reais(conta.total / n)}`);
      opcao.value = n;
      return opcao;
    }));
    escolheParcela.value = escolhida;
  }

  function irPara(nova) {
    etapa = nova;
    janela.dataset.etapa = nova;
    janela.querySelectorAll('[data-tela]').forEach((tela) => { tela.hidden = tela.dataset.tela !== nova; });
    janela.querySelector('.trilha').hidden = nova === 'feito';
    janela.querySelectorAll('[data-trilha]').forEach((li) => {
      const n = ORDEM.indexOf(li.dataset.trilha);
      li.classList.toggle('passou', n < ORDEM.indexOf(nova));
      if (li.dataset.trilha === nova) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    janela.querySelector('.pedido__titulo').textContent = TELAS[nova][0];
    janela.querySelector('.pedido__avancar').textContent = TELAS[nova][1];
    janela.querySelector('.pedido__voltar').hidden = nova === 'carrinho';
    atualizar();
    janela.scrollTop = 0;
    if (janela.open) janela.querySelector('.pedido__titulo').focus({ preventScroll: true });
  }

  function mostrarRastro() {
    rastro.forEach((li, i) => {
      li.classList.toggle('feita', i <= andamento);
      if (i === andamento) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    passar.hidden = andamento >= rastro.length - 1;
    janela.querySelector('.pedido__titulo').textContent = 'Pedido 1042';
  }

  janela.querySelector('.pedido__avancar').addEventListener('click', () => {
    if (etapa !== 'pagamento') { irPara(ORDEM[ORDEM.indexOf(etapa) + 1]); return; }
    const naLoja = entrega() === 'loja';
    janela.querySelector('[data-rastro-envio]').textContent = naLoja ? 'Pronto para retirar' : 'Saiu para entrega';
    janela.querySelector('[data-rastro-fim]').textContent = naLoja ? 'Retirado' : 'Entregue';
    andamento = 1;
    pedido.clear();
    irPara('feito');
    mostrarRastro();
  });
  janela.querySelector('.pedido__voltar').addEventListener('click', () => irPara(ORDEM[ORDEM.indexOf(etapa) - 1]));
  janela.querySelectorAll('[name=entrega], [name=pagar]').forEach((o) => o.addEventListener('change', atualizar));
  passar.addEventListener('click', () => {
    andamento += 1;
    mostrarRastro();
    anuncio.textContent = rastro[andamento].textContent;
    if (passar.hidden) janela.querySelector('.feito__voltar').focus();
  });

  let quemAbriu = null;
  function abrirPedido(origem) {
    quemAbriu = origem;
    irPara('carrinho');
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
    consultar.after(criarControle(() => item.dataset.id, 'Adicionar ao carrinho'));
    consultar.hidden = true;
    item.querySelector('.nota').hidden = true;
  });
  if (detalhe) {
    detalhe.querySelector('.detalhe__acoes').prepend(
      criarControle(() => detalhe.dataset.produto || 'estudio', 'Adicionar ao carrinho'));
    detalhe.addEventListener('trocou', atualizar);
    verPedido.addEventListener('click', () => { detalhe.close(); abrirPedido(sacola); });
  }

  sacola.hidden = false;
  sacola.addEventListener('click', () => abrirPedido(sacola));
  janela.querySelector('.pedido__fechar').addEventListener('click', () => janela.close());
  janela.querySelectorAll('.pedido__continuar, .feito__voltar').forEach((b) => b.addEventListener('click', () => {
    quemAbriu = null;
    janela.close();
    document.getElementById('catalogo').scrollIntoView();
  }));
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
    resposta.querySelector('.guia__acoes').prepend(criarControle(() => indicado, 'Adicionar ao carrinho'));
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

if (typeof document !== 'undefined' && typeof window !== 'undefined') iniciarLoja();

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') module.exports = { reais, fazerConta, contarItens, INDICACOES };
