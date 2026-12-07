/* =====================================================================
   CONFIGURAÇÃO DO SITE
   Tudo o que muda de um cliente para outro e não é texto da página
   fica aqui. Troque os valores entre aspas.
   ===================================================================== */
const CONFIG = {
  // ---------- Geral: vale para qualquer site (troque para o cliente) ----------
  geral: {
    nomeEmpresa: 'Upgrade Lab',
    whatsapp: '61981788041', // DDD + número, só os dígitos. Ex.: '61999999999'
    email: '[EMAIL]',
    instagram: '[INSTAGRAM]',
  },

  // ---------- Mensagens que já chegam escritas no WhatsApp ----------
  // O nome de cada mensagem é o valor de data-wa="..." no index.html.
  mensagens: {
    padrao: 'Olá! Vim pelo site da Upgrade Lab e quero saber mais.',
    hero: 'Olá! Vim pelo site e quero levar a minha empresa para o próximo nível.',
    flutuante: 'Olá! Vim pelo site da Upgrade Lab e tenho uma dúvida.',
    sites: 'Olá! Vim pelo site e quero saber sobre um site para o meu negócio.',
    automacoes: 'Olá! Vim pelo site e quero automatizar uma tarefa da minha empresa.',
    whatsappIA: 'Olá! Vim pelo site e quero saber sobre o atendimento automático no WhatsApp.',
    pacote: 'Olá! Vim pelo site e quero saber sobre os três serviços: site, atendente de IA e automações.',
    demo: 'Olá! Vi a conversa de exemplo no site e quero algo assim para o meu negócio.',
    final: 'Olá! Vim pelo site e quero um orçamento sem compromisso.',
  },

  // ---------- Só para o site da Upgrade Lab ----------
  upgradeLab: {
    demoAoVivo: false,       // true quando o robô do WhatsApp estiver pronto
    mostrarPortfolio: false, // true quando tiver o primeiro case real
  },
};

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') module.exports = CONFIG;
