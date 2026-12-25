/* =====================================================================
   CONFIGURAÇÃO DO SITE
   Tudo o que muda de um cliente para outro e não é texto da página
   fica aqui. Troque os valores entre aspas.
   ===================================================================== */
const CONFIG = {
  // ---------- Modo do site ----------
  // 'prototipo': mostra o conteúdo de exemplo (conversa, números, depoimentos)
  //   e a faixa "Prévia: fotos, textos e depoimentos de exemplo".
  // 'real': todo exemplo some sozinho e fica só o que é verdadeiro.
  // Só troque para 'real' antes de publicar de verdade (com o "sim" do Marlon).
  modo: 'prototipo',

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
    final: 'Olá! Vi o site da Upgrade Lab e quero um orçamento sem compromisso.',
    exemploArquitetura: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de arquitetura.',
    exemploServicos: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de clínica de fisioterapia e pilates.',
    atendimento: 'Olá! Vi o site da Upgrade Lab e quero o atendimento 24h no WhatsApp da minha empresa.',
    automacao: 'Olá! Vi o site da Upgrade Lab e quero uma automação para a minha empresa.',
    valores: 'Olá! Vi o site da Upgrade Lab e quero saber os valores.',
    contato: 'Olá! Vi o site da Upgrade Lab e quero conversar sobre um projeto.',
    // Os seis níveis (Serviços > Sites) e os exemplos de cada um
    exemploMoveis: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de catálogo de móveis.',
    exemploBarbearia: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de site com agendamento.',
    exemploModa: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de loja de roupas.',
    exemploCafe: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de loja virtual.',
    exemploOficina: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de área do cliente.',
    nivel1: 'Olá! Vi o site da Upgrade Lab e quero um site como o do nível 1: Site de apresentação.',
    nivel2: 'Olá! Vi o site da Upgrade Lab e quero um site como o do nível 2: Site com catálogo.',
    nivel3: 'Olá! Vi o site da Upgrade Lab e quero um site como o do nível 3: Catálogo com carrinho.',
    nivel4: 'Olá! Vi o site da Upgrade Lab e quero um site como o do nível 4: Site com agendamento.',
    nivel5: 'Olá! Vi o site da Upgrade Lab e quero um site como o do nível 5: Loja virtual.',
    nivel6: 'Olá! Vi o site da Upgrade Lab e quero um site como o do nível 6: Área do cliente.',
    exemploCatalogo: 'Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de loja virtual de eletrônicos.',
  },

  // ---------- Só para o site da Upgrade Lab ----------
  upgradeLab: {
    mostrarPortfolio: true, // mostra a seção Projetos (trabalhos reais)
  },
};

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') module.exports = CONFIG;
