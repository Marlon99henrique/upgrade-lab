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
} = require(path.join(SITE, 'js', 'whatsapp.js'));
const CONFIG = require(path.join(SITE, 'js', 'config.js'));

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
    'Olá! Meu nome é Ana. Minha empresa: clínica odontológica.'
  );
});

test('montarMensagemFormulario: com "precisa", conta o que toma o tempo', () => {
  assert.equal(
    montarMensagemFormulario({ nome: 'Ana', negocio: 'clínica odontológica', precisa: ' demoro para confirmar consultas no WhatsApp ' }),
    'Olá! Meu nome é Ana. Minha empresa: clínica odontológica. O que está tomando o meu tempo: demoro para confirmar consultas no WhatsApp'
  );
});

test('montarMensagemFormulario: não repete o ponto se a pessoa já digitou', () => {
  assert.equal(
    montarMensagemFormulario({ nome: 'Ana', negocio: 'Reforlar.', precisa: '' }),
    'Olá! Meu nome é Ana. Minha empresa: Reforlar.'
  );
});

test('montarMensagemFormulario: nome só com espaços é recusado', () => {
  assert.equal(montarMensagemFormulario({ nome: '   ', negocio: 'x', precisa: '' }), null);
});

test('montarMensagemFormulario: negócio vazio é recusado', () => {
  assert.equal(montarMensagemFormulario({ nome: 'Ana', negocio: '', precisa: '' }), null);
});

test('CONFIG tem as partes geral, mensagens e upgradeLab', () => {
  // Confere a FORMA do config, não os valores: assim o teste continua
  // passando depois que você coloca o seu número e liga as chaves.
  assert.equal(typeof CONFIG.geral.nomeEmpresa, 'string');
  assert.ok(String(CONFIG.geral.whatsapp).trim().length > 0, 'número do WhatsApp vazio');
  assert.equal(typeof CONFIG.upgradeLab.demoAoVivo, 'boolean');
  assert.equal(typeof CONFIG.upgradeLab.mostrarPortfolio, 'boolean');
  for (const chave of ['padrao', 'hero', 'flutuante', 'sites', 'automacoes', 'whatsappIA', 'demo', 'final']) {
    assert.equal(typeof CONFIG.mensagens[chave], 'string', chave);
    assert.ok(CONFIG.mensagens[chave].length > 10, chave);
  }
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
  assert.equal(juntar(partes), 'Olá! Meu nome é seu nome. Minha empresa: sua empresa.');
});

test('partesDaPrevia: o que a pessoa digita fica num pedaço só (nunca vira HTML)', () => {
  const partes = partesDaPrevia({ nome: '<b>Ana</b>', negocio: 'x', precisa: '' });
  assert.ok(partes.some((p) => p.texto === '<b>Ana</b>' && !p.vazio));
});

// ---------- Exemplos da máquina da primeira tela ----------
test('CONFIG.upgradeLab.cenarios: pelo menos 3 exemplos completos', () => {
  const cenarios = CONFIG.upgradeLab.cenarios;
  assert.ok(Array.isArray(cenarios) && cenarios.length >= 3);
  for (const c of cenarios) {
    for (const campo of ['hora', 'cliente', 'servico', 'bairro', 'visita', 'resumoHora', 'resumo']) {
      assert.equal(typeof c[campo], 'string', campo);
      assert.ok(c[campo].trim().length > 0, campo);
    }
    assert.match(c.hora, /^\d\d:\d\d$/);
    assert.equal(c.conversa.length, 4, 'quatro mensagens cabem na tela do exemplo');
    c.conversa.forEach((m, i) => {
      assert.equal(m.de, i % 2 === 0 ? 'cliente' : 'ia', 'cliente e atendente se alternam');
      assert.ok(m.texto.length <= 60, 'mensagem curta: ' + m.texto);
    });
  }
});

test('o primeiro exemplo da máquina é o que aparece parado no HTML (sem JavaScript)', () => {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const c = CONFIG.upgradeLab.cenarios[0];
  for (const m of c.conversa) assert.ok(html.includes(m.texto), 'falta no HTML: ' + m.texto);
  assert.ok(html.includes(c.resumo), 'falta no HTML: ' + c.resumo);
  assert.ok(html.includes('<td>' + c.cliente + '</td>'), 'falta a linha da planilha no HTML');
});
