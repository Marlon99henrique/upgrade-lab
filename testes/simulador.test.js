// Testes do simulador (js/simulador.js). Rodar: node --test testes/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const SITE = path.join(__dirname, '..', 'site');
const { RAMOS, CORES, ESTILOS, estadoDaPrevia, montarMensagemSimulador, resumoDaPrevia } =
  require(path.join(SITE, 'js', 'simulador.js'));

test('RAMOS: cinco ramos na ordem combinada, com subtítulo', () => {
  assert.deepEqual(RAMOS.map((r) => r.id),
    ['restaurante', 'saude', 'reformas', 'comercio', 'escritorio']);
  assert.equal(RAMOS[0].nome, 'Restaurante e lanchonete');
  assert.equal(RAMOS[4].nome, 'Escritório e serviços');
  RAMOS.forEach((r) => assert.ok(r.subtitulo.length > 5));
});

test('CORES e ESTILOS: valores fixados no plano', () => {
  assert.deepEqual(CORES, { azul: '#315EF7', verde: '#0F9D6E', vinho: '#9B2C4A', petroleo: '#0E7490', grafite: '#343A46' });
  assert.deepEqual(ESTILOS, ['claro', 'escuro']);
});

test('estadoDaPrevia: vazio vira "Sua empresa" e usa os primeiros itens', () => {
  const e = estadoDaPrevia({});
  assert.equal(e.titulo, 'Sua empresa');
  assert.equal(e.tema, 'claro');
  assert.equal(e.corDestaque, '#315EF7');
  assert.equal(e.ramoNome, 'Restaurante e lanchonete');
  assert.equal(estadoDaPrevia({ nome: '   ' }).titulo, 'Sua empresa');
});

test('estadoDaPrevia: nome de 60 letras sai com 40 e sem espaços nas pontas', () => {
  assert.equal(estadoDaPrevia({ nome: 'a'.repeat(60) }).titulo.length, 40);
  assert.equal(estadoDaPrevia({ nome: '  Casa Azul  ' }).titulo, 'Casa Azul');
});

test('estadoDaPrevia: ramo, estilo e cor desconhecidos caem no primeiro', () => {
  const e = estadoDaPrevia({ ramo: 'xyz', estilo: 'neon', cor: 'rosa' });
  assert.equal(e.ramoNome, 'Restaurante e lanchonete');
  assert.equal(e.tema, 'claro');
  assert.equal(e.corDestaque, '#315EF7');
});

test('estadoDaPrevia: escolhas válidas são respeitadas', () => {
  const e = estadoDaPrevia({ ramo: 'saude', estilo: 'escuro', cor: 'vinho' });
  assert.equal(e.ramoNome, 'Saúde e estética');
  assert.equal(e.tema, 'escuro');
  assert.equal(e.corDestaque, '#9B2C4A');
});

test('estadoDaPrevia: HTML digitado sai literal; emoji é mantido', () => {
  assert.equal(estadoDaPrevia({ nome: '<img src=x>' }).titulo, '<img src=x>');
  assert.equal(estadoDaPrevia({ nome: 'Café ☕ Bom' }).titulo, 'Café ☕ Bom');
});

test('estadoDaPrevia: corte de 40 não parte um emoji ao meio', () => {
  const t = estadoDaPrevia({ nome: '😀'.repeat(50) }).titulo;
  assert.equal([...t].length, 40);
  assert.ok(!/[\uD800-\uDBFF]$/.test(t));
});

test('montarMensagemSimulador: começa certo e traz o nome da cor, não o hex', () => {
  const m = montarMensagemSimulador({ nome: 'Casa Azul', ramo: 'reformas', estilo: 'escuro', cor: 'petroleo' });
  assert.ok(m.startsWith('Olá! Vi o site da Upgrade Lab'));
  assert.equal(m, 'Olá! Vi o site da Upgrade Lab e montei uma prévia: empresa Casa Azul, ramo Reformas e construção, estilo escuro, cor petroleo. Quero um site assim.');
  assert.ok(!m.includes('#'));
});

test('montarMensagemSimulador: estado inicial', () => {
  const m = montarMensagemSimulador({});
  assert.ok(m.includes('prévia: ramo Restaurante e lanchonete, estilo claro, cor azul.'));
  assert.ok(!m.includes('Sua empresa'));
});

test('mensagem e resumo: nome vazio ou só espaços não vira "empresa Sua empresa"', () => {
  for (const nome of ['', '   ', undefined]) {
    assert.ok(!montarMensagemSimulador({ nome }).includes('empresa'));
    assert.ok(!resumoDaPrevia({ nome }).includes('empresa'));
  }
  assert.ok(resumoDaPrevia({ nome: 'Casa Azul' }).includes('empresa Casa Azul'));
});
