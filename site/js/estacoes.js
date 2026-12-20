/* =====================================================================
   MOTOR DE ROLAGEM DAS ESTAÇÕES
   Contas puras (sem DOM): transformam a posição da rolagem (y) em P,
   o número da estação onde a câmera está (0 a 10, com fração no meio
   do caminho). No navegador vira window.Estacoes; no Node, module.exports.
   ===================================================================== */
(function (raiz) {
  // Um painel só aparece quando a câmera está a menos disto da estação.
  var LIMIAR = 0.35;

  /**
   * Faixa de rolagem em que cada estação fica "estacionada".
   * medidas: [{topo, altura}] de cada seção (topo = posição na página).
   * ini = topo (o topo da seção chega ao topo da janela).
   * fim = max(ini, topo + altura - alturaJanela) (o fim da seção chega ao fim da janela).
   * Chamar de novo quando a janela mudar de tamanho.
   */
  function faixasDe(medidas, alturaJanela) {
    return medidas.map(function (m) {
      var ini = m.topo;
      return { ini: ini, fim: Math.max(ini, m.topo + m.altura - alturaJanela) };
    });
  }

  /**
   * P (0 a faixas.length-1) para a rolagem y.
   * Dentro da faixa k: exatamente k. Entre duas faixas: reta de k até k+1.
   * Antes da primeira: 0. Depois da última: a última estação.
   */
  function progressoDe(y, faixas) {
    var ultima = faixas.length - 1;
    if (ultima < 0) return 0;
    if (y <= faixas[0].fim) return 0;
    for (var k = 0; k < ultima; k++) {
      var atual = faixas[k];
      var proxima = faixas[k + 1];
      if (y <= atual.fim) return k;
      if (y < proxima.ini) {
        return k + (y - atual.fim) / (proxima.ini - atual.fim);
      }
      if (y <= proxima.fim) return k + 1;
    }
    return ultima;
  }

  /**
   * Passo interno ativo (0 a total-1): divide [ini, fim] em partes iguais.
   * Faixa sem comprimento devolve o último passo, para mostrar todos.
   */
  function passoAtivo(y, faixa, total) {
    var comprimento = faixa.fim - faixa.ini;
    if (comprimento <= 0) return total - 1;
    var passo = Math.floor(((y - faixa.ini) / comprimento) * total);
    return Math.min(total - 1, Math.max(0, passo));
  }

  /** O painel da estação k aparece perto dela, ou sempre enquanto a pessoa interage. */
  function painelVisivel(P, k, interagindo) {
    return interagindo || Math.abs(P - k) < LIMIAR;
  }

  var Estacoes = {
    LIMIAR: LIMIAR,
    faixasDe: faixasDe,
    progressoDe: progressoDe,
    passoAtivo: passoAtivo,
    painelVisivel: painelVisivel
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Estacoes;
  else raiz.Estacoes = Estacoes;
})(typeof window !== 'undefined' ? window : this);
