# Laboratório interativo: cada seção na hora certa

Data: 2026-12-19. Aprovação: aprovado (Marlon, 2026-12-19).

## Intenção e porquê

A página inicial já é um percurso 3D em obsidiana e âmbar (Three.js r187, `site/js/laboratorio.js`).
Dois problemas:
1. **O texto chega antes da câmera.** O texto aparece quando a seção entra a 92% da tela (GSAP, `top 92%`). A câmera só chega quando o meio da seção cruza o meio da tela. O visitante lê sobre uma sala que ainda não vê.
2. **As seções só contam por cima.** O site anterior (`site/prototipos/site-anterior/`) explicava muito mais: presença, formatos, método, assinatura, case, quem faz, dúvidas e contato com formulário. O laboratório perdeu isso.

O Marlon quer:
- o laboratório como site principal;
- cada seção aparecendo quando a câmera para nela;
- cada seção interativa, explicando tudo do seu tema, com o máximo de autoridade;
- os temas do site anterior dentro do formato do laboratório;
- seções acrescentadas ou tiradas quando fizer sentido.

**Porquê:** o próprio site é a prova do que a Upgrade Lab entrega. A meta do Marlon é ter renda mensal (assinaturas) e um valor a mais a cada serviço fechado.

## A oferta que o site vende (decidido pelo Marlon em 2026-12-19)

Três serviços. Isto substitui "vende só sites" (2026-12-11).
1. **Sites:** por assinatura. A ideia é entregar um site que valeria uns R$ 5 mil por uma mensalidade acessível, para que pequenas empresas também possam ter.
2. **Atendimento 24h no WhatsApp (chatbot e agente de IA):** por assinatura. O argumento é economizar dinheiro e tempo do cliente.
3. **Automação sob encomenda:** vendida como solução ("a cura da dor"), com preço único por cliente e por problema. Não é assinatura.

Sites e atendimento têm **adesão + mensalidade**. A adesão em estudo é 150% da mensalidade (cobre API, bancos de dados e assinaturas). Depois vem só a mensalidade. O contrato é de 12 meses, depois mês a mês (regra que já existia).

**Nenhum preço aparece no site.** Os valores ainda estão em pesquisa. O site fala em "adesão + mensalidade" e "orçamento por problema", e chama para o WhatsApp.

## Objetivos

- O texto de cada estação só aparece quando a câmera estaciona ali, e some quando ela sai.
- Ordem certa: Sites → WhatsApp/IA → Automação → como contratar → provas → contato.
- Cada estação tem uma interação que ensina o tema: abas, passos, antes/depois, conversa de exemplo ou formulário.
- Os temas do site anterior estão no laboratório.
- Os 3 serviços estão claros, cada um com o modelo de cobrança certo.

## Fora do escopo

- Preços na tela.
- React ou outro framework novo. Fica com Three.js r187 e GSAP, que já estão no projeto.
- Paleta ou fonte nova. Continua obsidiana, âmbar e Manrope.
- Bibliotecas pesadas novas.
- Robô de WhatsApp de verdade. A conversa é demonstração.

## Anti-objetivos (é falha mesmo que funcione)

- Conteúdo escondido para quem não tem JavaScript.
- Rolagem presa ou "sequestrada" de um jeito que irrite. A rolagem tem que continuar natural.
- Ficar lento ou travar no celular.
- Prometer o que não está à venda, ou números falsos fora do `modo: "prototipo"`.
- Texto que some antes de dar tempo de ler.

## Restrições (regras fixas)

- Funciona sem JS: tudo aberto, em ordem, legível.
- Respeita "reduzir movimento": sem rolagem animada, câmera em corte seco ou parada, conteúdo todo visível.
- Cabe em notebook de tela baixa (768 px de altura) e no celular em pé.
- Conteúdo de exemplo (conversa, números, depoimentos) fica atrás de `modo: "prototipo"` no `site/js/config.js`, com a faixa de prévia.
- Toda mensagem do WhatsApp começa com "Olá! Vi o site da Upgrade Lab".
- Sem citar Brasília como limite. Nunca "formado", nem semestre. Pode citar o iFood, mas não a bike.
- Botão de efeitos (cheio, leve, desligado) e o pôster continuam funcionando.
- Os testes (`python -m unittest discover -s testes`) continuam passando, atualizados para a nova estrutura.

