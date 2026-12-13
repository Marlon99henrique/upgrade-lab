/* =====================================================================
   SIMULADOR: "Monte a prévia do seu site".
   A pessoa escolhe nome, ramo, estilo e cor, e o mini-site ao lado muda.
   As funções de cima só calculam (e são testadas pelo node). A de baixo,
   iniciarSimulador, liga tudo na página. É chamada pelo main.js.

   Regra da casa: o que a pessoa digita só entra na página com
   textContent. Nunca vira código. Aqui só mexemos em texto, atributos
   e variáveis de CSS.
   ===================================================================== */

/* Os ramos, na ordem do menu. "blocos" são os três quadradinhos da tela. */
const RAMOS = [
  { id: 'restaurante', nome: 'Restaurante e lanchonete',
    subtitulo: 'Cardápio, endereço e pedidos pelo WhatsApp.',
    blocos: ['Cardápio', 'Pedidos', 'Endereço e horários'] },
  { id: 'saude', nome: 'Saúde e estética',
    subtitulo: 'Conheça os atendimentos e agende pelo WhatsApp.',
    blocos: ['Atendimentos', 'Equipe', 'Agendamento'] },
  { id: 'reformas', nome: 'Reformas e construção',
    subtitulo: 'Serviços, projetos e orçamento pelo WhatsApp.',
    blocos: ['Serviços', 'Projetos', 'Orçamento'] },
  { id: 'comercio', nome: 'Comércio e varejo',
    subtitulo: 'Produtos à vista e atendimento pelo WhatsApp.',
    blocos: ['Produtos', 'Ofertas', 'Como comprar'] },
  { id: 'escritorio', nome: 'Escritório e serviços',
    subtitulo: 'Serviços explicados com clareza e contato direto.',
    blocos: ['Serviços', 'Sobre nós', 'Contato'] },
];

const CORES = { azul: '#315EF7', verde: '#0F9D6E', vinho: '#9B2C4A', petroleo: '#0E7490', grafite: '#343A46' };
const ESTILOS = ['claro', 'escuro'];

const LIMITE_NOME = 40;
const NOME_PADRAO = 'Sua empresa';

function temChave(objeto, chave) {
  return Object.prototype.hasOwnProperty.call(objeto, chave);
}

/* Acha o ramo pelo id. Se não achar, usa o primeiro. */
function acharRamo(id) {
  return RAMOS.find((ramo) => ramo.id === id) || RAMOS[0];
}

/* Quando uma escolha é desconhecida, a prévia usa a primeira da lista. */
function escolhas({ ramo, estilo, cor } = {}) {
  return {
    ramo: acharRamo(ramo),
    estilo: ESTILOS.includes(estilo) ? estilo : ESTILOS[0],
    cor: temChave(CORES, cor) ? cor : 'azul',
  };
}

/* Diz se a pessoa escreveu algum nome (o "Sua empresa" da tela não conta). */
function nomeInformado(nome) {
  return String(nome == null ? '' : nome).trim() !== '';
}

/* Nome sem espaços nas pontas, até 40 letras (conta emoji como uma letra). */
function tituloDaPrevia(nome) {
  const limpo = String(nome == null ? '' : nome).trim();
  const cortado = Array.from(limpo).slice(0, LIMITE_NOME).join('').trim();
  return cortado || NOME_PADRAO;
}

/** Tudo o que a tela precisa para se desenhar. */
function estadoDaPrevia(dados = {}) {
  const { ramo, estilo, cor } = escolhas(dados);
  return {
    titulo: tituloDaPrevia(dados.nome),
    subtitulo: ramo.subtitulo,
    tema: estilo,
    corDestaque: CORES[cor],
    ramoNome: ramo.nome,
  };
}

/** A mensagem do WhatsApp com o que a pessoa montou. */
function montarMensagemSimulador(dados = {}) {
  const { estilo, cor } = escolhas(dados);
  const estado = estadoDaPrevia(dados);
  const empresa = nomeInformado(dados.nome) ? `empresa ${estado.titulo}, ` : '';
  return `Olá! Vi o site da Upgrade Lab e montei uma prévia: ${empresa}` +
    `ramo ${estado.ramoNome}, estilo ${estilo}, cor ${cor}. Quero um site assim.`;
}

/* Texto curto para o leitor de tela. */
function resumoDaPrevia(dados = {}) {
  const { estilo, cor } = escolhas(dados);
  const estado = estadoDaPrevia(dados);
  const empresa = nomeInformado(dados.nome) ? `empresa ${estado.titulo}, ` : '';
  return `Prévia: ${empresa}ramo ${estado.ramoNome}, estilo ${estilo}, cor ${cor}.`;
}

/* ---------- Liga na página ---------- */

function iniciarSimulador() {
  const form = document.querySelector('form.simulador');
  const tela = document.querySelector('.simulador__tela');
  if (!form || !tela) return;
  const botao = document.querySelector('a[data-wa="simulador"]');
  const resumo = document.querySelector('[data-sim="resumo"]');
  let espera = null;

  function texto(nome, valor) {
    tela.querySelectorAll('[data-sim="' + nome + '"]').forEach((el) => { el.textContent = valor; });
  }

  function lerCampos() {
    return {
      nome: form.elements['sim-nome'].value,
      ramo: form.elements['sim-ramo'].value,
      estilo: form.elements['sim-estilo'].value,
      cor: form.elements['sim-cor'].value,
    };
  }

  function atualizar() {
    const dados = lerCampos();
    const { ramo, cor } = escolhas(dados);
    const estado = estadoDaPrevia(dados);

    texto('nome', estado.titulo);
    texto('titulo', estado.titulo);
    texto('subtitulo', estado.subtitulo);
    ramo.blocos.forEach((rotulo, i) => texto('bloco' + i, rotulo));
    tela.querySelectorAll('use[data-sim="icone"]').forEach((uso) => {
      uso.setAttribute('href', '#sim-ic-' + ramo.id);
    });
    tela.dataset.tema = estado.tema;
    tela.dataset.ramo = ramo.id;
    tela.dataset.cor = cor;
    tela.style.setProperty('--sim-cor', estado.corDestaque);

    if (botao && typeof montarLinkWhatsApp === 'function' && typeof CONFIG !== 'undefined') {
      botao.href = montarLinkWhatsApp(CONFIG.geral.whatsapp, montarMensagemSimulador(dados));
    }
    if (resumo) {
      // O leitor de tela só ouve depois que a pessoa para de mexer.
      clearTimeout(espera);
      espera = setTimeout(() => { resumo.textContent = resumoDaPrevia(dados); }, 600);
    }
  }

  // Enter no campo do nome não envia nada.
  form.addEventListener('submit', (evento) => evento.preventDefault());
  form.addEventListener('input', atualizar);
  form.addEventListener('change', atualizar);
  atualizar();
}

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') {
  module.exports = { RAMOS, CORES, ESTILOS, estadoDaPrevia, montarMensagemSimulador, resumoDaPrevia };
}
