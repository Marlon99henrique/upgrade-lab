// Mostra o link de WhatsApp de cada mensagem do config.js.
// Use depois de mudar o número ou uma mensagem: copie cada link para o
// href="..." do botão com o data-wa correspondente no index.html.
// Rodar da raiz do projeto:  node scripts/mostrar_links.js
const path = require('node:path');
const CONFIG = require(path.join(__dirname, '..', 'site', 'js', 'config.js'));
const { montarLinkWhatsApp } = require(path.join(__dirname, '..', 'site', 'js', 'whatsapp.js'));

for (const [chave, mensagem] of Object.entries(CONFIG.mensagens)) {
  console.log(`data-wa="${chave}"`);
  console.log(`  ${montarLinkWhatsApp(CONFIG.geral.whatsapp, mensagem)}\n`);
}
