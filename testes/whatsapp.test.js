// Testes das funções do WhatsApp.
// Rodar da raiz do projeto:  node --test testes/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SITE = path.join(__dirname, '..', 'site');
const {
  limparNumero,
  montarLinkWhatsApp,
  montarMensagemFormulario,
  partesDaPrevia,
  aplicarLinksWhatsApp,
} = require(path.join(SITE, 'js', 'whatsapp.js'));
const CONFIG = require(path.join(SITE, 'js', 'config.js'));
const CHAVES = ['padrao', 'flutuante', 'servicos', 'assinatura', 'simulador', 'final',
  'exemploArquitetura', 'exemploServicos', 'exemploCatalogo'];

test('limparNumero: número com parênteses e traço ganha o 55', () => {
  assert.equal(limparNumero('(61) 99999-9999'), '5561999999999');
});

test('limparNumero: número com +55 não duplica o 55', () => {
  assert.equal(limparNumero('+55 61 99999-9999'), '5561999999999');
});

test('limparNumero: número que já começa com 55 fica igual', () => {
  assert.equal(limparNumero('5561999999999'), '5561999999999');
});

test('limparNumero: telefone fixo (10 dígitos) ganha o 55', () => {
  assert.equal(limparNumero('61 3333-4444'), '556133334444');
});

test('limparNumero: DDD com zero na frente (061) não quebra o link', () => {
  assert.equal(limparNumero('(061) 99999-9999'), '5561999999999');
});

test('limparNumero: placeholder sem dígitos continua visível', () => {
  assert.equal(limparNumero('[NUMERO]'), '55[NUMERO]');
});

test('montarLinkWhatsApp: codifica acentos, &, ? e emoji', () => {
  const texto = 'Olá & tchau? 🚀';
  assert.equal(
    montarLinkWhatsApp('61999999999', texto),
    'https://wa.me/5561999999999?text=' + encodeURIComponent(texto)
  );
});

test('montarMensagemFormulario: sem "precisa", termina na empresa', () => {
  assert.equal(
    montarMensagemFormulario({ nome: ' Ana ', negocio: 'clínica odontológica', precisa: '' }),
    'Olá! Vi o site da Upgrade Lab. Meu nome é Ana. Minha empresa: clínica odontológica.'
  );
});

test('montarMensagemFormulario: com "precisa", conta o que precisa no site', () => {
  assert.equal(
    montarMensagemFormulario({ nome: 'Ana', negocio: 'clínica odontológica', precisa: ' demoro para confirmar consultas no WhatsApp ' }),
    'Olá! Vi o site da Upgrade Lab. Meu nome é Ana. Minha empresa: clínica odontológica. O que preciso no site: demoro para confirmar consultas no WhatsApp'
  );
});

test('montarMensagemFormulario: não repete o ponto se a pessoa já digitou', () => {
  assert.equal(
    montarMensagemFormulario({ nome: 'Ana', negocio: 'Reforlar.', precisa: '' }),
    'Olá! Vi o site da Upgrade Lab. Meu nome é Ana. Minha empresa: Reforlar.'
  );
});

test('montarMensagemFormulario: nome só com espaços é recusado', () => {
  assert.equal(montarMensagemFormulario({ nome: '   ', negocio: 'x', precisa: '' }), null);
});

test('montarMensagemFormulario: negócio vazio é recusado', () => {
  assert.equal(montarMensagemFormulario({ nome: 'Ana', negocio: '', precisa: '' }), null);
});

test('CONFIG tem as partes geral, mensagens e upgradeLab', () => {
  assert.equal(typeof CONFIG.geral.nomeEmpresa, 'string');
  assert.ok(String(CONFIG.geral.whatsapp).trim().length > 0, 'número do WhatsApp vazio');
  assert.equal(CONFIG.geral.endereco, 'https://marlon99henrique.github.io/upgrade-lab/');
  assert.equal(typeof CONFIG.upgradeLab.mostrarPortfolio, 'boolean');
  for (const chave of CHAVES) {
    assert.equal(typeof CONFIG.mensagens[chave], 'string', chave);
    assert.ok(CONFIG.mensagens[chave].length > 10, chave);
  }
});

test('todas as mensagens começam com "Olá! Vi o site da Upgrade Lab"', () => {
  for (const [chave, texto] of Object.entries(CONFIG.mensagens)) {
    assert.ok(texto.startsWith('Olá! Vi o site da Upgrade Lab'), chave);
  }
  for (const chave of CHAVES) assert.ok(chave in CONFIG.mensagens, chave);
});

