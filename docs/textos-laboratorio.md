# Textos do laboratório interativo (11 estações)

Data: 2026-12-19. Autor: redator.
Base: spec `docs/superpowers/specs/2026-12-19-laboratorio-interativo-design.md`, direção em `docs/direcao-de-arte.md` (seção "Laboratório interativo (2026-12-19)"), textos do site anterior (`site/prototipos/site-anterior/index.html`) e do laboratório no ar (`site/index.html`).

**Como usar:** o construtor copia daqui palavra por palavra.
- `Título:` é o h1 ou h2 da estação, exatamente como está.
- `Rótulo:` é o texto pequeno em cima do título (`.step`).
- `data-wa:` é o pedaço que vem depois de "Olá! Vi o site da Upgrade Lab e ". O site junta os dois. Toda mensagem começa com "Olá! Vi o site da Upgrade Lab".
- `[EXEMPLO]` marca conteúdo de exemplo: só aparece com `modo: "prototipo"`.
- O nome depois do `·` em cada `## k · Nome` é o nome da estação no trilho lateral.

Escolhas do redator (uma linha cada):
- A voz é a primeira pessoa do singular ("eu", "faço", "entrego"): o Marlon faz cada projeto, do começo ao fim. Assim o site todo fala igual a "Quem está por trás".
- Nenhum preço. A cobrança aparece só como "adesão + mensalidade" (site e atendimento) e "orçamento por problema" (automação).
- Nenhum número de resultado inventado, nem como exemplo: o ganho do atendimento é dito em palavras, para o texto valer igual no modo real.
- A plataforma do robô não aparece (o Marlon ainda não escolheu).

---

## Textos fixos

**Título da aba e do Google:** Upgrade Lab | Seu laboratório de tecnologia
**Descrição (Google e compartilhamento no WhatsApp):** Sites profissionais, atendimento 24h no WhatsApp e automações sob encomenda para pequenas e médias empresas. Você contrata sem pagar tudo de uma vez.

**Menu (cabeçalho):**
- Sites → `#presenca`
- Atendimento 24h → `#atendimento`
- Automação → `#automacao`
- Como contratar → `#contratar`
- Dúvidas → `#duvidas`

**Botão do cabeçalho:** Falar no WhatsApp
- data-wa: quero conversar sobre um projeto.

**Grupos do trilho lateral:**
- 01 Sites (Entrada, Presença, Formatos, Método)
- 02 WhatsApp (Atendimento 24h, Automação)
- 03 Núcleo (Como contratar, Projetos, Quem está por trás, Dúvidas, Contato)

**Faixa de prévia** (só no `modo: "prototipo"`): Prévia: fotos, textos e depoimentos de exemplo

**Rodapé:**
- Upgrade Lab · Seu laboratório de tecnologia.
- Botão de efeitos: Efeitos: completos / leves / desligados (como hoje)
- Política de privacidade · Termos de uso

---

## 0 · Entrada

Rótulo: Laboratório de tecnologia
Título: Upgrade Lab, seu laboratório de tecnologia.
Texto: Sites profissionais, atendimento 24h no WhatsApp e automações sob encomenda. Tecnologia sob medida para a sua empresa vender mais e perder menos tempo.

**Três portas** (cada uma leva à sua estação):
1. Número: 01 · Nome: Sites · Apoio: Seu negócio aparece no Google e recebe pedidos. → `#presenca`
2. Número: 02 · Nome: Atendimento 24h · Apoio: Seu WhatsApp responde na hora, até de madrugada. → `#atendimento`
3. Número: 02 · Nome: Automação · Apoio: A tarefa repetida passa a se fazer sozinha. → `#automacao`

**Botões:**
- Iniciar projeto no WhatsApp (principal)
  - data-wa: quero iniciar um projeto.
- Ver projetos no ar (secundário) → `#projetos`

**Linha de garantias (sem números):**
- Feito sob medida
- Sem pagar tudo de uma vez
- Atendimento online, em qualquer cidade

**Aviso de rolagem:** Role para entrar no laboratório

---

## 1 · Presença

Rótulo: Zona 01 · Sites
Título: Quem procura o seu negócio precisa te achar.
Texto: Hoje, muita gente começa a busca no Google. Se o cliente procura a sua empresa e não encontra nada, ele segue para quem aparece. Só ter Instagram ajuda, mas sozinho não passa confiança.

**Três passos** (acendem com a rolagem):
1. **Aparecer na busca.** Um site bem feito dá ao Google o que ele precisa para mostrar o seu negócio.
2. **Passar confiança.** Quem pesquisa quer ver quem você é, o que faz e se vale chamar.
3. **Receber pedidos.** Cada página leva a um botão de WhatsApp com a mensagem já escrita.

