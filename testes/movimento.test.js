// Testes das contas do movimento (js/movimento.js). Rodar: node --test testes/
// Só as funções que calculam; a parte que mexe na página é conferida
// pelo scripts/conferir.py, no navegador.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const SITE = path.join(__dirname, '..', 'site');
const { TEMPOS, fimDaMontagem, inclinacao, deslocamentoDaAncora, comprimentoNaTela, deveMontar } =
  require(path.join(SITE, 'js', 'movimento.js'));

const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('TEMPOS: linha do tempo do computador igual à direção de arte', () => {
  const l = TEMPOS.largo;
  assert.deepEqual(l.atrasos, { computador: 0, navegador: 0.15, celular: 0.30 });
  assert.deepEqual(l.fases.rascunho, { inicio: 0, dura: 0.50 });
  assert.deepEqual(l.fases.blocos, { inicio: 0.35, dura: 0.55, cada: 0.40, intervalo: 0.05 });
  assert.deepEqual(l.fases.cores, { inicio: 0.80, dura: 0.45 });
  assert.deepEqual(l.fases.conteudo, { inicio: 1.15, dura: 0.65 });
  // Cada bloco 0,40 s com intervalo 0,05 s, até 4 blocos: 0,55 s.
  perto(l.fases.blocos.cada + 3 * l.fases.blocos.intervalo, l.fases.blocos.dura);
});

test('TEMPOS: linha do tempo do celular (até 599 px)', () => {
  const e = TEMPOS.estreito;
  assert.deepEqual(e.atrasos, { computador: 0, celular: 0.15 });
  assert.deepEqual(e.fases.rascunho, { inicio: 0, dura: 0.35 });
  assert.equal(e.fases.blocos.inicio, 0.25);
  assert.equal(e.fases.blocos.dura, 0.40);
  perto(e.fases.blocos.cada + 3 * e.fases.blocos.intervalo, e.fases.blocos.dura);
  assert.deepEqual(e.fases.cores, { inicio: 0.55, dura: 0.30 });
  assert.deepEqual(e.fases.conteudo, { inicio: 0.80, dura: 0.50 });
});

test('fimDaMontagem: 2,10 s no computador e 1,45 s no celular', () => {
  perto(fimDaMontagem(TEMPOS.largo), 2.10);
  perto(fimDaMontagem(TEMPOS.estreito), 1.45);
  // Começa 150 ms depois do DOMContentLoaded: tudo pronto antes de ~2,5 s.
  assert.ok(TEMPOS.espera + fimDaMontagem(TEMPOS.largo) <= 2.5);
});

test('inclinacao: no máximo 4° em Y e 3° em X, e zero no centro', () => {
  assert.deepEqual(inclinacao(0, 0), { rotationY: 0, rotationX: 0 });
  const canto = inclinacao(1, 1);
  assert.equal(canto.rotationY, 4);
  assert.equal(canto.rotationX, -3);
  const fora = inclinacao(-5, -5);
  assert.equal(fora.rotationY, -4);
  assert.equal(fora.rotationX, 3);
  const meio = inclinacao(0.5, 0);
  assert.equal(meio.rotationY, 2);
});

test('deslocamentoDaAncora: para abaixo do cabeçalho, com a mesma folga do CSS', () => {
  // section[id] { scroll-margin-top: calc(var(--altura-cabecalho) + 16px) }
  assert.equal(deslocamentoDaAncora('72px'), -88);
  assert.equal(deslocamentoDaAncora(' 64px'), -80);
  assert.equal(deslocamentoDaAncora(''), -88);       // sem a variável: 72 px
  assert.equal(deslocamentoDaAncora('abc'), -88);
});

test('comprimentoNaTela: soma os trechos entre os pontos', () => {
  assert.equal(comprimentoNaTela([]), 0);
  assert.equal(comprimentoNaTela([{ x: 0, y: 0 }]), 0);
  assert.equal(comprimentoNaTela([{ x: 0, y: 0 }, { x: 3, y: 4 }, { x: 3, y: 10 }]), 11);
});

