/* =====================================================================
   CONTAS DO FUNDO EM VÍDEO
   Contas puras (sem tela, sem página): a partir da rolagem (y), dizem em
   que capítulo a pessoa está, quanto já andou dentro dele, se está numa
   troca de cena e qual quadro mostrar. Quem desenha é o js/fundo-cena.js.
   No navegador vira window.Fundo; no Node, module.exports (para os testes).
   caps = [{topo, altura}] dos capítulos; H = altura da janela.
   ===================================================================== */
(function (raiz) {
  function limitar(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function suave(x) { return x * x * (3 - 2 * x); }

  /** Faixa de rolagem em que o vídeo do capítulo vai do primeiro ao último quadro. */
  function faixaDoCapitulo(cap, H, primeiro) {
    return { ini: primeiro ? 0 : cap.topo - H / 2, fim: cap.topo + cap.altura - H / 2 };
  }

  /** 0 a 1 dentro da faixa. */
  function progressoNoCapitulo(y, faixa) {
    var len = faixa.fim - faixa.ini;
    return len > 0 ? limitar((y - faixa.ini) / len) : 1;
  }

  /** O capítulo que está no meio da tela. */
  function capituloEm(y, caps, H) {
    var meio = y + H / 2, k = 0;
    for (var i = 0; i < caps.length; i++) if (caps[i].topo <= meio) k = i;
    return k;
  }

  /** {k, t} se y está na troca k (do capítulo k para o k+1), com t de 0 a 1; senão null. */
  function trocaEm(y, caps, H, largura) {
    var w = (largura === undefined ? 0.9 : largura) * H;
    for (var k = 0; k < caps.length - 1; k++) {
      var centro = caps[k + 1].topo - H / 2, ini = centro - w / 2;
      if (y >= ini && y <= ini + w) return { k: k, t: (y - ini) / w };
    }
    return null;
  }

  /** 0 nas pontas da troca, 1 no meio. */
  function pico(t) { return Math.sin(Math.PI * t); }

  /** A câmera "entra" na troca e "sai" dela: 1,06 nas pontas, 1,24 no meio. */
  function zoomDaTroca(t) {
    return 1.06 + suave(t < 0.5 ? 2 * t : 2 * (1 - t)) * 0.18;
  }

  /** O índice carregado mais perto de p (0 a 1); -1 se nenhum carregou ainda. */
  function quadroMaisPerto(carregados, p) {
    var n = carregados.length, alvo = Math.round(p * (n - 1));
    for (var d = 0; d < n; d++) {
      if (carregados[alvo - d]) return alvo - d;
      if (carregados[alvo + d]) return alvo + d;
    }
    return -1;
  }

  /** Ordem de carga dos capítulos: o atual, o próximo, o anterior, depois os outros. */
  function ordemDeCarga(atual, total) {
    var ordem = [atual];
    if (atual + 1 < total) ordem.push(atual + 1);
    if (atual - 1 >= 0) ordem.push(atual - 1);
    for (var i = 0; i < total; i++) if (ordem.indexOf(i) < 0) ordem.push(i);
    return ordem;
  }

  var Fundo = {
    faixaDoCapitulo: faixaDoCapitulo,
    progressoNoCapitulo: progressoNoCapitulo,
    capituloEm: capituloEm,
    trocaEm: trocaEm,
    pico: pico,
    zoomDaTroca: zoomDaTroca,
    quadroMaisPerto: quadroMaisPerto,
    ordemDeCarga: ordemDeCarga
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Fundo;
  else raiz.Fundo = Fundo;
})(typeof window !== 'undefined' ? window : this);
