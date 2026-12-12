# Site novo da Upgrade Lab: estúdio de tecnologia que vende sites

Data: 2026-12-12. Projeto do próprio Marlon (pasta `sites/site minha loja`).
Fontes: conversa de 2026-12-12, briefing "UPGRADE LAB — IDENTIDADE VISUAL E REDESIGN DO SITE", segundo cérebro (`upgrade-lab/site.md`, `upgrade-lab/negocio.md`).
Imagem de referência do briefing: [`docs/referencia/2026-12-12-topo-referencia.png`](../../referencia/2026-12-12-topo-referencia.png). É direção de arte, não layout para copiar pixel a pixel.

**O que a imagem mostra:** fundo off-white. Cabeçalho com o logo à esquerda (símbolo de blocos azuis formando um U em degrau + "UPGRADE LAB" em caixa alta), o menu no centro (o item ativo é sublinhado em azul) e o botão azul "Solicitar orçamento →" à direita, com uma linha fina embaixo. À esquerda, um selo pequeno com um quadradinho azul e letras espaçadas, o título enorme em navy com "à altura." em azul, o texto em cinza, o botão azul "Quero meu site →" e o link sublinhado "Conhecer projetos". À direita, três telas em perspectiva leve, sobrepostas e com sombra suave: um computador escuro com site de arquitetura (casa moderna à noite), um navegador claro com loja de eletrônicos (fone em destaque e grade de produtos) e, na frente, entre os dois, um celular com o site da própria Upgrade Lab. Linhas finas em ângulo reto, cinza-azuladas, contornam a composição como trilhas de planta técnica. Embaixo, três diferenciais com ícones de linha azuis, separados por traços verticais. A seção termina com um corte diagonal para uma área navy, onde também aparecem linhas finas.

## 1. Intenção e porquê

Desde 2026-12-11 a Upgrade Lab vende **só sites**, com criação + mensalidade. O site de hoje vende três serviços (site, atendimento no WhatsApp com IA, automações) e tem cara de "laboratório de automação". Ele precisa ser refeito do zero, no conteúdo e no visual.

O site novo é a **primeira vitrine** da empresa: o próprio site é a prova do nível que a Upgrade Lab entrega. Se ele não prender a atenção, a pessoa sai antes de chegar em Projetos e a venda não acontece. Por isso o Marlon pediu "tudo que dá para fazer": visual forte, transições, movimento, JavaScript à vontade, para mostrar todo o poder de tecnologia que ele consegue entregar.

A marca muda de posição: de "laboratório de automação" para **estúdio de tecnologia e desenvolvimento digital**. Ela vende só sites agora, mas precisa ter cara de empresa que um dia vai fazer lojas virtuais, sistemas, apps, agentes de IA, automações e dados, sem anunciar nada disso.

## 2. Metas, não-metas, anti-metas

**Metas**
- A primeira tela passa autoridade, sofisticação e qualidade técnica ("empresa séria de TI").
- O visitante vê, toca e navega em sites lindos feitos pela Upgrade Lab já no topo.
- Transições e movimento de alto acabamento em toda a página, que fazem a pessoa querer continuar descendo até Projetos.
- Vender site com mensalidade: deixar claro o que a mensalidade cobre.
- Rápido no celular, acessível, bom para o Google. O desempenho faz parte da vitrine.
- Visual e código organizados em variáveis, fáceis de manter.

**Não-metas (agora)**
- Vender ou anunciar atendimento no WhatsApp, IA, automações, lojas virtuais, sistemas ou dados.
- Mostrar preços.
- Domínio próprio, e-mail, Instagram (ainda não existem).

**Anti-metas (falharia mesmo se funcionasse)**
- Cara de template de agência ou de SaaS genérico.
- Laranja, roxo, gradientes exagerados, robôs, cérebros, circuitos, visual infantil ou futurista demais.
- Animação que atrapalha a leitura, trava o celular ou faz o site demorar para aparecer.
- Qualquer coisa inventada apresentada como real: cliente, depoimento, número de resultado, prazo ou garantia não confirmados.
- Exemplo apresentado como se fosse cliente.