**Fecho:** Um lugar que é seu, no ar a qualquer hora, com tudo organizado.

---

## 2 · Formatos

Rótulo: Zona 01 · Sites
Título: Qual site combina com o seu negócio?
Texto: São três formatos. Se ficar na dúvida, eu converso com você e escolhemos junto.

**Abas:**

**Aba 1: Prumo · Página única**
- Captura: `img/capturas/prumo.webp`
- Texto alternativo: Captura do site de exemplo Prumo, de fisioterapia e pilates, em página única
- Para quem é: Para quem presta serviços e quer ser chamado.
- Texto: Tudo em uma página só: o que você faz, como funciona e um botão para chamar no WhatsApp. Simples e direto.
- Itens:
  - Serviços, como funciona e depoimentos
  - Rápido de abrir no celular
  - Botão do WhatsApp com mensagem pronta
- Link: Ver o site de exemplo → `exemplos/servicos/`

**Aba 2: Talude · Institucional**
- Captura: `img/capturas/talude.webp`
- Texto alternativo: Captura do site de exemplo Talude, de arquitetura, no formato institucional
- Para quem é: Para quem precisa mostrar a empresa com mais profundidade.
- Texto: Várias seções: quem somos, trabalhos, diferenciais e contato. Passa a seriedade de um negócio estabelecido.
- Itens:
  - Quem somos, trabalhos e diferenciais
  - Galeria para mostrar o que você já fez
  - Contato no fim de cada parte
- Link: Ver o site de exemplo → `exemplos/arquitetura/`

**Aba 3: Ondalta · Catálogo**
- Captura: `img/capturas/ondalta.webp`
- Texto alternativo: Captura do site de exemplo Ondalta, de fones e caixas de som, no formato catálogo
- Para quem é: Para quem tem produtos para mostrar.
- Texto: Os produtos organizados por categoria, cada um com a sua página de detalhes. O cliente escolhe e fecha pelo WhatsApp.
- Itens:
  - Produtos separados por categoria
  - Uma página para cada produto
  - Pedido pelo WhatsApp com o nome do produto
- Link: Ver o site de exemplo → `exemplos/catalogo/`

**Nota:** Os sites de exemplo foram criados pela Upgrade Lab para mostrar o estilo de cada formato. Não são clientes.

**Botão:**
- Quero um site para o meu negócio
  - data-wa: quero um site para o meu negócio.

---

## 3 · Método

Rótulo: Zona 01 · Sites
Título: Como o seu site sai do papel.
Texto: Seis etapas, e você acompanha todas. Nada vai para o ar sem o seu “pode publicar”.

**Seis etapas** (acendem uma a uma com a rolagem):
1. **Diagnóstico.** Eu converso com você sobre o seu negócio, o seu público e o que o site precisa fazer. Você envia logotipo, textos, fotos e o que mais tiver.
2. **Versão beta.** Eu monto uma primeira versão para você abrir no celular e no computador e ver como está ficando.
3. **Testes.** Eu confiro em várias telas a velocidade, os links e o botão do WhatsApp, antes de você precisar pedir.
4. **Aprovação.** Você olha, pede os ajustes, e eu só sigo quando você disser que está bom.
5. **No ar.** O site é publicado e já pode receber clientes.
6. **Cuidado todo mês.** O site continua comigo: ajustes de texto e foto, pequenas melhorias e suporte técnico.

**Prazo (faixa embaixo da linha do tempo):** Prazo: até 10 dias corridos depois que eu recebo todos os materiais. Pode variar conforme o projeto.

**Botão:**
- Quero começar o meu site
  - data-wa: quero começar o meu site.

---

## 4 · Atendimento 24h

Rótulo: Zona 02 · WhatsApp
Título: Seu WhatsApp responde na hora, até de madrugada.
Texto: Um atendente automático no seu WhatsApp. Ele responde o cliente em segundos, marca horário e tira as dúvidas de sempre. Quando a conversa pede uma pessoa, ele passa para você.

**Selo em cima do celular:** Exemplo de conversa

