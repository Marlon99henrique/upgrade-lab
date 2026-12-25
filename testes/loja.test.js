// Testes da loja virtual de exemplo (Ondalta).
const test = require('node:test');
const assert = require('node:assert');
const { reais, fazerConta, contarItens, INDICACOES } = require('../site/exemplos/catalogo/loja.js');

test('reais usa ponto no milhar e só mostra centavos quando tem', () => {
  assert.deepStrictEqual([0, 81, 157.5, 1234, 1234567].map(reais),
    ['R$ 0', 'R$ 81', 'R$ 157,50', 'R$ 1.234', 'R$ 1.234.567']);
});

test('a conta soma os produtos e a entrega', () => {
  const itens = [{ preco: 378, quantidade: 1 }, { preco: 60, quantidade: 2 }]; // 498
  assert.deepStrictEqual(fazerConta(itens, 'normal'), { produtos: 498, frete: 18, total: 516 });
  assert.deepStrictEqual(fazerConta(itens, 'rapida'), { produtos: 498, frete: 36, total: 534 });
  assert.deepStrictEqual(fazerConta(itens, 'loja'), { produtos: 498, frete: 0, total: 498 });
});

test('a partir de R$ 500 só a entrega normal sai de graça', () => {
  const itens = [{ preco: 250, quantidade: 2 }];
  assert.strictEqual(fazerConta(itens, 'normal').total, 500);
  assert.strictEqual(fazerConta(itens, 'rapida').total, 536);
});

test('contagem no singular e no plural', () => {
  assert.deepStrictEqual([0, 1, 2].map(contarItens), ['vazio', '1 item', '2 itens']);
});

test('cada resposta da ajuda indica um produto diferente', () => {
  const ids = Object.values(INDICACOES).map(([id]) => id);
  assert.strictEqual(new Set(ids).size, 6);
});