## 3. Restrições (regras que não mudam)

- Nunca inventar opinião, nota, número, cliente, prazo, garantia ou preço.
- Não citar Brasília como limite (tirar o "Brasília" da imagem de referência).
- Nenhum preço no site.
- Contato só pelo WhatsApp provisório `61981788041` (em `config.js`).
- Toda mensagem do WhatsApp começa com "Olá! Vi o site da Upgrade Lab".
- Funciona sem JavaScript: todo o texto e os links estão no HTML. O JavaScript só melhora (animações, 3D, simulador). Sem JS, nada fica escondido e nenhuma tela fica em branco.
- Respeita "reduzir movimento": sem rolagem suave, sem 3D e sem montagem animada; o conteúdo aparece direto.
- Cabe em notebook de tela baixa (1366×768) sem cortar o topo.
- Rápido no celular (metas em §9).
- Nos textos: nunca "formado", nunca semestre; usar "estudo Ciência de Dados". Pode citar o iFood, não a bike.
- O site já está no ar. Todo o trabalho acontece num ramo separado (`site-novo`). Enviar para o `main` publica, então só com o "sim" do Marlon.

## 4. Abordagens consideradas (para as telas do topo)

1. **Telas como imagem**: os 3 sites de exemplo desenhados e colocados como foto. É o mais leve e o mais rápido, mas fica parado, perde nitidez e não se monta.
2. **Telas vivas**: cada tela é um mini-site em código dentro do topo. Ele se monta ao abrir, reage ao mouse, fica nítido em qualquer tela e o celular rola sozinho.
3. **Telas vivas + 3 sites de exemplo completos**: o caminho 2, mais cada exemplo como site inteiro que o visitante abre e navega.

**Escolhida: 3, "e se possível um 4".** O Marlon quer mostrar todo o poder. O "4" é uma proposta do Claude (§7.4): um simulador em que o visitante monta a prévia do próprio site.

## 5. Identidade visual (decidida pelo Marlon no briefing)

- **Categoria:** estúdio de tecnologia e desenvolvimento digital. **Slogan:** "Tecnologia que impulsiona negócios."
- **Paleta (tokens CSS em `cores-e-fontes.css`):**

  | Token | Uso | Cor |
  |---|---|---|
  | navy | fundo escuro | #101828 |
  | off-white | fundo claro | #F7F8FA |
  | azul elétrico | destaque principal | #315EF7 |
  | azul royal | hover, secundário | #2447C7 |
  | azul gelo | fundos suaves | #E9EFFF |
  | grafite | texto principal | #172033 |
  | cinza | texto de apoio | #667085 |
  | borda | linhas | #E4E7EC |

  O azul elétrico aparece só em botões, links, ícones, indicadores, palavras-chave dos títulos e pequenos detalhes. A página alterna superfícies claras e escuras.
- **Letra:** Manrope (ExtraBold/Bold nos títulos, Semibold nos subtítulos, Medium em botões e menu, Regular no texto). Os arquivos ficam dentro do projeto (sem Google Fonts).
- **Componentes:** botão principal azul elétrico com texto branco e cantos levemente arredondados; botão secundário transparente, com texto navy e sublinhado ou borda discreta. Cartões brancos, com borda cinza clara, sombra muito leve e cantos pouco arredondados ("arquitetônico"). Ícones de linha, finos, no azul principal (desenhos do Lucide colados no HTML).
- **Elementos próprios, com moderação:** linhas geométricas (como as da imagem de referência, que contornam as telas), grade técnica, formas modulares, pequenos indicadores, detalhes de interface. Não pode virar painel de sistema.
- **Logo novo:** símbolo geométrico com o U de Upgrade, crescimento e blocos modulares (a imagem de referência mostra a direção: blocos formando um U que sobe). Precisa funcionar no cabeçalho, como favicon, em redes, em propostas e como ícone de app. Entregar o SVG, o favicon, o apple-touch-icon e a og-image novos.

## 6. Estrutura da página (aprovada pelo Marlon)