**Conversa de exemplo** `[EXEMPLO]` (entra mensagem por mensagem; no modo real vira ilustração parada, com o mesmo selo):
- Barra do celular: Clínica Prumo · online
1. Cliente, 23:12: Oi, vocês atendem sábado?
2. Robô, 23:12: Oi! Atendemos sim, das 8h às 13h. Quer marcar uma avaliação de fisioterapia ou de pilates?
3. Cliente, 23:13: Fisioterapia. Estou com dor nas costas.
4. Robô, 23:13: Tenho sábado às 9h ou às 10h30. Qual fica melhor para você?
5. Cliente, 23:14: 9h
6. Robô, 23:14: Pronto, marcado: sábado às 9h, avaliação de fisioterapia. Se quiser falar com uma pessoa, é só escrever “atendente”.

**O que ele faz** (pílulas):
- Responde na hora, 24h
- Marca horários
- Tira dúvidas de preço, endereço e horário
- Passa para uma pessoa quando precisa

**Dois tipos:**
- **Chatbot:** respostas prontas para as perguntas de sempre. O jeito mais simples de começar.
- **Agente de IA:** entende o que o cliente escreve, do jeito que ele escreve, e conversa de verdade.

**O ganho:** Menos tempo no celular respondendo a mesma pergunta. Menos cliente perdido porque ninguém respondeu a tempo.

**Como contrata:** Assinatura: adesão + mensalidade.

**Botão:**
- Quero atendimento 24h no meu WhatsApp
  - data-wa: quero o atendimento 24h no WhatsApp da minha empresa.

---

## 5 · Automação

Rótulo: Zona 02 · Automação
Título: Você conta a dor. Eu entrego a cura.
Texto: Toda empresa tem uma tarefa que se repete e toma o dia de alguém. Eu estudo o seu caso e faço essa tarefa andar sozinha. O preço é por problema: cada um tem o seu orçamento.

**Seletor:** Antes | Depois

**Casos** (exemplos do que dá para automatizar; não são clientes):
1. **Relatório do mês**
   - Antes: Todo fim de mês, alguém passa horas copiando vendas para uma planilha e montando o relatório.
   - Depois: O relatório se monta sozinho e chega pronto no seu WhatsApp.
2. **Pedidos no WhatsApp**
   - Antes: O pedido chega no WhatsApp, alguém anota à mão e, às vezes, ele se perde.
   - Depois: O pedido vai direto para a planilha e a equipe recebe um aviso na hora.
3. **Lembrete de horário**
   - Antes: Alguém liga ou manda mensagem, cliente por cliente, para lembrar do horário marcado.
   - Depois: Cada cliente recebe o lembrete no WhatsApp um dia antes, sem ninguém fazer nada.

**Nota:** Casos de exemplo, para mostrar o que dá para automatizar.

**Como contrata:** Solução sob encomenda: orçamento por problema. Sem assinatura.

**Botão:**
- Contar a minha dor
  - data-wa: quero automatizar uma tarefa da minha empresa.

---

## 6 · Como contratar

Rótulo: Zona 03 · Núcleo
Título: Dois jeitos de contratar, sem surpresa.
Texto: Site e atendimento 24h são assinatura. Automação é sob encomenda. Os valores são passados na conversa, sem compromisso.

**Cartão 1**
- Selo: Sites e atendimento 24h
- Nome: Assinatura
- Cobrança: adesão + mensalidade
- Itens:
  - Você começa com a adesão, sem pagar um valor alto de uma vez.
  - Depois, só a mensalidade fixa. Custo previsível todo mês.
  - O primeiro contrato é de 12 meses. Depois, segue mês a mês, sem nova fidelidade.
- O que a mensalidade do site cobre:
  - O site no ar
  - Domínio (o endereço do site)
  - Ajustes de texto e foto
  - Pequenas melhorias
  - Suporte técnico

**Cartão 2**
- Selo: Automação
- Nome: Solução sob encomenda
- Cobrança: orçamento por problema
- Itens:
  - Você conta o problema. Eu estudo e digo quanto custa resolver.
  - Um valor para cada problema, sem mensalidade.
  - Você só fecha depois de ver o orçamento.

**Regra (embaixo dos cartões):** Se precisar cancelar a assinatura antes dos 12 meses, valem as condições de rescisão do contrato.

**Botão:**
- Quero saber os valores
  - data-wa: quero saber os valores.

**Nota:** Os valores são passados na conversa, sem compromisso.

---

## 7 · Projetos

Rótulo: Zona 03 · Núcleo
Título: Projetos reais, no ar.
Texto: Abra, navegue e confira. É o mesmo cuidado que o seu site vai ter.

**Cartões:**
1. **Reforlar**
   - Selo: No ar
   - Texto: Site de uma página para uma empresa de reformas, com pedido de orçamento direto no WhatsApp.
   - Imagem: `img/laboratorio/reforlar.webp` · Texto alternativo: Captura do site da Reforlar, empresa de reformas
   - Link: Ver o site no ar → `https://marlon99henrique.github.io/reforlar/`
