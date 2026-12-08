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
    email: '',      // ainda não tem: quando tiver, coloque aqui e no rodapé
    instagram: '',  // ainda não tem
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
    demo: 'Olá! Vi a conversa de exemplo no site e quero algo assim para o meu negócio.',
    final: 'Olá! Vim pelo site e quero um orçamento sem compromisso.',
  },

  // ---------- Só para o site da Upgrade Lab ----------
  upgradeLab: {
    demoAoVivo: false,       // true quando o robô do WhatsApp estiver pronto
    mostrarPortfolio: true, // true quando tiver o primeiro case real

    // Exemplos que a "máquina" do topo da página repete, um depois do outro:
    // a conversa no WhatsApp, a linha que entra na planilha e o resumo
    // que o dono recebe. São exemplos inventados (empresa e clientes).
    // O PRIMEIRO exemplo também está escrito no index.html (é o que
    // aparece sem JavaScript): se mudar o primeiro aqui, mude lá também.
    // Cada conversa tem 4 mensagens: cliente, atendente, cliente, atendente.
    // Mensagens curtas (até 60 letras) para caber no balão.
    cenarios: [
      {
        hora: '23:14',
        cliente: 'Ana',
        servico: 'Pintura',
        bairro: 'Águas Claras',
        visita: 'Sáb, 9h',
        conversa: [
          { de: 'cliente', texto: 'Boa noite! Vocês fazem pintura de apartamento?' },
          { de: 'ia', texto: 'Fazemos sim! Qual é o bairro e quantos cômodos?' },
          { de: 'cliente', texto: 'Águas Claras, 3 quartos e sala.' },
          { de: 'ia', texto: 'Anotado! A visita pode ser sábado, às 9h?' },
        ],
        resumoHora: '07:00',
        resumo: 'Pedido novo de madrugada: Ana, pintura em Águas Claras. Visita no sábado, às 9h.',
      },
      {
        hora: '06:40',
        cliente: 'Marcos',
        servico: 'Elétrica',
        bairro: 'Taguatinga',
        visita: 'Hoje, 14h',
        conversa: [
          { de: 'cliente', texto: 'Bom dia! A tomada da cozinha parou. Vocês atendem?' },
          { de: 'ia', texto: 'Atendemos sim! Em qual bairro você está?' },
          { de: 'cliente', texto: 'Taguatinga Norte.' },
          { de: 'ia', texto: 'Tenho um horário hoje, às 14h. Posso marcar?' },
        ],
        resumoHora: '07:00',
        resumo: 'Pedido novo antes do expediente: Marcos, elétrica em Taguatinga. Visita hoje, às 14h.',
      },
      {
        hora: '12:52',
        cliente: 'Júlia',
        servico: 'Gesso',
        bairro: 'Sudoeste',
        visita: 'Qua, 10h',
        conversa: [
          { de: 'cliente', texto: 'Oi! Vocês fazem forro de gesso?' },
          { de: 'ia', texto: 'Fazemos! Posso marcar uma visita para medir?' },
          { de: 'cliente', texto: 'Pode sim. Moro no Sudoeste.' },
          { de: 'ia', texto: 'Combinado: quarta-feira, às 10h. Até lá!' },
        ],
        resumoHora: '18:00',
        resumo: 'Pedido novo na hora do almoço: Júlia, gesso no Sudoeste. Visita na quarta, às 10h.',
      },
    ],
  },
};

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') module.exports = CONFIG;