## Abordagens consideradas

- **A. Estações com painel fixo (escolhida pelo Marlon).** Cada seção fica mais alta. O painel de texto fica preso na tela (CSS `position: sticky`, que funciona sem JS) enquanto a câmera fica parada na estação. A rolagem dentro da seção avança os passos do painel (abas, etapas). A câmera só anda no espaço entre uma seção e outra. O texto aparece pelo P (o número da estação), e não pelo `top 92%`.
- **B. Só acertar o tempo.** Manter as 7 seções e trocar o gatilho do texto para o P. É barato, mas não traz os temas nem a interação.
- **C. Página em telas (uma estação por vez, por clique).** O controle é total, mas quebra a rolagem natural, o funcionamento sem JS e o Google.

O Marlon escolheu a A.

## As estações (11, em 3 zonas)

Ordem e conteúdo. O texto final é do redator, partindo do site anterior.

**Zona 01 · Sites**
1. **Entrada.** "Upgrade Lab, seu laboratório de tecnologia." Os 3 serviços em 3 portas clicáveis, cada uma levando à sua estação. Botão para o WhatsApp.
2. **Presença.** Para que serve um site: aparecer na busca, passar confiança, receber pedidos. São 3 passos que acendem com a rolagem.
3. **Formatos.** Abas Prumo (página única de serviços), Talude (institucional) e Ondalta (catálogo com pedido no WhatsApp). Cada aba mostra a captura (`site/img/capturas/*.webp`), para que serve e o link para o exemplo. Com JS e efeitos ligados, a tela 3D da zona mostra a captura escolhida.
4. **Método.** São 6 etapas: diagnóstico, versão beta, testes, aprovação, no ar e cuidado todo mês. Elas acendem uma a uma com a rolagem, com a linha do tempo no painel. Prazo: "até 10 dias corridos depois dos materiais, pode variar".

**Zona 02 · WhatsApp e automação**
5. **Atendimento 24h no WhatsApp.** Uma conversa de exemplo toca no celular do painel (mensagens entrando passo a passo com a rolagem). Ao lado: o que o robô faz (responde, agenda, tira dúvidas, passa para humano) e o ganho em tempo e dinheiro. Assinatura. A conversa é exemplo e fica atrás do `modo: "prototipo"`. No modo real ela vira uma ilustração com o aviso "exemplo de conversa".
6. **Automação sob encomenda.** Um botão alterna "Antes" e "Depois" em 2 ou 3 casos de exemplo (ex.: planilha manual → relatório automático; pedido no WhatsApp → planilha e aviso). Mensagem: "você conta a dor, eu entrego a cura; preço por problema". Sem assinatura.

**Zona 03 · Núcleo**
7. **Como contratar.** Dois cartões. Primeiro: "Assinatura (sites e atendimento)", com adesão + mensalidade fixa, 12 meses e depois mês a mês, e o que a mensalidade cobre (site no ar, domínio, ajustes de texto e foto, pequenas melhorias, suporte). Segundo: "Solução sob encomenda (automação)", com orçamento por problema. Sem valores. Botão "Quero saber os valores" (WhatsApp).
8. **Projetos.** Os cards atuais (Upgrade Lab, Reforlar, "o próximo pode ser o seu"), com a Reforlar como case no ar.
9. **Quem está por trás.** Texto do site anterior: varejo de celulares (de funcionário a sócio e loja própria), iniciação científica, programa desde 2016, estuda Ciência de Dados, iFood, "entender, testar, validar e evoluir sempre".
10. **Dúvidas.** Perguntas em `<details>` (abrem sem JS): quanto custa, prazo, preciso entender de tecnologia, atende fora da cidade (sim, online), o que a mensalidade cobre, fidelidade e LGPD. Mais uma: "e a automação, como cobra?".
11. **Contato.** Formulário (nome, empresa, qual serviço, o que precisa) que monta a mensagem e abre o WhatsApp. "Nada fica guardado no site." Sem JS, vira um link direto para o WhatsApp.