2. **Upgrade Lab**
   - Texto: O site da própria Upgrade Lab. Este laboratório que você está vendo, e cada versão anterior guardada como protótipo.
   - Imagem: `img/laboratorio/upgrade-lab.webp` · Texto alternativo: Captura do site da Upgrade Lab
   - Link: Ver as versões → `prototipos/`
3. **O próximo pode ser o seu** (cartão tracejado)
   - Texto: Novos projetos entram aqui assim que estiverem no ar.
   - Link: Quero ser o próximo
     - data-wa: quero que o meu negócio seja o próximo projeto.

---

## 8 · Quem está por trás

Rótulo: Zona 03 · Núcleo
Título: Quem está por trás
Foto: `img/foto.webp` · Texto alternativo: Foto de Marlon, fundador da Upgrade Lab
Legenda: **Marlon Henrique** · Fundador da Upgrade Lab

Texto (os parágrafos do site anterior; os trechos entre `**` vão em negrito):

Sou Marlon Henrique. Antes de trabalhar com tecnologia, passei anos no varejo de celulares.

Comecei como funcionário, me tornei sócio e cheguei a montar minha própria loja. Conheço de perto a rotina de quem atende clientes, prepara orçamentos, controla estoque, negocia com fornecedores e fecha o caixa. Já estive do outro lado do balcão e sei como o excesso de tarefas pode consumir o tempo de quem empreende.

Minha relação com a tecnologia e a ciência começou antes mesmo da faculdade. Sempre tive afinidade com exatas e participei de um programa de **iniciação científica júnior** em um laboratório da **Universidade Católica (UCB)**. Foi ali que desenvolvi uma maneira de pensar que continua presente no meu trabalho: observar, investigar, experimentar e buscar soluções baseadas em resultados.

Em **2016**, entrei na faculdade de Análise e Desenvolvimento de Sistemas e, desde então, continuo estudando e explorando novas tecnologias. Atualmente, estudo Ciência de Dados, aprofundando meus conhecimentos em Python, automação, análise de dados e inteligência artificial.

Além disso, meu trabalho no iFood me proporciona contato frequente com diferentes estabelecimentos e empreendedores. Essa vivência reforça uma percepção: muitos negócios têm potencial para crescer, mas ainda perdem tempo com processos manuais, tarefas repetitivas e atendimentos que poderiam ser automatizados.

Foi dessa combinação de experiências que nasceu a Upgrade Lab: a união entre conhecimento tecnológico e compreensão das necessidades reais de uma empresa.

Meu objetivo é desenvolver soluções que simplifiquem processos, economizem tempo e ajudem negócios a evoluir. Sempre seguindo o mesmo princípio: entender, testar, validar e evoluir sempre.

Sem botão de WhatsApp nesta estação (recusado pelo Marlon).

---

## 9 · Dúvidas

Rótulo: Zona 03 · Núcleo
Título: Perguntas frequentes

**Perguntas** (cada uma num `<details>`, nesta ordem):

1. **Quanto custa?**
   Site e atendimento 24h são por assinatura: adesão + mensalidade. Automação tem orçamento por problema. Os valores são passados na conversa, sem compromisso, depois que eu entendo o que o seu negócio precisa. É só chamar no WhatsApp.
2. **Quanto tempo leva para o site ficar pronto?**
   Até 10 dias corridos, contados a partir do momento em que eu recebo todos os materiais: informações, imagens, textos e logotipo. O prazo pode variar conforme a complexidade do projeto ou se algum material atrasar.
3. **Preciso entender de tecnologia?**
   Não. Você conta como o seu negócio funciona; a parte técnica fica comigo, e eu explico tudo em linguagem simples.
4. **Vocês atendem fora da minha cidade?**
   Sim. O trabalho é todo online e a conversa é pelo WhatsApp, então eu atendo empresas de qualquer cidade.
5. **O que a mensalidade do site cobre?**
   Não é só hospedagem. A mensalidade inclui o desenvolvimento do site, o site no ar, o domínio, ajustes de texto e foto, pequenas melhorias e suporte técnico. Eu cuido de tudo.
6. **E a automação, como cobra?**
   A automação não é assinatura. Você conta o problema, eu estudo o caso e passo um orçamento por problema: um valor para resolver aquela tarefa. Você só fecha se o orçamento fizer sentido.
7. **Tem fidelidade?**
   Na assinatura, o primeiro contrato é de 12 meses. Depois, segue mês a mês, sem fidelidade. Se precisar cancelar antes, valem as condições de rescisão do contrato.