test('toda chave data-wa do index.html existe em CONFIG.mensagens', () => {
  const arquivo = path.join(SITE, 'index.html');
  if (!fs.existsSync(arquivo)) return; // index.html chega na Task 3
  const html = fs.readFileSync(arquivo, 'utf8');
  const chaves = [...html.matchAll(/data-wa="(\w+)"/g)].map((m) => m[1]);
  for (const chave of chaves) {
    assert.ok(chave in CONFIG.mensagens, `mensagem faltando no config.js: ${chave}`);
  }
});

test('o href de reserva de cada data-wa é igual ao link que o JS monta', () => {
  const arquivo = path.join(SITE, 'index.html');
  if (!fs.existsSync(arquivo)) return;
  const html = fs.readFileSync(arquivo, 'utf8');
  const tags = [...html.matchAll(/<a\b[^>]*data-wa="(\w+)"[^>]*>/g)];
  assert.ok(tags.length > 0);
  for (const [tag, chave] of tags) {
    const href = tag.match(/href="([^"]*)"/)[1].replace(/&amp;/g, '&');
    assert.equal(href, montarLinkWhatsApp(CONFIG.geral.whatsapp, CONFIG.mensagens[chave]), chave);
  }
});

// ---------- Prévia da mensagem (ao lado do formulário de contato) ----------
const juntar = (partes) => partes.map((p) => p.texto).join('');

test('partesDaPrevia: com tudo preenchido, a prévia é igual à mensagem enviada', () => {
  const dados = { nome: ' Ana ', negocio: 'clínica odontológica', precisa: ' demoro para responder ' };
  assert.equal(juntar(partesDaPrevia(dados)), montarMensagemFormulario(dados));
});

test('partesDaPrevia: sem "precisa", termina na empresa, igual à mensagem', () => {
  const dados = { nome: 'Ana', negocio: 'Reforlar.', precisa: '' };
  assert.equal(juntar(partesDaPrevia(dados)), montarMensagemFormulario(dados));
});

test('partesDaPrevia: campo vazio vira marcador "seu nome" / "sua empresa"', () => {
  const partes = partesDaPrevia({ nome: '', negocio: '  ', precisa: '' });
  assert.deepEqual(partes.filter((p) => p.vazio).map((p) => p.texto), ['seu nome', 'sua empresa']);
  assert.equal(juntar(partes), 'Olá! Vi o site da Upgrade Lab. Meu nome é seu nome. Minha empresa: sua empresa.');
});

test('partesDaPrevia: o que a pessoa digita fica num pedaço só (nunca vira HTML)', () => {
  const partes = partesDaPrevia({ nome: '<b>Ana</b>', negocio: 'x', precisa: '' });
  assert.ok(partes.some((p) => p.texto === '<b>Ana</b>' && !p.vazio));
});

test('montarMensagemFormulario: HTML digitado sai literal; o link codifica', () => {
  const m = montarMensagemFormulario({ nome: '<b>Ana</b>', negocio: 'x', precisa: '' });
  assert.ok(m.includes('<b>Ana</b>'));
  assert.ok(montarLinkWhatsApp('61981788041', m).includes(encodeURIComponent('<b>Ana</b>')));
});

test('partesDaPrevia juntada é igual à mensagem em 5 combinações', () => {
  const combos = [
    { nome: 'Ana', negocio: 'Loja', precisa: '' },
    { nome: 'Ana', negocio: 'Loja.', precisa: 'um site' },
    { nome: ' Ana ', negocio: ' Loja ', precisa: ' um site bonito ' },
    { nome: 'Ana', negocio: 'Loja!', precisa: '' },
    { nome: '<i>A</i>', negocio: 'B?', precisa: 'x. y' },
  ];
  for (const c of combos) assert.equal(juntar(partesDaPrevia(c)), montarMensagemFormulario(c));
});

test('aplicarLinksWhatsApp: troca href, target e rel de cada a[data-wa]', () => {
  const link = (chave) => ({ dataset: { wa: chave }, href: '', target: '', rel: '' });
  const a = link('final');
  const b = link('chave-que-nao-existe');
  globalThis.CONFIG = CONFIG;
  aplicarLinksWhatsApp({ querySelectorAll: (sel) => (sel === 'a[data-wa]' ? [a, b] : []) });
  assert.equal(a.href, montarLinkWhatsApp(CONFIG.geral.whatsapp, CONFIG.mensagens.final));
  assert.equal(b.href, montarLinkWhatsApp(CONFIG.geral.whatsapp, CONFIG.mensagens.padrao));
  assert.equal(a.target, '_blank');
  assert.equal(a.rel, 'noopener');
});
