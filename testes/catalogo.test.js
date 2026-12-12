// Testes do filtro do catálogo (site de exemplo Ondalta).
// Rodar da raiz do projeto:  node --test testes/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const { filtrarProdutos, textoDaContagem } = require(
  path.join(__dirname, '..', 'site', 'exemplos', 'catalogo', 'catalogo.js'));

const PRODUTOS = [
  { id: 'estudio', categoria: 'fones' },
  { id: 'leve', categoria: 'fones' },
  { id: 'mini', categoria: 'caixas' },
  { id: 'pulso', categoria: 'relogios' },
  { id: 'capa', categoria: 'acessorios' },
];

test("filtrarProdutos: 'todas' devolve todos os produtos, na mesma ordem", () => {
  const todos = filtrarProdutos(PRODUTOS, 'todas');
  assert.deepEqual(todos, PRODUTOS);
  assert.notEqual(todos, PRODUTOS, 'devolve uma lista nova, sem mexer na original');
});

test('filtrarProdutos: uma categoria existente devolve só os dela', () => {
  assert.deepEqual(filtrarProdutos(PRODUTOS, 'fones').map((p) => p.id), ['estudio', 'leve']);
  assert.deepEqual(filtrarProdutos(PRODUTOS, 'relogios').map((p) => p.id), ['pulso']);
});

test('filtrarProdutos: uma categoria desconhecida devolve lista vazia', () => {
  assert.deepEqual(filtrarProdutos(PRODUTOS, 'geladeiras'), []);
  assert.deepEqual(filtrarProdutos(PRODUTOS, ''), []);
});

test('filtrarProdutos: lista vazia continua vazia', () => {
  assert.deepEqual(filtrarProdutos([], 'todas'), []);
});

test('textoDaContagem: frase lida pelo leitor de tela', () => {
  assert.equal(textoDaContagem(12, 'todas', 'Todas'), 'Mostrando todos os 12 produtos');
  assert.equal(textoDaContagem(4, 'fones', 'Fones'), 'Mostrando 4 produtos de Fones');
  assert.equal(textoDaContagem(1, 'relogios', 'Relógios'), 'Mostrando 1 produto de Relógios');
});
