const test = require('node:test');
const assert = require('node:assert');
const { juntar, mensagemDoPedido, contarItens, INDICACOES } = require('../site/exemplos/catalogo/pedido.js');

test('juntar usa vírgula e "e"', () => {
  assert.strictEqual(juntar(['a']), 'a');
  assert.strictEqual(juntar(['a', 'b']), 'a e b');
  assert.strictEqual(juntar(['a', 'b', 'c']), 'a, b e c');
});

test('a mensagem começa como todas e lista o pedido', () => {
  assert.strictEqual(mensagemDoPedido([{ nome: 'Fone Brasa', quantidade: 1 }, { nome: 'Caixa Mini', quantidade: 2 }]),
    'Olá! Vi o site da Ondalta e quero pedir: 1 Fone Brasa e 2 Caixa Mini.');
});

test('contagem no singular e no plural', () => {
  assert.deepStrictEqual([0, 1, 2].map(contarItens), ['vazio', '1 item', '2 itens']);
});

test('cada resposta da ajuda indica um produto diferente', () => {
  const ids = Object.values(INDICACOES).map(([id]) => id);
  assert.strictEqual(new Set(ids).size, 6);
});
