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
  aplicarLinksWhatsApp,
} = require(path.join(SITE, 'js', 'whatsapp.js'));
const CONFIG = require(path.join(SITE, 'js', 'config.js'));
const CHAVES = ['padrao', 'flutuante', 'servicos', 'assinatura', 'final',
  'exemploArquitetura', 'exemploServicos', 'exemploCatalogo',
  'exemploMoveis', 'exemploBarbearia', 'exemploModa', 'exemploCafe', 'exemploOficina',
  'nivel1', 'nivel2', 'nivel3', 'nivel4', 'nivel5', 'nivel6',
  'atendimento', 'automacao', 'valores', 'contato'];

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

test('montarMensagemFormulario: com "precisa", conta o que precisa', () => {
  assert.equal(
    montarMensagemFormulario({ nome: 'Ana', negocio: 'clínica odontológica', precisa: ' demoro para confirmar consultas no WhatsApp ' }),
    'Olá! Vi o site da Upgrade Lab. Meu nome é Ana. Minha empresa: clínica odontológica. O que preciso: demoro para confirmar consultas no WhatsApp'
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
  const arquivo = path.join(SITE, 'prototipos', 'site-anterior', 'index.html');
  if (!fs.existsSync(arquivo)) return; // index.html chega na Task 3
  const html = fs.readFileSync(arquivo, 'utf8');
  const chaves = [...html.matchAll(/data-wa="(\w+)"/g)].map((m) => m[1]);
  for (const chave of chaves) {
    assert.ok(chave in CONFIG.mensagens, `mensagem faltando no config.js: ${chave}`);
  }
});

test('o href de reserva de cada data-wa é igual ao link que o JS monta', () => {
  const arquivo = path.join(SITE, 'prototipos', 'site-anterior', 'index.html');
  if (!fs.existsSync(arquivo)) return;
  const html = fs.readFileSync(arquivo, 'utf8');
  const tags = [...html.matchAll(/<a\b[^>]*data-wa="(\w+)"[^>]*>/g)];
  assert.ok(tags.length > 0);
  for (const [tag, chave] of tags) {
    const href = tag.match(/href="([^"]*)"/)[1].replace(/&amp;/g, '&');
    assert.equal(href, montarLinkWhatsApp(CONFIG.geral.whatsapp, CONFIG.mensagens[chave]), chave);
  }
});

test('montarMensagemFormulario: HTML digitado sai literal; o link codifica', () => {
  const m = montarMensagemFormulario({ nome: '<b>Ana</b>', negocio: 'x', precisa: '' });
  assert.ok(m.includes('<b>Ana</b>'));
  assert.ok(montarLinkWhatsApp('61981788041', m).includes(encodeURIComponent('<b>Ana</b>')));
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

test('CONFIG.modo começa em "prototipo"', () => {
  assert.equal(CONFIG.modo, 'prototipo');
});

test('montarMensagemFormulario: o serviço escolhido entra na mensagem', () => {
  const m = montarMensagemFormulario({ nome: 'Ana', servico: 'Automação', precisa: 'planilha & pedidos #2 ✅' });
  assert.ok(m.startsWith('Olá! Vi o site da Upgrade Lab'));
  assert.ok(m.includes('Automação'));
  assert.ok(m.includes('planilha & pedidos #2 ✅'));
});

test('montarLinkWhatsApp: & e # da mensagem do formulário saem codificados e voltam iguais', () => {
  const m = montarMensagemFormulario({ nome: 'Ana', servico: 'Automação', precisa: 'planilha & pedidos #2 ✅' });
  const link = montarLinkWhatsApp('61981788041', m);
  assert.ok(link.includes('%26'));
  assert.ok(link.includes('%23'));
  assert.equal(decodeURIComponent(link.split('?text=')[1]), m);
});

test('montarMensagemFormulario: com servico informado e tudo vazio, ainda devolve a mensagem', () => {
  const m = montarMensagemFormulario({ nome: '', negocio: '', servico: '', precisa: '' });
  assert.ok(m.length > 0);
  assert.ok(m.startsWith('Olá! Vi o site da Upgrade Lab'));
  assert.ok(!m.includes('undefined'));
  assert.ok(!m.includes('\n\n\n'));
});

test('montarMensagemFormulario: campos vazios não deixam buracos', () => {
  const m = montarMensagemFormulario({ nome: 'Ana', servico: 'uma automação' });
  assert.equal(m, 'Olá! Vi o site da Upgrade Lab e quero conversar sobre uma automação. Meu nome é Ana.');
});
