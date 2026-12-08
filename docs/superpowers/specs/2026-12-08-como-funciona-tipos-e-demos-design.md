# "Como funciona" com tipos e demonstrações — desenho

Data: 2026-12-08
Arquivos: `site/index.html`, `site/css/estilo.css`, `site/js/main.js`

## Por que

O Marlon achou a seção "Como funciona" simples demais: hoje cada aba só mostra a escada de 4 degraus em texto. Ele quer que ela mostre **o que** cada serviço pode ser, com demonstrações que o visitante usa, no mesmo espírito das demonstrações dos cartões de "O que a Upgrade Lab faz".

Ele também quer mostrar que vende mais de um tipo de cada coisa: tipos de site, dois tipos de atendimento no WhatsApp e vários exemplos de automação.

## Objetivos

- Em cada aba de "Como funciona", acima da escada, uma fileira de botões com os tipos do serviço. Clicar num tipo troca a demonstração que aparece logo abaixo.
- **Site profissional:** 3 tipos — Página única, Site institucional, Catálogo / vitrine.
- **Atendimento 24h no WhatsApp:** 2 tipos — Chatbot de mensagens automáticas, Agente de IA.
- **Automações sob medida:** 4 exemplos — Notas fiscais → planilha, Relatório que se monta sozinho, Aviso de cobrança automático, Pedido do formulário → cadastro. Abaixo deles, a frase "E qualquer outra tarefa repetida da sua empresa."
- A escada (Conversa → Testado → Validado → Melhorado) continua igual, abaixo dos tipos.
- Tirar do site toda menção a "plataforma oficial".
- Renomear o serviço "Atendente de IA 24h no WhatsApp" para "Atendimento 24h no WhatsApp".

## Não objetivos

- Loja virtual (pagamento no site). O Marlon não vai vender: "só faço o que vou conseguir entregar".
- Preços. Nenhum preço aparece no site.
- Mudar o visual (cores, fontes, fundo). O padrão visual atual fica.
- Mexer nos cartões de "O que a Upgrade Lab faz" além do nome do serviço do WhatsApp.

## Antiobjetivos (o que faria isso dar errado mesmo funcionando)

- Citar qualquer plataforma de WhatsApp (oficial ou não). O Marlon ainda não escolheu qual vai usar.
- Prometer algo que ele não entrega (loja virtual, pagamento online, integração com um sistema específico pelo nome).
- Frases genéricas de "venda de pacote". O tom é profissional e direto.
- Aba tão comprida que esconda a escada, que repete o slogan "Testado, validado, melhorado."
- Demonstração que trava o celular ou que não funciona sem JavaScript (sem JS, o conteúdo tem que aparecer parado e legível).

## Abordagens consideradas

- **A — Tipos dentro de cada aba, acima da escada (escolhida pelo Marlon).** Mantém a escada e o slogan, aproveita as abas que já separam os serviços. Custo: abas mais compridas.
- B — Tipos no lugar da escada. Rejeitada: perde o "Testado, validado, melhorado".
- C — Tipos nos cartões de "O que a Upgrade Lab faz", "Como funciona" sem mudança. Rejeitada: o Marlon apontou "Como funciona" como a parte simples demais.

## Como fica cada aba

Estrutura de uma aba (vale para as 3):

```
[Site profissional] [Atendimento 24h no WhatsApp] [Automações sob medida]   ← abas que já existem

Título da aba
[Tipo 1] [Tipo 2] [Tipo 3]          ← botões novos (um marcado)
┌───────────────────────────────┬──────────────────────────┐
│ Nome do tipo                   │                          │
│ Para quem é (1 frase)          │   demonstração do tipo   │
│ 2–3 itens com visto verde      │                          │
└───────────────────────────────┴──────────────────────────┘
(só na aba Automações) E qualquer outra tarefa repetida da sua empresa.

Conversa → Testado → Validado → Melhorado   ← escada que já existe, sem mudança
```

No celular, o texto do tipo fica em cima e a demonstração embaixo. Os botões de tipo quebram em linhas se não couberem.

### Site profissional

| Tipo | Para quem | Demonstração |
|---|---|---|
| Página única | quem quer ser achado no Google e receber contato no WhatsApp | uma página de exemplo que rola sozinha até o botão do WhatsApp |
| Site institucional | empresa com vários serviços, que precisa de várias páginas | menu do site de exemplo trocando entre Início, Serviços e Contato |
| Catálogo / vitrine | quem vende produtos e recebe o pedido pelo WhatsApp | grade de produtos com o botão "Pedir no WhatsApp"; ao tocar, aparece a mensagem pronta com o produto |

Usar a mesma empresa inventada das demonstrações atuais (Pinturas e Reformas) nos dois primeiros. No catálogo, uma loja inventada de produtos (por exemplo, uma loja de tintas), porque uma reformadora não tem catálogo de produtos.

### Atendimento 24h no WhatsApp