Menu: Início · Serviços · Como funciona · Projetos · Contato. Botão "Solicitar orçamento" à direita (leva ao Contato). No celular, menu adaptável.

1. **Topo (Início).** Selo "Estúdio de tecnologia". Título "Seu negócio merece um site **à altura**." (com "à altura" em azul elétrico). Texto: "Criamos sites profissionais, rápidos e estratégicos para transformar sua presença digital em novas oportunidades." Botões "Quero meu site" (Contato) e "Conhecer projetos" (Projetos). À direita, as 3 telas vivas (§7.1). Embaixo, os três diferenciais com ícone: Design sob medida ("Um site único para o seu negócio."), Rápido e responsivo ("Performance em todos os dispositivos."), Pronto para o Google ("Estrutura preparada para mecanismos de busca.").
2. **Por que ter um site.** A dor: o cliente procura no Google e não encontra a empresa; só Instagram não passa confiança. Sem números inventados.
3. **Serviços (tipos de site).** Página única, institucional e catálogo/vitrine. Cada tipo diz para quem serve e abre o site de exemplo correspondente (§7.2). Loja virtual não aparece.
4. **Simulador "Monte a prévia do seu site"** (§7.4).
5. **Como funciona.** O método: diagnóstico → versão beta → testes → aprovação → no ar → cuidado todo mês. Uma tela "se monta" etapa por etapa enquanto a pessoa desce (rascunho → cores → conteúdo → pronto), continuando a ideia do topo.
6. **Assinatura (como contratar).** O site é contratado como **assinatura de desenvolvimento e manutenção de sites**, não como hospedagem. Modelo do Marlon (2026-12-12):
   - taxa de adesão reduzida + mensalidade fixa;
   - a mensalidade inclui o desenvolvimento do site, diluído ao longo do contrato, e os serviços de todo mês: o site no ar, domínio, ajustes de texto e foto, pequenas melhorias e suporte técnico, com a Upgrade Lab cuidando de tudo;
   - contrato inicial de 12 meses; depois disso, renovação mês a mês, sem nova fidelidade;
   - cancelamento antes dos 12 meses segue as condições de rescisão do contrato.
   A comunicação destaca a **facilidade de contratar** (sem investir um valor alto de uma vez), a **previsibilidade dos custos** (valor fixo todo mês) e a **tranquilidade de ter suporte técnico**. Sem nenhum valor no site. Pode ter um desenho simples dos passos: adesão → site no ar → cuidado todo mês → depois de 12 meses, mês a mês.
7. **Projetos.** Vitrine 3D (notebook e celular que giram e inclinam com a rolagem) só com trabalho real: site da Reforlar e portfólio pessoal do Marlon. A chave `mostrarPortfolio` do `config.js` continua valendo.
8. **Quem está por trás.** Foto e texto do Marlon **exatamente como estão hoje** (o texto é dele). Só muda a roupa. O texto cita automação e IA ao contar a história dele: isso é história, não oferta, e fica. O teste "sem automação à venda" ignora esta seção. (Decisão do Claude; o Marlon pode mudar o próprio texto quando quiser.)
9. **Perguntas frequentes.** Reescritas para sites: quanto custa (adesão reduzida + mensalidade fixa; valores no orçamento sem compromisso), quanto tempo leva, preciso entender de tecnologia, atende fora da minha cidade, o que a mensalidade cobre (não é só hospedagem), tem fidelidade, segurança dos dados. As perguntas de automação e WhatsApp saem. As respostas de prazo e fidelidade seguem a §12.
10. **Contato.** Formulário (nome, empresa, o que precisa no site) que abre o WhatsApp com a mensagem escrita, com prévia ao vivo da mensagem (já existe hoje, só ganha roupa nova). Também tem link direto.
11. **Rodapé.** Logo, slogan, WhatsApp, Privacidade, Termos.

Botão flutuante do WhatsApp: continua (aparece quando a pessoa desce).

## 7. As partes que mostram o poder

