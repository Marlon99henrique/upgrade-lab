/* =====================================================================
   FUNÇÕES DO WHATSAPP
   Montam o link wa.me e a mensagem do formulário. As funções de texto
   não mexem na página. Só aplicarLinksWhatsApp mexe no DOM: troca o href
   de todo a[data-wa] usando o CONFIG (o main.js e os sites de exemplo
   chamam).
   ===================================================================== */

/**
 * Deixa o número no formato que o wa.me entende: 55 + DDD + número.
 * '(61) 99999-9999' -> '5561999999999'
 * Se o número não tiver dígitos (ex.: '[NUMERO]'), devolve '55[NUMERO]'
 * para o placeholder continuar visível e fácil de achar.
 */
function limparNumero(numero) {
  let digitos = String(numero).replace(/\D/g, '');
  if (digitos === '') return '55' + numero;
  // DDD no formato antigo, com zero na frente: (061) -> 61
  if (digitos.startsWith('0')) digitos = digitos.slice(1);
  // 12 ou 13 dígitos começando com 55: o código do Brasil já está lá.
  if (digitos.startsWith('55') && digitos.length >= 12) return digitos;
  return '55' + digitos;
}

/** Link que abre o WhatsApp com a mensagem já escrita. */
function montarLinkWhatsApp(numero, mensagem) {
  return 'https://wa.me/' + limparNumero(numero) + '?text=' + encodeURIComponent(mensagem);
}

/**
 * Monta a mensagem do formulário de contato.
 * Devolve null se faltar o nome ou o tipo de negócio.
 */
function montarMensagemFormulario({ nome = '', negocio = '', precisa = '' }) {
  nome = nome.trim();
  negocio = negocio.trim();
  precisa = precisa.trim();
  if (!nome || !negocio) return null;
  // Se a pessoa já terminou com ponto, não repete o ponto.
  const fimEmpresa = /[.!?]$/.test(negocio) ? '' : '.';
  let mensagem = `Olá! Vi o site da Upgrade Lab. Meu nome é ${nome}. Minha empresa: ${negocio}${fimEmpresa}`;
  if (precisa) mensagem += ` O que preciso no site: ${precisa}`;
  return mensagem;
}

/**
 * Prévia da mensagem, em pedaços, enquanto a pessoa preenche o formulário.
 * Juntando os pedaços, sai a mesma mensagem de montarMensagemFormulario.
 * Campo ainda vazio vira um pedaço { texto: 'seu nome', vazio: true },
 * que a página mostra apagadinho, só para indicar onde o nome vai entrar.
 */
function partesDaPrevia({ nome = '', negocio = '', precisa = '' }) {
  nome = nome.trim();
  negocio = negocio.trim();
  precisa = precisa.trim();
  const partes = [{ texto: 'Olá! Vi o site da Upgrade Lab. Meu nome é ' }];
  partes.push(nome ? { texto: nome } : { texto: 'seu nome', vazio: true });
  partes.push({ texto: '. Minha empresa: ' });
  partes.push(negocio ? { texto: negocio } : { texto: 'sua empresa', vazio: true });
  // Mesmo cuidado da mensagem: se a pessoa já terminou com ponto, não repete.
  if (!negocio || !/[.!?]$/.test(negocio)) partes.push({ texto: '.' });
  if (precisa) partes.push({ texto: ' O que preciso no site: ' + precisa });
  return partes;
}

/**
 * Troca o href de todo a[data-wa] dentro de `raiz` pelo link montado com
 * CONFIG (número e mensagem). Chave sem mensagem usa a mensagem "padrao".
 */
function aplicarLinksWhatsApp(raiz = document) {
  raiz.querySelectorAll('a[data-wa]').forEach((link) => {
    const mensagem = CONFIG.mensagens[link.dataset.wa] || CONFIG.mensagens.padrao;
    link.href = montarLinkWhatsApp(CONFIG.geral.whatsapp, mensagem);
    link.target = '_blank';
    link.rel = 'noopener';
  });
}

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') {
  module.exports = { limparNumero, montarLinkWhatsApp, montarMensagemFormulario, partesDaPrevia, aplicarLinksWhatsApp };
}
