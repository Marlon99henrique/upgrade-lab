// Testes do motor de rolagem das estações.
// Rodar da raiz do projeto:  node --test testes/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const SITE = path.join(__dirname, '..', 'site');
const { faixasDe, progressoDe, passoAtivo, painelVisivel, LIMIAR } =
  require(path.join(SITE, 'js', 'estacoes.js'));

const SECOES = [{ topo: 0, altura: 1600 }, { topo: 2000, altura: 800 }];

test('faixasDe: calcula ini e fim de cada estação', () => {
  assert.deepEqual(faixasDe(SECOES, 800), [{ ini: 0, fim: 800 }, { ini: 2000, fim: 2000 }]);
});

test('progressoDe: fica na estação, anda em linha reta e trava nas pontas', () => {
  const f = faixasDe(SECOES, 800);
  assert.equal(progressoDe(0, f), 0);
  assert.equal(progressoDe(800, f), 0);
  assert.equal(progressoDe(1400, f), 0.5);
  assert.equal(progressoDe(2000, f), 1);
  assert.equal(progressoDe(9999, f), 1);
  assert.equal(progressoDe(-50, f), 0);
});

test('progressoDe: medindo de novo após girar o celular, a estação continua a mesma', () => {
  const f = faixasDe(SECOES, 600);
  assert.equal(progressoDe(2000, f), 1);
});

test('passoAtivo: divide a faixa em partes iguais', () => {
  const faixa = { ini: 0, fim: 900 };
  assert.equal(passoAtivo(0, faixa, 3), 0);
  assert.equal(passoAtivo(450, faixa, 3), 1);
  assert.equal(passoAtivo(900, faixa, 3), 2);
});

test('passoAtivo: faixa sem comprimento mostra todos os passos', () => {
  assert.equal(passoAtivo(5, { ini: 5, fim: 5 }, 6), 5);
});

test('painelVisivel: usa o limiar e respeita a interação', () => {
  assert.equal(LIMIAR, 0.35);
  assert.equal(painelVisivel(3.2, 3, false), true);
  assert.equal(painelVisivel(3.5, 3, false), false);
  assert.equal(painelVisivel(5, 3, true), true);
});

test('progressoDe: nunca diminui ao rolar para baixo', () => {
  const f = faixasDe(SECOES, 800);
  let anterior = -Infinity;
  for (let y = 0; y <= 3000; y += 10) {
    const P = progressoDe(y, f);
    assert.ok(P >= anterior, 'P caiu em y=' + y);
    anterior = P;
  }
});
