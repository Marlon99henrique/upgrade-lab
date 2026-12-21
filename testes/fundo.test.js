// Testes das contas do fundo em vídeo (site/js/fundo.js).
// Rodar da raiz do projeto:  node --test testes/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const F = require(path.join(__dirname, '..', 'site', 'js', 'fundo.js'));

const CAPS = [
  { topo: 0, altura: 2000 },
  { topo: 2000, altura: 3000 },
  { topo: 5000, altura: 2500 },
  { topo: 7500, altura: 4000 }
];
const H = 800;
const perto = (a, b) => Math.abs(a - b) < 1e-9;

test('faixaDoCapitulo: o primeiro começa no topo da página; os outros quando o topo chega ao meio da tela', () => {
  assert.deepEqual(F.faixaDoCapitulo(CAPS[0], H, true), { ini: 0, fim: 1600 });
  assert.deepEqual(F.faixaDoCapitulo(CAPS[1], H, false), { ini: 1600, fim: 4600 });
});

test('progressoNoCapitulo: anda de 0 a 1 e trava nas pontas', () => {
  const f = { ini: 0, fim: 1600 };
  assert.equal(F.progressoNoCapitulo(800, f), 0.5);
  assert.equal(F.progressoNoCapitulo(-10, f), 0);
  assert.equal(F.progressoNoCapitulo(9999, f), 1);
});

test('capituloEm: o capítulo que está no meio da tela', () => {
  assert.equal(F.capituloEm(0, CAPS, H), 0);
  assert.equal(F.capituloEm(1700, CAPS, H), 1);
  assert.equal(F.capituloEm(7200, CAPS, H), 3);
});

test('capituloEm: só a altura da tela mudou (barra do celular), o capítulo continua o mesmo', () => {
  assert.equal(F.capituloEm(1700, CAPS, 740), 1);
});

test('trocaEm: centrada quando o topo do próximo capítulo passa pelo meio da tela', () => {
  assert.deepEqual(F.trocaEm(1600, CAPS, H), { k: 0, t: 0.5 });
  assert.equal(F.trocaEm(1000, CAPS, H), null);
  assert.equal(F.trocaEm(4600, CAPS, H).k, 1);
});

test('pico e zoomDaTroca', () => {
  assert.equal(F.pico(0), 0);
  assert.equal(F.pico(0.5), 1);
  assert.equal(F.zoomDaTroca(0), 1.06);
  assert.ok(perto(F.zoomDaTroca(0.5), 1.24));
  assert.equal(F.zoomDaTroca(1), 1.06);
});

test('quadroMaisPerto: o carregado mais perto; nenhum carregado devolve -1 (aparece o pôster)', () => {
  assert.equal(F.quadroMaisPerto([false, false, true, false], 0), 2);
  assert.equal(F.quadroMaisPerto([true, false, false, true], 1), 3);
  assert.equal(F.quadroMaisPerto([false, false], 0.5), -1);
});

test('ordemDeCarga: o capítulo atual primeiro (entrar por #contato carrega o Núcleo antes)', () => {
  assert.deepEqual(F.ordemDeCarga(0, 4), [0, 1, 2, 3]);
  assert.deepEqual(F.ordemDeCarga(3, 4), [3, 2, 0, 1]);
  assert.deepEqual(F.ordemDeCarga(1, 4), [1, 2, 0, 3]);
});
