# Demonstração chatbot × agente de IA (aba Atendimento 24h)

Aprovado pelo Marlon em 2026-12-22.

## Por quê
O dono do negócio precisa sentir a diferença entre chatbot e agente de IA em poucos segundos, sem ler lista, e saber qual pedir.

## O que é
Na aba "02 Atendimento 24h" da seção Serviços (`#atendimento`), a conversinha parada do topo dá lugar a dois celulares lado a lado (empilhados no celular), acima dos cartões Chatbot / Agente de IA, que ficam como estão.

- **Chatbot (clicável):** mensagem "Olá! Bem-vindo à Clínica Prumo. Escolha uma opção:" e 4 botões. Cada toque mostra a pergunta do cliente e a resposta pronta na hora; o menu continua embaixo.
  1. Horários: "Atendemos de segunda a sexta, das 7h às 20h, e sábado, das 8h às 13h."
  2. Endereço: "Rua das Palmeiras, 120, sala 3. Tem estacionamento na frente."
  3. Agendar avaliação: "Para agendar, envie o seu nome e o melhor dia. A equipe confirma em breve."
  4. Falar com atendente: "Certo! Um atendente vai continuar a conversa com você."
- **Agente de IA (conversa pronta, parada):** os 4 balões aprovados (dor nas costas, só sábado → avaliação, 9h ou 11h → marcado, lembrete na sexta).
- Legendas: "Você escolhe no menu, uma coisa por vez" / "Entende a mensagem inteira e resolve de uma vez".

## Regras
- Sem preço. Exemplo fictício (Clínica Prumo), coberto pela nota "A conversa é um exemplo...".
- Sem JavaScript: o chatbot já mostra a resposta de "Horários"; os botões não fazem nada.
- Reduzir movimento: respostas aparecem sem animação.
- Voz "nós" no texto da seção.
- Mexer só na aba Atendimento.

## Abordagens
- **Escolhida:** respostas escritas no HTML + script pequeno (`js/servicos-abas.js` ou um novo), como a conversa do topo. Leve e editável.
- Descartada: IA de verdade (custo por clique, servidor, risco de resposta errada/preço).
- Descartada: vídeo/GIF (pesado, não clicável, difícil de editar).

## Fica para o construtor
Visual dos celulares (seguir `.ms--zap` / `.mini-chat`), altura máxima com rolagem interna no chatbot, teste em `testes/test_site.py`.