8. **Meus dados e os dos meus clientes ficam seguros?**
   Sim. Eu uso os dados só para fazer o serviço combinado, não repasso para ninguém e sigo a LGPD. Os detalhes estão na Política de Privacidade (link para `privacidade.html`).

---

## 10 · Contato

Rótulo: Zona 03 · Núcleo
Título: Vamos fazer o próximo upgrade do seu negócio?
Texto: Conte rapidinho sobre a sua empresa. O formulário abre o WhatsApp com a mensagem já escrita, e você só aperta enviar. A conversa é sem compromisso.

**Formulário:**
- Campo 1: Seu nome
- Campo 2: Nome da empresa
- Campo 3 (pílulas, escolher uma): Qual serviço?
  - Site
  - Atendimento 24h
  - Automação
  - Ainda não sei
- Campo 4: O que você precisa? (opcional)
  - Exemplo dentro do campo: Ex.: quero que meus clientes marquem horário pelo WhatsApp
- Botão: Enviar pelo WhatsApp
- Nota: Nada fica guardado no site: o formulário só abre o WhatsApp.

**Erros (embaixo do campo):**
- Nome vazio: Escreva o seu nome para eu saber com quem falo.
- Empresa vazia: Escreva o nome da empresa.

**Mensagem que o formulário monta** (as partes vazias somem):
- Olá! Vi o site da Upgrade Lab e quero conversar sobre {serviço}. Meu nome é {nome}, da empresa {empresa}. O que preciso: {o que precisa}
- Com "Ainda não sei", {serviço} vira: um projeto para a minha empresa
- Os serviços entram assim: Site → um site; Atendimento 24h → o atendimento 24h no WhatsApp; Automação → uma automação

**Link direto** (aparece sempre; sem JS, fica no lugar do formulário):
- Texto: Se preferir, chame direto no WhatsApp.
- data-wa: quero conversar sobre um projeto.

**Telefone:** (61) 98178-8041

---

## O que é exemplo (trocar antes do modo real)

| Onde | O que é | O que pedir no lugar |
|---|---|---|
| 4 · Atendimento 24h | A conversa da "Clínica Prumo" `[EXEMPLO]` | Uma conversa real de um cliente (com autorização), ou manter como ilustração com o selo "Exemplo de conversa" |
| 5 · Automação | Os 3 casos de antes e depois. Não são `[EXEMPLO]`: mostram o tipo de tarefa que dá para automatizar, não clientes nem resultados, e ficam nos dois modos com a nota "Casos de exemplo" na tela | Casos reais de clientes, quando houver |
| 2 · Formatos | Prumo, Talude e Ondalta (sites de demonstração, avisados na nota) | Nada: são demonstrações e ficam |

Não há depoimentos nem números de resultado nesta versão. A Reforlar é projeto real e fica nos dois modos.

---

## Página que rola (2026-12-21)

Autor: redator. Vale para a página nova, que rola normal, com o fundo em vídeo (desenho de 2026-12-20). Os textos das seções acima continuam iguais. Aqui só mudam o que era do 3D e as aberturas de cada capítulo.

**Aberturas dos capítulos** (uma tela cheia, com o selo e um título grande por cima da cena):

Capítulo: 1 · Entrada
Selo: Laboratório de tecnologia
Título de abertura: Upgrade Lab, seu laboratório de tecnologia.
(É o h1 de sempre. A Entrada continua com o texto, as três portas e os botões.)

Capítulo: 2 · Sites
Selo: 01 · Sites
Título de abertura: Seu negócio, no ar.

Capítulo: 3 · WhatsApp
Selo: 02 · WhatsApp e automação
Título de abertura: Seu WhatsApp trabalhando por você.

Capítulo: 4 · Núcleo
Selo: 03 · Como eu trabalho
Título de abertura: De qualquer cidade, direto comigo.

**Rótulos pequenos em cima de cada título** (no lugar dos antigos, que citavam zonas):
- `#inicio`: Laboratório de tecnologia
- `#presenca`: Sites · Presença
- `#formatos`: Sites · Formatos
- `#metodo`: Sites · Método
- `#atendimento`: WhatsApp · Atendimento 24h
- `#automacao`: Automação
- `#contratar`: Como contratar
- `#projetos`: Projetos
- `#quem`: Quem está por trás
- `#duvidas`: Dúvidas
- `#contato`: Contato

**Aviso de rolagem** (embaixo da Entrada): Role a página

**Rodapé, créditos dos vídeos:** Vídeos do fundo: Mixkit (licença livre).
