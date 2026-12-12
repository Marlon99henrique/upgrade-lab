/* =====================================================================
   CONFIGURAÇÃO DO SITE
   Tudo o que muda de um cliente para outro e não é texto da página
   fica aqui. Troque os valores entre aspas.
   ===================================================================== */
const CONFIG = {
  // ---------- Geral ----------
  geral: {
    nomeEmpresa: 'Upgrade Lab',
    whatsapp: '61981788041', // DDD + número, só os dígitos
    email: '',      // ainda não tem: quando tiver, coloque aqui e no rodapé
    instagram: '',  // ainda não tem
    // Endereço do site. Quando existir domínio próprio, troque aqui e nos
    // lugares listados no LEIAME (canonical, og:url, JSON-LD, sitemap, robots).
    endereco: 'https://marlon99henrique.github.io/upgrade-lab/',
  },

  // ---------- Mensagens que já chegam escritas no WhatsApp ----------
  // O nome de cada mensagem é o valor de data-wa="..." no HTML.
  // Todas começam com "Olá! Vi o site da Upgrade Lab".
  mensagens: {
    padrao: 'Olá! Vi o site da Upgrade Lab e quero saber mais.',
    flutuante: 'Olá! Vi o site da Upgrade Lab e tenho uma dúvida.',
    servicos: 'Olá! Vi o site da Upgrade Lab e quero um site para o meu negócio.',
    assinatura: 'Olá! Vi o site da Upgrade Lab e quero saber os valores da assinatura.',
    simulador: 'Olá! Vi o site da Upgrade Lab e montei uma prévia no simulador. Quero um site assim.',
    final: 'Olá! Vi o site da Upgrade Lab e quero um orçamento sem compromisso.',
    exemploArquitetura: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de arquitetura.',
    exemploServicos: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de clínica de fisioterapia e pilates.',
    exemploCatalogo: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de catálogo de produtos.',
  },

  // ---------- Só para o site da Upgrade Lab ----------
  upgradeLab: {
    mostrarPortfolio: true, // mostra a seção Projetos (trabalhos reais)
  },
};

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') module.exports = CONFIG;