test('deveMontar: só monta se ainda não montou e se a página não foi pintada pronta', () => {
  // Ainda não pintou (sem medida): monta.
  assert.equal(deveMontar(null, 200, false), true);
  assert.equal(deveMontar(undefined, 200, false), true);
  // Pintou há pouco (até 150 ms): monta.
  assert.equal(deveMontar(180, 200, false), true);
  assert.equal(deveMontar(50, 200, false), true);
  // Pintou faz tempo (internet lenta): as telas prontas já apareceram, não monta.
  assert.equal(deveMontar(400, 551, false), false);
  assert.equal(deveMontar(1000, 3000, false), false);
  // Já montou nesta aba: nunca monta de novo.
  assert.equal(deveMontar(null, 200, true), false);
  assert.equal(deveMontar(180, 200, true), false);
});

// ---------- Task 12: Como funciona e vitrine 3D ----------
const mv = require(path.join(SITE, 'js', 'movimento.js'));

test('COMO_FUNCIONA: 6 estados, 0,4 s por troca, presa só a partir de 900 px', () => {
  const c = mv.COMO_FUNCIONA;
  assert.deepEqual(c.estados, ['rascunho', 'cores', 'conteudo', 'pronto', 'no-ar', 'cuidado']);
  assert.equal(c.troca, 0.4);
  assert.equal(c.largo, '(min-width: 900px)');
  // A linha que decide a etapa ativa fica no meio da tela (fração da altura).
  assert.ok(c.linha > 0.3 && c.linha < 0.7);
});

test('estadosDasEtapas: 5 na página inicial, 6 no site anterior, outro número não anima', () => {
  assert.deepEqual(mv.estadosDasEtapas(5), ['rascunho', 'conteudo', 'pronto', 'no-ar', 'cuidado']);
  assert.equal(mv.estadosDasEtapas(6).length, 6);
  assert.equal(mv.estadosDasEtapas(4), null);
});
test('etapaAtiva: a última etapa cujo topo passou da linha; antes, a primeira', () => {
  const { etapaAtiva } = mv;
  // topos das etapas, em px a partir do alto da tela; linha em 400 px.
  assert.equal(etapaAtiva([500, 700, 900], 400), 0);     // nenhuma passou: a primeira
  assert.equal(etapaAtiva([400, 600, 800], 400), 0);     // encostou: conta
  assert.equal(etapaAtiva([100, 399, 800], 400), 1);
  assert.equal(etapaAtiva([-900, -700, -500], 400), 2);  // todas passaram: a última
  assert.equal(etapaAtiva([], 400), -1);                 // sem etapas
  // O fim da lista já está na tela: a última é a ativa (tela alta).
  assert.equal(etapaAtiva([-900, -500, 541], 540, true), 2);
  assert.equal(etapaAtiva([-900, -500, 541], 540, false), 1);
  assert.equal(etapaAtiva([], 540, true), -1);
});

test('VITRINE: gira de -12° a 12° em Y e de 6° a 0° em X, scrub 1', () => {
  const v = mv.VITRINE;
  assert.deepEqual(v.giroY, [-12, 12]);
  assert.deepEqual(v.giroX, [6, 0]);
  assert.equal(v.scrub, 1);
  for (const g of [...v.giroY, ...v.giroX]) assert.ok(Math.abs(g) <= 12);
});

test('larguraGirada: a tela girada nunca passa da largura que ela tem', () => {
  const { larguraGirada, VITRINE } = mv;
  // Uma tela de 280 px (celular de 320 px), girada 12° com a perspectiva da vitrine.
  const l = larguraGirada(280, 12, VITRINE.perspectiva);
  assert.ok(l > 280 && l < 280 + 2 * 20, `${l}`); // cresce menos que a margem de 20 px
  assert.equal(Math.round(larguraGirada(280, 0, VITRINE.perspectiva)), 280);
  // O giro da vitrine é calculado para caber: a sobra de cada lado é pequena.
  assert.ok((larguraGirada(1200, 12, VITRINE.perspectiva) - 1200) / 2 < 83);
});