**Sai:** "Ecossistema" (a grade de módulos). O conteúdo dela foi espalhado pelas estações de serviço.

## Como funciona (o que já está decidido)

- **Estrutura:** cada estação é uma `<section data-k="N">` com um painel `position: sticky`. A altura da seção dá espaço de rolagem para os passos internos (cerca de 1,5 a 2,5 telas, conforme o número de passos).
- **Câmera:** o P vai de 0 a 10. Ele fica parado no inteiro k enquanto o painel da estação k está preso, e só anda (k → k+1) no trecho entre o fim de uma seção e o começo da outra. `progress()` passa a calcular isso a partir do começo e do fim de cada seção, e não do meio.
- **3D:** novos `KP` (11 pares posição/alvo) e `FOCO` (11 pontos), e o `KPm` (retrato) é refeito a partir deles. As 3 zonas da cena continuam: as estações 1 a 4 na zona 01, 5 e 6 na zona 02, e 7 a 11 na zona 03 (núcleo, galeria e contato). Pode haver pequenos acréscimos de cena (ex.: a tela da zona 01 trocando de captura), mas sem trocar a cena.
- **Aparecer do texto:** o painel da estação k entra quando P chega perto de k (por exemplo |P−k| < 0,35) e sai quando a câmera parte. O gatilho `.rv` com `top 92%` sai.
- **Passos internos:** a rolagem dentro da seção escolhe o passo ativo (etapas do método, mensagens do chat). As abas e o antes/depois respondem a clique e toque, e também ao teclado.
- **Trilho lateral e barra:** os `NAMES` passam a ter 11 nomes. As 3 zonas aparecem agrupadas no trilho.
- **Celular:** o mesmo esquema, com o painel embaixo e a câmera em cima (como hoje). As interações são por toque.
- **Reduzir movimento:** sem animação de rolagem, a câmera pula para a estação e os passos internos aparecem todos de uma vez.
- **Sem JS:** as seções viram blocos normais, um embaixo do outro, com todo o conteúdo à vista (abas viram lista, antes/depois mostra os dois lados, o chat mostra todas as mensagens).
- **Equipe:** diretor-de-arte (ajusta a direção para as estações e interações) → redator (textos das 11 estações, a partir do site anterior) → construtor → animador → lapidador → revisor → testador.

## Respostas da checagem do construtor

- **Tela barata ou construção completa?** Construção completa agora. O Marlon disse: "se puder resolver tudo agora pode arrochar".
- **A oferta de 3 serviços vai para o site no ar?** Sim. O Marlon já vai oferecer site, chatbot e agente de IA para WhatsApp e automação sob encomenda. A regra antiga "vende só sites" (CLAUDE.md da pasta `sites` e cérebro) será atualizada depois do "sim" dele.
- **Modo do site (decisão do Claude):** o laboratório ganha uma chave `modo` simples (inline no `index.html`, ou carregando o `config.js`). Fica em `"prototipo"`, com a faixa "Prévia: fotos, textos e depoimentos de exemplo", porque ainda não há domínio. O chat de exemplo aparece marcado como exemplo e some em `"real"`. A Reforlar é projeto real e fica; Prumo, Talude e Ondalta aparecem como formatos de demonstração.
- **Estações longas (decisão do Claude):** Como contratar, Projetos, Quem está por trás, Dúvidas e Contato rolam normalmente, sem painel preso. A câmera fica parada na estação enquanto a seção está na tela.
- **Painel sumindo durante uso (decisão do Claude):** se o visitante está interagindo (foco num campo, aba escolhida, pergunta aberta), o painel continua visível. O sumir pela posição da câmera só vale quando não há interação.

## Fica para quem constrói

- As posições exatas da câmera em cada estação e o caminho entre elas.
- A altura de cada seção e o número de passos.
- O desenho fino de cada interação, dentro da direção de arte.
- O texto final (redator).
- Os novos testes e a atualização dos atuais.
- A atualização do LEIAME e do `docs/direcao-de-arte.md`.