### 7.1 Telas vivas do topo
- Três telas: computador com o exemplo institucional (arquitetura), tela com o exemplo de catálogo e celular com o exemplo de serviços. A composição é como a da imagem de referência, com profundidade, sombras discretas e linhas geométricas.
- Cada tela é HTML/CSS de verdade (mini-versão do site de exemplo), não uma foto da tela. As fotos dentro delas são imagens otimizadas.
- **Ao abrir:** as telas se montam uma vez: rascunho tracejado → blocos → cores → fotos e textos. Leva poucos segundos e não atrasa o título, que aparece na hora.
- **Depois:** flutuam de leve, inclinam um pouco seguindo o mouse (só no computador) e o celular rola o próprio conteúdo devagar.
- Uma legenda pequena e honesta: "Exemplos criados pela Upgrade Lab". Clicar numa tela abre o site de exemplo.
- Sem JS ou com "reduzir movimento": as telas aparecem prontas e paradas.
- No celular: a composição se reorganiza (por exemplo, o celular na frente com uma tela atrás) sem empurrar o título para fora da primeira tela.

### 7.2 Três sites de exemplo completos
- Ficam em `site/exemplos/<nome>/`, cada um com uma identidade própria (cores e letras do ramo), no mesmo nível de acabamento do site principal.
  - **Institucional, arquitetura/engenharia:** escritório sofisticado, várias seções (projetos, sobre, contato).
  - **Página única, empresa de serviços:** ramo escolhido pelo construtor (ex.: clínica, estética, escritório), focado em levar ao WhatsApp.
  - **Catálogo/vitrine de produtos:** produtos com filtro por categoria e detalhe do produto, **sem carrinho nem pagamento** (loja virtual não está à venda).
- Nomes de empresa inventados e simples, que não coincidam com marca conhecida.
- Em cada exemplo, uma faixa fixa e discreta: "Site de exemplo criado pela Upgrade Lab" + botão "Quero um site assim", que abre o WhatsApp da Upgrade Lab ("Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de [ramo].").
- Os botões de contato internos do exemplo não levam a um WhatsApp real de terceiro: levam ao mesmo "Quero um site assim" ou a uma âncora.
- Fora do Google (`noindex` e fora do sitemap), para não competir com o site principal nem parecer empresa real.
- Fotos de bancos com licença livre (Unsplash/Pexels), baixadas, convertidas para webp no tamanho certo e com o crédito no LEIAME.

### 7.3 Transições e movimento
- Biblioteca GSAP + ScrollTrigger e rolagem suave (Lenis), com os arquivos guardados no projeto.
- Entradas de seção com acabamento (revelar por máscara, subir com leve desfoque, linhas geométricas que se desenham).
- "Como funciona" com a tela que se monta presa na tela enquanto as etapas passam.
- Projetos com a vitrine 3D.
- **Transição de página** ao abrir um site de exemplo e ao voltar (View Transitions entre documentos, onde o navegador suporta; nos outros, abre normal).
- Movimento com propósito: nada pisca, nada gira à toa e o texto nunca espera a animação para poder ser lido.

### 7.4 O "4": simulador "Monte a prévia do seu site" (proposta do Claude)
- O visitante escreve o nome da empresa e escolhe o ramo (uma lista curta), um estilo (claro ou escuro) e uma cor de destaque. Uma tela de site ao lado muda na hora, com o nome dele no título.
- Botão "Quero um site assim": abre o WhatsApp com as escolhas ("Olá! Vi o site da Upgrade Lab. Montei uma prévia: empresa X, ramo Y, estilo Z, cor W.").
- Nada fica guardado. Sem JS, a seção mostra uma prévia pronta e o botão do WhatsApp normal.
- É ao mesmo tempo demonstração de tecnologia e um jeito de começar a conversa.

## 8. O que aproveitar e o que sai do código de hoje

**Aproveitar (com roupa nova):** `whatsapp.js` (montagem dos links, com reserva no `href`), `config.js` (só com o que ainda vale), formulário com prévia da mensagem e proteção contra HTML digitado, botão flutuante, `privacidade.html`, `termos.html` (texto revisado para "só sites"), foto e texto de "Quem está por trás", cartões da Reforlar e do portfólio, `robots.txt`, `sitemap.xml`, JSON-LD, og-image (nova), publicação pelo GitHub Actions, estrutura de testes (Python `unittest` + `node --test`).