| Tipo | Como funciona | Demonstração |
|---|---|---|
| Chatbot de mensagens automáticas | menu de opções e respostas prontas | conversa no estilo WhatsApp: o atendimento mostra "1 – Orçamento, 2 – Horários, 3 – Falar com uma pessoa"; o visitante toca numa opção e chega a resposta pronta |
| Agente de IA | entende o que o cliente escreve e responde como uma pessoa; agenda e anota pedidos | o visitante toca em mensagens prontas escritas do jeito que o cliente escreve (com erro de digitação, frase solta, ex.: "qnto fica pra pintar 3 quarto?") e o agente responde certo. Sem caixa de texto livre (decisão do Marlon). Reaproveita a lógica de `data-resposta` da demonstração atual do cartão |

Texto de posicionamento: o chatbot é a opção mais simples, para quem recebe sempre as mesmas perguntas; o agente de IA é o completo, para perguntas variadas, agendamento e pedidos. Os dois passam a conversa para o dono quando não resolvem. **Sem citar preço e sem citar plataforma.**

### Automações sob medida

| Exemplo | Demonstração |
|---|---|
| Notas fiscais → planilha | a demonstração que já existe no cartão (notas viram a tabela "Contas a pagar", com registro) |
| Relatório que se monta sozinho | lista de vendas da semana vira um resumo: total, dia que mais vendeu e barras simples por dia |
| Aviso de cobrança automático | lista de clientes com vencimento amanhã vira mensagens de lembrete enviadas, uma a uma, com visto |
| Pedido do formulário → cadastro | um formulário de exemplo se preenche; a ficha aparece na planilha de clientes e um horário aparece na agenda |

Cada demonstração de automação tem um botão "Rodar automação" (igual ao atual) e um registro curto do que foi feito.

## Outras mudanças de texto

1. **Nome do serviço:** "Atendente de IA 24h no WhatsApp" → "Atendimento 24h no WhatsApp" no cartão (h3, linha ~274), na aba e no título da aba de "Como funciona" (~547, ~572) e no título do painel de detalhes (~428). O comentário `<!-- Atendente de IA -->` pode ficar ou acompanhar.
2. **Menções ao serviço nas perguntas frequentes:**
   - ~716 (o que contratar) e ~720 (prazo): "o atendente de IA" passa a "o atendimento no WhatsApp".
   - ~744 ("O atendente de IA é mensal e sem fidelidade"): **fica só para o agente de IA** (decisão do Marlon). Escrever "O agente de IA é mensal e sem fidelidade". Nada sobre como o chatbot é cobrado, porque isso ainda não foi decidido.
3. **Plataforma oficial:**
   - Degrau "Validado" da aba do WhatsApp (~584): tirar "pela plataforma oficial".
   - Pergunta frequente "O atendente de IA é oficial e seguro?" (~735–736): **apagar** (decisão do Claude). A pergunta "Meus dados e os dos meus clientes ficam seguros?", logo abaixo, já cobre a segurança e leva à política de privacidade, sem promessa nova.
4. Ficam como estão (decisão do Claude): título da página, descrição para o Google, frase do topo, máquina do topo e rodapé, que falam em "atendente de IA". O agente de IA continua sendo o produto principal e é o termo que as pessoas buscam.

## Regras técnicas (o que o projeto já usa)

- HTML, CSS e JavaScript puros, sem biblioteca. Site no GitHub Pages.
- Cada parte do JavaScript é uma função `iniciarAlgo()` registrada em `iniciar()` (`main.js`), que procura seu pedaço da página e não faz nada se não achar.
- Tudo que entra na página via JS é criado com `createElement` e `textContent`.
- Sem JavaScript (classe `sem-js` no `<html>`): os botões de tipo somem e **todos os tipos aparecem um embaixo do outro**, com a demonstração no estado final (como hoje a planilha já vem preenchida).
- Com "reduzir movimento" (`prefers-reduced-motion: reduce`): nada se mexe sozinho; a demonstração mostra o estado final direto.
- Animações que rodam sozinhas param quando saem da tela (há `quandoAparecer()` em `main.js`).
- Os botões de tipo são um grupo de botões com `aria-pressed` (como o "Computador / Celular" atual), não um segundo `tablist`, para não confundir com as abas de serviço. Só o tipo marcado aparece; os outros ficam com `hidden`.
- A demonstração de notas fiscais do cartão continua no cartão. Na aba de Automações aparece uma segunda instância; o código atual (`iniciarDemoAutomacao`) já trata todas as instâncias com `querySelectorAll`, mas é preso ao formato das notas fiscais. As três automações novas precisam de código próprio.
- O fundo animado evita as áreas listadas na linha ~342 de `main.js`; incluir as classes novas das demonstrações nessa lista.
- Visual: mesmos componentes que já existem (caixas de vidro escuro, `lista-check`, `botao--contorno`, estilos `zap`, `planilha`, `navegador`).

## Deixado para quem construir

- Textos exatos de cada tipo (frase "para quem" e itens), seguindo o tom acima.
- Dados de exemplo das demonstrações (nomes de empresas e clientes inventados, valores).
- Detalhes de animação e tempo, desde que leves.
- Organização do CSS e do JS em blocos novos com os mesmos padrões de comentário do projeto.
