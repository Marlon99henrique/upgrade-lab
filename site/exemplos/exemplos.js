/* =====================================================================
   SITES DE EXEMPLO: script compartilhado
   Os botões "Quero um site assim" já vêm com o link completo no HTML
   (funcionam sem JavaScript). Aqui só refazemos os links a partir do
   CONFIG (js/config.js), para que uma troca de número ou de mensagem
   feita lá valha também nos exemplos.
   ===================================================================== */
if (typeof aplicarLinksWhatsApp === 'function') aplicarLinksWhatsApp();

/* Transição de página (Task 11): ao voltar para a Upgrade Lab, o topo
   deste exemplo "vira" a tela de novo. Se a pessoa já desceu e o topo
   saiu da vista, ele fica fora da transição, para não voar de fora da
   tela. Só nos navegadores que têm o evento pageswap. */
if ('onpageswap' in window) {
  window.addEventListener('pageswap', function (evento) {
    if (!evento.viewTransition) return;
    var topo = document.querySelector('[data-transicao]');
    if (!topo) return;
    var r = topo.getBoundingClientRect();
    var foraDaVista = r.bottom <= 0 || r.top >= window.innerHeight;
    if (foraDaVista) topo.style.viewTransitionName = 'none';
    else topo.style.removeProperty('view-transition-name');
  });
}