**Sai:** máquina do topo e cenários do WhatsApp, painéis dos três serviços, abas e demonstrações de atendente e automação, fundo de malha com sinais, régua de tracinhos, cores laranja e verde, Sora e Inter, slogan antigo.

**Testes:** os testes de hoje descrevem o site antigo. Eles serão reescritos para o site novo, mantendo as verificações que continuam valendo (um h1, SEO, links do WhatsApp com reserva, links externos seguros, referências locais existem, imagens com alt, sem preço, sem Google Fonts, funciona sem JS, páginas legais, LEIAME) e acrescentando as novas (tokens da paleta, exemplos com faixa e `noindex`, sem texto de automação ou IA à venda, reduzir movimento).

## 9. Endereço do site

O site de hoje aponta `canonical`, `og:url`, JSON-LD, `robots.txt` e `sitemap.xml` para `https://upgradelabdf.com.br`. Esse domínio ainda não foi registrado. Até existir domínio próprio, todos esses endereços usam o endereço real: `https://marlon99henrique.github.io/upgrade-lab/`. O LEIAME explica os poucos lugares a trocar quando o domínio chegar. (Decisão do Claude.)

## 9b. Desempenho e qualidade

- Metas no celular (Lighthouse, modo mobile): Desempenho ≥ 90, Acessibilidade ≥ 95, Boas práticas ≥ 95, SEO ≥ 95, no site principal e nos exemplos.
- Título do topo visível sem esperar JS nem imagem. Fontes com `font-display: swap` e pré-carregamento da Manrope do título.
- Imagens em webp/avif, com largura e altura, carregamento preguiçoso fora da primeira tela.
- JS das animações carregado sem bloquear a página.
- Sem rolagem horizontal em nenhuma largura (320 px até tela grande).
- Conferência visual em 360, 390, 768, 1366×768, 1440 e 1920.

## 10. Como o trabalho é feito

- Ramo `site-novo`. O site no ar continua igual até o "sim" do Marlon para publicar.
- Equipe de agentes da pasta `sites` (diretor-de-arte → consultor-usabilidade → construtor → animador → revisor → testador). A pasta `sites/.claude/agents/` ainda não existe: instalar a equipe a partir de `_equipe-claude-code/` antes de começar.
- A direção de arte segue este documento e o briefing. A autoridade é: o que o Marlon disse > este documento > skills.
- Ao final: LEIAME reescrito para o Marlon mexer sozinho (como trocar textos, cores, exemplos e a chave `mostrarPortfolio`). Anotar no cérebro (`site.md`, `registro.md`, `painel.md`).

## 11. Deixado para o construtor

- Textos de apoio das seções (Por que site, Serviços, Mensalidade, Como funciona, Perguntas), em português simples, sem jargão e sem promessas inventadas. O Marlon revisa depois.
- O ramo do exemplo de serviços, os nomes inventados das três empresas de exemplo e a identidade visual de cada exemplo.
- A composição exata do topo no celular.
- Desenho final do logo, dentro da direção da §5.
- Detalhes de cada animação, dentro de §7.3 e das metas de §9.
- Se a seção "Por que ter um site" fica como seção própria ou como faixa curta entre o topo e Serviços.

## 12. Respostas do Marlon (2026-12-12)

- **Prazo:** o site fica no ar em até 10 dias corridos, contados depois que a Upgrade Lab recebe todas as informações, imagens, textos, logotipo e materiais. O prazo pode variar conforme a complexidade do projeto ou se o material atrasar.
- **Fidelidade:** contrato inicial de 12 meses; depois, renovação mensal sem nova fidelidade. Cancelamento antes disso segue as condições de rescisão do contrato. No site, dizer isso com clareza e sem esconder, num tom tranquilo (ex.: "O primeiro contrato é de 12 meses. Depois, segue mês a mês, sem fidelidade.").
- **Preços:** nenhum valor no site; serão definidos depois.
