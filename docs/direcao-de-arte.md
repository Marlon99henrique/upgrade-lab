# Direção de arte: site novo da Upgrade Lab

Data: 2026-12-12. Autor: diretor-de-arte.
Base: spec `docs/superpowers/specs/2026-12-12-site-novo-estudio-design.md` (§5 e §7), imagem `docs/referencia/2026-12-12-topo-referencia.png` e o "Visual oficial" de `upgrade-lab/site.md` no segundo cérebro.
Ordem de autoridade: o que o Marlon disse > spec > este arquivo > qualquer skill.
Skill usada: `frontend-design` (a `design-taste-frontend` não está instalada).

Este arquivo é lido pelas Tasks 2, 4, 5, 7, 8, 9, 10, 11 e 12. Os valores aqui são para usar como estão.

---

## Identidade

**Nome da identidade: "Planta que vira obra".**
Conceito: o site nasce como uma planta técnica de linhas finas e se monta em blocos azuis na frente do visitante, como uma obra bem-feita.

Por quê: a Upgrade Lab vende sites. A melhor prova é ver um site sendo construído com precisão. A planta técnica (linhas finas em ângulo reto, como na imagem de referência) passa "empresa séria de TI" sem cair em robô, circuito ou futurismo. Os blocos ligam com o logo (blocos formando um U) e com a ideia de crescer por partes.

**Para quem é:** dono de pequena ou média empresa (clínica, escritório, comércio, prestador de serviço) que ainda não tem site ou tem um site fraco. Não entende de tecnologia e não quer entender.

**O que precisa sentir em 5 segundos:** "Essa empresa é séria e o site dela é bonito de verdade. Eu quero um assim." Ele vê sites prontos no topo, não promessas.

**O único momento ousado:** as três telas vivas do topo, que se montam ao abrir. Todo o resto é calmo, alinhado e disciplinado, para não competir com elas. (A vitrine 3D de Projetos e o "Como funciona" repetem a ideia da montagem, sem inventar uma linguagem nova.)

### Referências (o que pegar de cada uma, nunca copiar)
1. **A própria imagem de referência do briefing:** a composição do topo (texto à esquerda, três telas sobrepostas à direita), as linhas de planta em ângulo reto e o corte diagonal para o navy.
2. **Páginas de produto da Stripe:** telas de interface de verdade, nítidas, compostas em leve perspectiva, com sombras macias e longas. Pegar o acabamento das sombras e a nitidez das telas.
3. **Plantas técnicas de arquitetura (cotas, eixos, marcas de corte):** linhas de 1 px, ângulos retos, pequenos quadrados nas pontas. Pegar só o traço, nunca a poluição de uma planta cheia.
4. **Estilo tipográfico suíço:** grade rígida, tudo alinhado à esquerda, títulos grandes e apertados, muito ar. Pegar o alinhamento e o ritmo.
5. **Páginas de produto da Apple:** movimento ligado à rolagem, calmo e preciso (vitrine 3D de Projetos e "Como funciona"). Pegar o ritmo lento e a ausência de efeitos gratuitos.

### O que evitar (neste site)
- Cara de template de agência ou de SaaS: cartões todos iguais com o mesmo raio e a mesma sombra, gradiente de fundo, "blob" colorido, ícone dentro de círculo colorido.
- Laranja, roxo, verde-limão, gradientes fortes, brilho neon, robôs, cérebros, circuitos, partículas, "matrix".
- Rótulo em caixa alta e letras espaçadas acima de todo título. O selo espaçado aparece **só no topo** (pedido do briefing). As outras seções começam direto pelo título.
- Números de destaque, depoimentos e logos de clientes: ainda não existem. Desde 2026-12-12 podem entrar como exemplo no protótipo (atrás de `modo: "prototipo"`, com a faixa "Prévia"), e somem quando o site for para `modo: "real"`, ao comprar o domínio.
- Fundo que se mexe atrás do texto. O fundo antigo (malha, sinais, luzes) saiu. O que se mexe são as telas e as linhas de planta, uma vez.
- Bolinhas vermelha, amarela e verde nas barras das janelas (como no macOS). Aqui elas são neutras (veja "## Topo").

---

## Cores

Os oito tons do briefing (com `--cor-branco` e `--cor-whatsapp`) são os tokens oficiais, já fixados no plano. Abaixo, a função de cada um e quatro tons **derivados** que este arquivo cria para resolver contraste e linhas. O construtor acrescenta os derivados em `cores-e-fontes.css` junto com os oficiais.

| Token | Hex | Função |
|---|---|---|
| `--cor-navy` | #101828 | fundo das seções escuras, cabeçalho dos exemplos na faixa |
| `--cor-off-white` | #F7F8FA | fundo claro principal |
| `--cor-branco` | #FFFFFF | cartões, seção "Quem está por trás" |
| `--cor-azul` | #315EF7 | botão principal, links, ícones, indicadores, "à altura." |
| `--cor-azul-royal` | #2447C7 | botão ao passar o mouse e ao apertar; link visitado |
| `--cor-azul-gelo` | #E9EFFF | fundo suave (ícone ativo) |
| `--cor-grafite` | #172033 | texto principal no claro |
| `--cor-cinza` | #667085 | texto de apoio no claro (só sobre off-white ou branco) |
| `--cor-borda` | #E4E7EC | bordas de cartão, divisórias, linha do cabeçalho |
| `--cor-whatsapp` | #25D366 | só o botão flutuante (ícone em navy, nunca branco) |
| `--cor-azul-claro` (derivado) | #8FA8FF | links, ícones pequenos e destaques **sobre navy** |
| `--cor-apoio-escuro` (derivado) | #A4AEC0 | texto de apoio sobre navy |
| `--cor-linha-planta` (derivado) | #C9D3E3 | linhas de planta e tracejado do "rascunho" no claro |
| `--cor-linha-escura` (derivado) | #2A3650 | linhas de planta e divisórias sobre navy |

**"Esperando" e "feito" neste site:** não há laranja nem verde. O estado "em montagem / rascunho" é o tracejado em `#C9D3E3` (no claro) ou `#2A3650` (no navy). O estado "pronto" é o azul `#315EF7` cheio. É a mesma lógica da montagem das telas.

**Contraste conferido (WCAG, texto normal precisa de 4,5:1):**
- #172033 sobre #F7F8FA: 15,3. #667085 sobre #F7F8FA: 4,68. #667085 sobre #FFFFFF: 4,97.
- #315EF7 sobre #F7F8FA: 4,85 (links e "à altura." passam). Branco sobre #315EF7: 5,15. Branco sobre #2447C7: 7,5.
- #F7F8FA sobre #101828: 16,7. #A4AEC0 sobre #101828: 7,9. #8FA8FF sobre #101828: 7,8.
- **Cuidado 1:** #315EF7 sobre #101828 dá 3,44: serve para ícone, bloco do logo e texto grande (24 px ou mais), **não** para texto pequeno nem link. Sobre navy, link e texto pequeno usam #8FA8FF.
- **Cuidado 2:** #667085 sobre #E9EFFF dá 4,32 (falha). Sobre azul-gelo, o texto de apoio usa #172033.
- **Cuidado 3:** branco sobre #25D366 dá 1,98. O ícone do WhatsApp no botão flutuante é #101828 (8,95).

## Letra

- **Manrope**, uma família só (briefing). Arquivo variável local `site/fonts/manrope-variavel.woff2` (pesos 200 a 800), `font-display: swap`, com `<link rel="preload">` no índice. Sem segunda família: a Manrope tem peso e largura de sobra, e uma família só deixa o site leve.
- Pesos: h1 800, h2 700, h3 600, botões e menu 500, texto 400. Destaque dentro do texto: 600 (nunca itálico).
- Escala (tokens em `cores-e-fontes.css`):

| Token | Valor | Uso |
|---|---|---|
| `--fs-h1` | `clamp(2.375rem, 0.9rem + 3.3vw, 4.5rem)` | título do topo (máx. 3 linhas no computador) |
| `--fs-h2` | `clamp(1.875rem, 1.2rem + 2.2vw, 3rem)` | títulos de seção |
| `--fs-h3` | `clamp(1.25rem, 1.1rem + 0.5vw, 1.5rem)` | títulos de cartão e de etapa |
| `--fs-destaque` | `clamp(1.0625rem, 0.95rem + 0.45vw, 1.3125rem)` | texto do topo e abertura de seção |
| `--fs-corpo` | `clamp(1rem, 0.96rem + 0.2vw, 1.0625rem)` | texto corrido |
| `--fs-pequeno` | `0.875rem` | legendas, rodapé, faixa dos exemplos |

- Altura de linha: h1 1.02, h2 1.1, h3 1.25, texto 1.6.
- Espaço entre letras: h1 -0.035em, h2 -0.025em, h3 -0.01em, texto 0. O selo do topo: +0.16em, caixa alta via CSS (`text-transform`), o HTML fica "Estúdio de tecnologia".
- Linha de texto com no máximo 65 caracteres (`max-width: 65ch`). Títulos h2 com no máximo 20ch.
- Tudo alinhado à esquerda. Centralizar só a legenda das telas e o rodapé no celular.

## Forma, espaço e componentes

- Largura do conteúdo: `--largura: 1200px`. Margem lateral: `clamp(1.25rem, 4vw, 2.5rem)`.
- Espaços (base 4 px): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Respiro de seção: `clamp(4rem, 3rem + 5vw, 8rem)` em cima e embaixo.
- Raios: `--raio: 6px` (botões, campos, cartões), `--raio-grande: 10px` (janelas das telas). Celular desenhado: 28 px. Nada de canto muito redondo.
- Sombras:
  - `--sombra-leve: 0 1px 2px rgba(16,24,40,.05), 0 1px 3px rgba(16,24,40,.06)` (cartões).
  - `--sombra-tela: 0 28px 56px -20px rgba(16,24,40,.30), 0 10px 20px -10px rgba(16,24,40,.14)` (telas do topo, vitrine).
- **Botão principal:** fundo #315EF7, texto branco Manrope 500 1rem, altura 52 px (48 no celular), padding 0 24 px, raio 6 px, seta Lucide `arrow-right` de 18 px depois do texto (pedido do briefing), espaço de 10 px. Passar o mouse: fundo #2447C7 e a seta anda 3 px para a direita.
- **Link secundário:** texto #172033 600, sublinhado de 1,5 px na cor do texto, 6 px abaixo. Passar o mouse: sublinhado e texto em #315EF7.
- **Cartão:** fundo branco, borda 1 px #E4E7EC, `--sombra-leve`, raio 6 px, padding 32 px (24 no celular). Os cartões **não** são todos iguais: em Serviços, o tipo de site ganha uma mini-tela no topo do cartão; nas perguntas não há cartão (lista com divisórias).
- **Ícones:** Lucide colado no HTML, traço 1,5, 24 a 28 px, cor #315EF7 (no navy, #8FA8FF). Sem círculo colorido atrás.
- **Linhas de planta (elemento próprio):** SVG com `stroke` 1 px #C9D3E3 (no navy #2A3650), sempre em ângulo reto, com um quadradinho de 5 px em #315EF7 em uma das pontas (o "indicador"). No máximo uma composição de linhas por seção. Marcadas com `data-linha` para se desenharem (veja "## Movimento").
- **Grade técnica:** só no fundo do topo, à direita, atrás das telas: grade de 48 px em linhas #E4E7EC com 40% de opacidade, que some em degradê para a esquerda (máscara), para nunca ficar atrás do texto.
- **Foco do teclado:** contorno 2 px #315EF7, afastado 3 px. No navy, #8FA8FF.

## Ritmo da página (superfícies)

| Seção | Fundo | Observação |
|---|---|---|
| Cabeçalho | #F7F8FA, borda inferior 1 px #E4E7EC | ao descer: `rgba(247,248,250,.86)` com desfoque de 12 px |
| Topo (`#inicio`) | #F7F8FA | termina no corte diagonal |
| Por que ter um site | #101828 | começa no corte diagonal |
| Serviços | #F7F8FA | três tipos, cada um com mini-tela |
| Como funciona | #101828 | a tela que se monta, presa |
| Assinatura | #F7F8FA | passos em linha |
| Projetos | #101828 | vitrine 3D |
| Quem está por trás | #FFFFFF | foto e texto do Marlon |
| Perguntas | #F7F8FA | lista com divisórias #E4E7EC |
| Contato | #101828 | formulário em painel branco |
| Rodapé | #101828 com borda superior 1 px #2A3650 | |

Os títulos de seção não têm rótulo em cima. Cada seção pode ter uma linha de planta que entra pela margem esquerda e dobra em ângulo reto até o título.

---

## Logo

**Ideia:** três blocos lado a lado formando um U. O braço da direita é o mais alto e tem o topo cortado em diagonal subindo para a direita (crescimento). O braço da esquerda é médio e o bloco do meio é o mais baixo (a base do U). É o U de Upgrade que sobe em degrau.

**Símbolo (`viewBox="0 0 40 40"`), cor única #315EF7, cantos retos:**
- Braço esquerdo: retângulo `x=0 y=18 width=11 height=22`.
- Base (meio): retângulo `x=14 y=29 width=11 height=11`.
- Braço direito: polígono `28,6 39,0 39,40 28,40` (topo inclinado: 6 à esquerda, 0 à direita).
- Espaço entre blocos: 3 unidades. Todos os blocos encostam em `y=40`.

**Logo completo (`site/img/logo.svg`, `viewBox="0 0 212 40"`):** o símbolo acima e, a 14 unidades dele (`x=54`), o texto "UPGRADE LAB" em Manrope, `font-size` 21, linha de base em `y=28`, espaço entre letras 0.01em. "UPGRADE" peso 800 e "LAB" peso 500, os dois em #172033 (no navy, #F7F8FA). O texto do SVG usa `font-family="Manrope, Arial, sans-serif"`.
- No cabeçalho: o símbolo vai como SVG inline (32 px de altura) e o nome como texto HTML ao lado (Manrope 800/500, 1.25rem), para ficar nítido com a fonte já carregada. No rodapé, a mesma montagem em branco.
- No navy, o símbolo continua #315EF7 (3,44:1 contra o fundo, passa para gráfico).

**Favicon (`site/img/favicon.svg`, `viewBox="0 0 32 32"`):** quadrado `rx=7` cheio de #315EF7 e o símbolo em branco, com blocos mais grossos para ler em 16 px:
- Braço esquerdo `x=6.5 y=14 width=5 height=12`; base `x=13.5 y=21 width=5 height=5`; braço direito polígono `20.5,9 25.5,6 25.5,26 20.5,26`.

**apple-touch-icon (180×180):** o favicon em tamanho grande (fundo #315EF7 sem cantos, o iOS arredonda), símbolo branco ocupando 56% da largura, centralizado.

**og-image (1200×630):** fundo #101828; grade técnica de 48 px em #2A3650 só na metade direita; linhas de planta em #2A3650 com dois quadradinhos #315EF7; à esquerda, o símbolo (120 px) em #315EF7, "UPGRADE LAB" em branco (Manrope 800/500, 64 px), o slogan "Tecnologia que impulsiona negócios." em #A4AEC0 (36 px) e a linha "Estúdio de tecnologia" em #8FA8FF (24 px, espaço entre letras +0.16em, caixa alta).

**Usos proibidos:** girar, trocar a ordem dos blocos, pôr sombra, usar degradê, usar o símbolo dentro de um círculo.

---

## Topo

### Computador (1024 px ou mais)
- Grade de 12 colunas na `--largura`. Texto nas colunas 1 a 6. Telas das colunas 6 a 12, passando um pouco da margem direita (até 4 vw), como na referência.
- **Selo:** quadrado 10×10 #315EF7, 12 px de espaço, "Estúdio de tecnologia" em `--fs-pequeno`, peso 600, #667085, caixa alta via CSS, +0.16em. Sem "Brasília".
- **Título:** "Seu negócio merece um site à altura." em `--fs-h1`, peso 800, #172033; "à altura." em #315EF7 (o ponto final também). Duas ou três linhas.
- **Texto:** `--fs-destaque`, #667085, até 34ch, 24 px abaixo do título.
- **Botões:** 32 px abaixo do texto. "Quero meu site" (botão principal) e, a 32 px, "Conhecer projetos" (link secundário).
- **Telas (`div.telas`):** caixa de proporção 16:11, largura `min(52vw, 760px)`, `perspective: 1600px`. Fundo: a grade técnica (veja "Forma") e as linhas de planta.
  - **Computador (`tela--computador`, arquitetura):** atrás e à esquerda, 74% da largura da caixa, topo a 0, `rotateY(-9deg) rotateX(2deg)`. Janela escura: barra #1B1E22 de 26 px com três bolinhas de 8 px em #3A3F46. Conteúdo: mini-site da Talude.
  - **Navegador (`tela--navegador`, catálogo):** à direita e mais embaixo, 62% da largura, topo a 24%, encostado na borda direita, `rotateY(-9deg) rotateX(2deg)`. Janela clara: barra #F2F2F0 com bolinhas #D5D7DC e uma barra de endereço #FFFFFF com borda #E4E7EC. Conteúdo: mini-site da Ondalta.
  - **Celular (`tela--celular`, serviços):** na frente, entre os dois, 23% da largura, de 30% a 100% da altura, à esquerda do centro (a 38% da largura), `rotateY(-5deg)`. Moldura #101828 de 7 px, raio 28 px, ilha de 24×6 px no alto. Conteúdo: mini-site da Prumo, mais alto que a janela, para rolar sozinho.
  - Sombra de todas: `--sombra-tela`. O celular ganha mais uma sombra mais curta: `0 4px 10px rgba(16,24,40,.18)`.
  - Ao passar o mouse numa tela (computador): ela sobe 6 px e a sombra cresce um pouco. O cursor é de link.
  - **Legenda:** `p.telas__legenda` "Exemplos criados pela Upgrade Lab", `--fs-pequeno`, #667085, abaixo das telas, alinhada à direita, com o quadradinho azul de 6 px antes.
- **Linhas de planta do topo:** três trilhas em SVG atrás das telas, como na referência: uma desce do cabeçalho em ângulo reto até o topo do navegador; uma contorna a base do computador e segue para a esquerda até a altura dos botões; uma sai do lado direito em degrau. Cada uma com um quadradinho #315EF7 na ponta.
- **Diferenciais (`ul.diferenciais`):** abaixo, em toda a largura, 3 colunas separadas por traços verticais de 1 px #E4E7EC (48 px de altura). Ícone Lucide 28 px #315EF7 à esquerda, título peso 600 #172033, frase `--fs-pequeno` #667085. Ícones: `gem` (Design sob medida), `zap` (Rápido e responsivo), `search-check` (Pronto para o Google; não usar gráfico subindo, que sugere resultado).
- **Corte diagonal:** o fim do topo é um SVG `<svg class="corte" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">` com o polígono `0,40 520,120 1440,20 1440,120 0,120` preenchido de #101828 (um "V" raso, como na referência). Não usar `clip-path` para isso (o teste de movimento seguro proíbe `clip-path` fora de `.movimento-ligado`). Duas linhas de planta #2A3650 começam no navy logo abaixo do corte.
- **Altura em 1366×768:** cabeçalho 72 px; o título, o texto e os dois botões terminam antes de 768 px. Os diferenciais podem ficar na dobra.

### Tablet (600 a 1023 px)
- Uma coluna: selo, título, texto, botões e, abaixo, as três telas na mesma composição (caixa com 100% da largura, proporção 16:10), depois os diferenciais em 3 colunas (ou 1 coluna abaixo de 760 px).

### Celular (até 599 px)
- Ordem e tamanhos em `docs/usabilidade.md` → "## Topo no celular". A composição: **computador atrás** (88% da largura, sem rotação 3D, encostado à esquerda) e **celular na frente** (36% da largura, embaixo à direita, passando 16 px da base do computador). O navegador fica com `display: none` nesta largura (o link dele continua na seção Serviços).
- Sem perspectiva nem inclinação no celular. As linhas de planta se reduzem a uma só, atrás das telas.

### O que vai dentro de cada tela (mini-sites)
Todas as telas usam **só a Manrope** (não carregar as fontes dos exemplos no topo, para o site ficar rápido). As cores são as do exemplo. Cada tela tem as quatro camadas `data-camada`:
- `rascunho`: caixas com borda 1 px tracejada (#C9D3E3 nas claras, #3A3F46 na escura) marcando onde vão título, foto e botões.
- `blocos`: as mesmas caixas cheias de cinza (#E4E7EC nas claras, #2A2E33 na escura).
- `cores`: os fundos e o botão nas cores do exemplo.
- `conteudo`: fotos e textos.
No HTML final, todas aparecem empilhadas e o resultado visível é o site pronto (a camada `conteudo` cobre as outras).

- **Computador (Talude):** fundo #141613; menu com o nome "Talude" à esquerda e "Projetos · Sobre · Contato" à direita (#9EA39A); título "Projetos que nascem do terreno." em #ECEDE8 (peso 700, caixa alta, +0.04em); botão contornado #C4CBA6 "Ver projetos"; à direita, foto da casa moderna à noite; embaixo, faixa com duas fotos de interiores.
- **Navegador (Ondalta):** cabeçalho branco com "Ondalta" e "Fones · Caixas · Relógios · Acessórios"; faixa escura #121316 com o fone em destaque à direita e o título "Som sem fio, do jeito certo." em #F2F2F0; botão #C8322B "Ver catálogo"; embaixo, grade de 4 produtos em cartões #FFFFFF sobre #F2F2F0.
- **Celular (Prumo):** fundo #F4F7F6; menu com "Prumo" e ícone de menu; título "Seu corpo em prumo." em #0F3D3A; texto curto; botão #1E7A68 "Agendar avaliação"; foto do estúdio de pilates; depois mais dois blocos (tratamentos, horários) para o celular ter o que rolar.

---

## Exemplo: arquitetura

- Nome: Talude Arquitetura
- Pasta: `site/exemplos/arquitetura/`. `<title>`: "Talude Arquitetura · Site de exemplo".
- Ramo: escritório de arquitetura residencial e interiores (institucional, várias seções).
- Conceito: **"Terreno à noite"**. Talude é a encosta do terreno: a casa nasce do lugar. Site escuro, calmo, com fotos grandes de casas iluminadas por dentro, como na tela escura da referência.
- Busca do nome (2026-12-12): não há escritório conhecido "Talude Arquitetura". Evitado "Vão Livre", que lembra o escritório Vão (SP).

**Paleta**
| Papel | Hex |
|---|---|
| fundo noite | #141613 |
| superfície (cartões, rodapé) | #1F221E |
| texto claro | #ECEDE8 |
| texto de apoio no escuro | #9EA39A (7,1:1) |
| destaque líquen (botões, linhas, números de projeto) | #C4CBA6 (10,8:1 no fundo; texto do botão em #141613) |
| seção clara (Sobre) fundo | #ECEDE8 |
| texto na seção clara | #141613; apoio #5C6157 (5,4:1) |

**Letra:** **Archivo** (Google Fonts, licença OFL), uma família só, com eixo de largura. Baixar `https://cdn.jsdelivr.net/fontsource/fonts/archivo:vf@latest/latin-wdth-normal.woff2` (pesos e larguras; ~90 KB) para `site/exemplos/arquitetura/fonts/archivo-variavel.woff2`. Títulos: peso 600, `font-stretch: 125%` (larga), caixa alta via CSS, +0.04em. Texto: peso 400, largura 100%. Se o arquivo não tiver o eixo de peso, usar o de peso (`latin-wght-normal.woff2`) para o texto e o de largura só nos títulos.

**Seções:** cabeçalho (nome + Projetos, Sobre, Contato) · topo com foto de casa à noite em tela cheia, título "Projetos que nascem do terreno." e botão "Ver projetos" · Projetos (grade assimétrica de 5 projetos com nomes inventados, tipo e uma frase; sem área, sem valor, sem prêmio) · Sobre (seção clara: como o escritório trabalha em 3 passos — escuta, projeto, acompanhamento da obra) · O que fazemos (residencial, interiores, reforma) · Contato (texto e botão com o rótulo visível "Quero um site assim" e `data-wa="exemploArquitetura"`; sem endereço, telefone ou e-mail) · rodapé.

**Detalhe próprio:** linhas finas #C4CBA6 com 30% de opacidade que marcam os cantos das fotos, como cantoneiras de prancha.

**Fotos (Unsplash/Pexels):** "modern house night exterior", "minimalist concrete living room", "modern house on hillside", "architect sketch plans desk".

**Versão premium (2026-12-16, ramo `talude-premium`):** mesmas cores, letra, fotos e textos; muda o desenho e o movimento.
- Seções na ordem: topo · manifesto · projetos · corte · sobre · o que fazemos · contato. Cada seção tem um rótulo numerado (00 a 06) com traço, como prancha.
- Topo em tela cheia começando por trás do cabeçalho (que fica transparente até rolar), com curvas de nível finas desenhadas por cima da foto, etiqueta "Corte A–A / Escala 1:50" e ficha 01 Residencial · 02 Interiores · 03 Reforma no pé.
- Manifesto: uma frase grande que acende palavra por palavra ao rolar.
- Corte: desenho em linhas (terreno, base, casa, luz) que se monta ao rolar, com as etapas A a D; no computador a seção fica presa na tela enquanto o desenho se completa.
- O que fazemos: linhas grandes numeradas; no computador com mouse, a foto do serviço segue o cursor; no celular a foto aparece na linha.
- Contato com foto de fundo em tela cheia; rodapé com "Talude" gigante e o corte.
- Movimento em `talude.js`, só quando a classe `movimento-ligado` está no `<html>` (sem JS ou com movimento reduzido, a página aparece inteira e parada, com o corte já desenhado).

---

## Exemplo: serviços

- Nome: Prumo Fisioterapia e Pilates
- Pasta: `site/exemplos/servicos/`. `<title>`: "Prumo Fisioterapia e Pilates · Site de exemplo".
- Ramo escolhido: **clínica de fisioterapia e estúdio de pilates** (página única). Por quê: é um negócio local comum, que vive de agendamento pelo WhatsApp, e rende fotos claras e bonitas.
- Conceito: **"Corpo em prumo"**. O prumo é o fio com um peso na ponta que marca a vertical: postura, alinhamento, calma. Na versão premium (dez/2026) ele aparece três vezes: descendo ao lado da foto em arco do topo (o peso chega balançando e para), ligando os três passos da avaliação (o fio se enche com a rolagem) e parando em cima do botão da chamada final.
- Busca do nome (2026-12-12): não há marca conhecida "Prumo Fisioterapia" ou "Prumo Pilates". Evitados "Alonga" e "Eixo", que já existem como estúdios.

**Paleta**
| Papel | Hex |
|---|---|
| fundo névoa | #F4F7F6 |
| superfície | #FFFFFF |
| areia (O espaço, avisos) | #EEE8DF (texto de apoio #4A5F5B, 5,3:1) |
| texto (verde-petróleo escuro) | #0F3D3A (11,1:1) |
| texto de apoio | #4F6662 (5,7:1) |
| destaque (botões, itálico dos títulos) | #1E7A68 (texto branco 5,2:1) |
| fundo suave / botão claro no escuro | #DCEAE4 (texto em #0F3D3A) |
| seções escuras (Avaliação, chamada final) | #0B2F2C, texto #F4F7F6, apoio #B8D4CB, destaque #8FD1BD |
| rodapé | #072220 |
| latão (o peso do prumo, pontinhos) | #B08D57 (só enfeite, nunca texto) |

**Letra:** títulos em **Instrument Serif** (OFL; normal e itálico, peso 400), o itálico em verde é a "voz" da marca ("em *prumo*", "*avaliação*"). Arquivos `fonts/instrument-serif.woff2` e `fonts/instrument-serif-italico.woff2`, do pacote `@fontsource/instrument-serif` (recorte latin). Texto em **Lexend** (OFL), `fonts/lexend-variavel.woff2`, peso 400.

**Seções (página única, tudo leva ao WhatsApp):** cabeçalho de vidro com o peso do prumo ao lado do nome e o botão "Agendar avaliação" · topo em tela cheia: rótulo, título "Seu corpo em prumo." gigante, botão, três pilares (avaliação sem pressa, sessões individuais, turmas pequenas) e a foto do estúdio num arco, com o fio ao lado · 01 Tratamentos: no computador a foto fica parada num arco e troca para o tratamento que está no meio da tela; no celular cada tratamento mostra a sua foto · 02 Como é a primeira avaliação (escura, 3 passos num fio que se enche) · 03 O espaço (areia, duas fotos sobrepostas, andando um pouco mais devagar que a página) · 04 Horários (cartão branco, marcado como exemplo) · 05 Perguntas (3, abrem com animação) · chamada final escura com o peso parando sobre o botão · rodapé com "Prumo" gigante. Os botões têm o rótulo visível "Agendar avaliação" e usam `data-wa="exemploServicos"` (abre o WhatsApp da Upgrade Lab) ou levam à âncora da chamada final.

**Movimento:** `prumo.js` (sem biblioteca). Nada começa escondido: as entradas só valem depois da classe `movimento-ligado` no `<html>`, e nada disso roda com "reduzir movimento" (a troca de foto dos tratamentos continua, sem esmaecer).

**Melhorias de 2026-12-22:** o menu mostra a seção atual e fecha ao tocar num item; no celular o cabeçalho sai ao descer · fotos novas, sem repetir (aula no aparelho em Tratamentos, sala inteira em O espaço) · "Agendar [tratamento]" em cada tratamento leva ao fim da página com a escolha feita · Horários com "hoje", "aberto agora" (hora de Brasília) e endereço de exemplo, iguais aos do atendimento de exemplo da página principal · 5 perguntas · chamada final com o painel "Monte o seu pedido" (procura, dia, período), que mostra a mensagem que a clínica receberia; sem JavaScript o painel não aparece e fica só o botão · botão do WhatsApp no canto, que some enquanto o botão do topo ou o painel do pedido estão na tela · os botões de WhatsApp da clínica não abrem nada e mostram o aviso "Página de exemplo" (só o "Quero um site assim" da faixa abre o WhatsApp da Upgrade Lab) · barra de rolagem em verde e latão · o peso do prumo balança com a rolagem e com o mouse, e para.

**Sem:** nomes de profissionais, registro profissional, antes e depois, preços, depoimentos.

**Fotos (Unsplash/Pexels):** "pilates reformer studio bright", "physiotherapist treatment session", "pilates studio plants natural light", "stretching mat pilates".

---

## Exemplo: móveis

- Nome: Vitta Móveis
- Nível 2, site com catálogo. Era "Cedro e Vime" até 2026-12-25; foi refeito como site de cliente real, a pedido do Marlon.
- Conceito: **a parede é a página**. O visitante pinta a sala no topo e o site inteiro (fundos, catálogo, ficha e medidor) nasce dessa cor.
- Letras: Young Serif nos títulos (pesada, de catálogo dos anos 60) e Figtree no texto.
- Cores: quatro tintas, azul varanda `#8DAEC5`, manteiga `#DDB560`, oliva `#98A06C` e rosa antigo `#D39C94`. Texto e botões em azul-tinta `#1B2233`. Fundos claros são a própria tinta com branco, nunca bege.
- Movimento-assinatura: o rolo de tinta (a cor nova entra em seis faixas, uma descendo e outra subindo).
- Seções: topo com as tintas; "Entre. A casa está montada." (quatro ambientes; no computador a rolagem anda pela casa, no celular é com o dedo); catálogo com 12 peças; "Cabe na sua parede?" (móveis em escala real, com a medida do visitante); materiais de perto; três passos; perguntas; a loja à noite, com a mesma sala do topo e a luminária acesa.
- Imagens: todas em 3D, feitas no Blender com modelos livres da Poly Haven. O sofá e o banco são modelados por nós. Mesma câmera e mesma luz em tudo.
- Evitar: foto de banco com gente posando, preço, selo de desconto, bege com serifa fina.

## Exemplo: barbearia

- Nome: Lord's Barber
- Nível 4, site com agendamento. Era "Navalha 12" até 2026-12-25; foi refeito no nível da Vitta, a pedido do Marlon.
- Conceito: **"Sente-se como um lorde"**. A cadeira de barbeiro é a página: gira com a rolagem e para de frente, livre, na hora de agendar.
- Letras: Rozha One nos títulos (letreiro gordo de barbearia antiga) e Schibsted Grotesk no texto.
- Cores: verde-garrafa `#17402F` e noite `#0F2C23`, osso `#F1EBDD`, vinho `#8E2430` do couro e latão `#D9B36C`. A agenda fica em fundo claro `#E3EAE0`.
- Movimento-assinatura: o giro da cadeira (`giro.js`, 192 fotos no computador e 144 no celular, presas à rolagem desde o primeiro toque; a placa de vídeo desenha as posições entre uma foto e outra, com o `caminho-*.webp` tirado do modelo 3D, e fotos finas entram quando para). No celular a sala tem a altura da tela cheia (`lvh`): quando a barra do navegador some, o chão se dissolve no verde escuro, sem corte. Coisas vivas: listras do poste, luz das luminárias, ponto verde de "próxima vaga" e o carimbo "Reservado".
- Seções: o giro em quatro cenas; serviços, que passam um a um com a rolagem, com o vídeo trocando junto (no celular os quatro ficam abertos e o vídeo segue a leitura); três barbeiros, cada um com a sua cadeira; a agenda (serviço, barbeiro, dia, horário e o cartão com a mensagem pronta); a casa, com "aberto agora" e perguntas.
- No celular: a barra "Livre amanhã, 9h / Reservar" anda junto e some quando a agenda está na tela.
- Imagens: a sala é 3D, feita no Blender com modelos livres da Poly Haven. Vídeos do Mixkit.
- Os botões de agendar levam à agenda já com a escolha feita. Horários ocupados são inventados por uma conta com a data; domingo, 25/12 e 1/1 fecham.
- Evitar: preto com tijolo aparente, caveira, navalha cruzada, letra de tatuagem.

## Exemplo: moda

- Nome: Vellora
- Nível 3, catálogo com carrinho. Moda feminina chique. Ideia do Marlon (2026-12-25): a pessoa escolhe a roupa e ela aparece no manequim.
- Conceito: **"Vista antes de pedir"**. A página é o provador: cortina, manequim de vitrine e a arara ao lado.
- Letras: Tenor Sans nos títulos (etiqueta de roupa, elegante e sem serifa) e Hanken Grotesk no texto.
- Cores: lavanda da cortina `#D9CFDF`, berinjela `#2A1424`, carmim `#A3123A` nos botões e champanhe da seda `#E4CDA4`.
- Movimento-assinatura: a cortina. Ela abre quando a página chega e fecha e abre no "Monte por mim". Cada peça cai no corpo ao ser escolhida; o casaco chega de lado.
- Seções: provador (4 de cima, 3 de baixo, casaco, vestido, 3 cores cada); quatro looks prontos por ocasião; coleção com filtro e troca de cor; fotos de perto; perguntas. O "Meu pedido" abre do lado e mostra a mensagem do WhatsApp.
- No celular: o botão "Pôr o look no pedido" anda junto enquanto o provador está na tela.
- Imagens: 3D feito no Blender com corpo e roupas da comunidade MakeHuman (créditos no rodapé e em `creditos-imagens.md`). Cada peça é uma camada com a própria sombra, na mesma câmera.
- Evitar: tamanho e medidas do corpo (pode ofender; o Marlon tirou em 2026-12-25, fica para a conversa com a loja), bege com serifa fina, preço, selo de desconto, modelo de banco posando.

## Exemplo: cafés

- Nome: Grão Alto
- Nível 5, loja virtual. Amarelo `#F3C53C` e café `#2B1A0E`, títulos em Instrument Serif e texto em Geist. O carrinho fica sempre à vista.

## Exemplo: oficina

- Nome: Rota Nove
- Nível 6, área do cliente. Azul-noite `#0D1F3C` e azul `#0B5BD3`, letra Geist. Parece um aplicativo: menu ao lado e o conserto em etapas.

## Exemplo: catálogo

- Nome: Ondalta
- Pasta: `site/exemplos/catalogo/`. `<title>`: "Ondalta · Site de exemplo". Subtítulo na página: "Áudio e acessórios". O nome não usa a palavra "loja".
- Ramo: catálogo de fones, caixas de som e acessórios (como a tela de eletrônicos da referência). Filtro por categoria e detalhe do produto. Desde 2026-12-25 é a **loja virtual** da vitrine: preço, carrinho, entrega, pagamento e acompanhamento, tudo de mentira (`loja.js`). Nada é cobrado e a página não pede nenhum dado.
- Conceito: **"No ar"**. A luz vermelha de "gravando / no ar" dos estúdios de som vira o destaque. Fotos de produto em fundo escuro, catálogo claro e organizado.
- Busca do nome (2026-12-12): nenhuma marca "Ondalta" encontrada.

**Paleta**
| Papel | Hex |
|---|---|
| fundo claro | #F2F2F0 |
| superfície (cartões de produto) | #FFFFFF |
| texto | #121316 (16,6:1) |
| texto de apoio | #5E6168 (5,5:1) |
| destaque vermelho "no ar" (botões, filtro ativo) | #C8322B (texto branco 5,3:1) |
| faixa escura (topo, destaque de produto) | #121316 com texto #F2F2F0 e apoio #A0A3AA |
| vermelho no escuro (pequenos detalhes) | #FF6B61 (6,7:1) |

**Letra:** **Geist** (Google Fonts, OFL), uma família só. Baixar `https://cdn.jsdelivr.net/fontsource/fonts/geist:vf@latest/latin-wght-normal.woff2` para `site/exemplos/catalogo/fonts/geist-variavel.woff2`. Títulos peso 600, -0.03em. Nome do produto peso 500. Texto 400.

**Seções:** cabeçalho ("Ondalta" + categorias) · topo escuro com o fone em destaque, título "Som sem fio, do jeito certo." e botão "Ver catálogo" · Catálogo: filtros `Todas · Fones · Caixas de som · Relógios · Acessórios` (botões com `aria-pressed`; o ativo fica #C8322B com texto branco) e grade de 8 a 12 produtos (foto, nome inventado sem marca real, categoria, uma frase) · detalhe do produto em `<dialog>` (foto maior, três características em palavras, botão com o rótulo visível "Consultar disponibilidade" e `data-wa="exemploCatalogo"`) · Como pedir (3 passos: escolher, chamar no WhatsApp, combinar a entrega) · rodapé.

**Sem:** promoção, desconto, avaliação de cliente, números técnicos inventados (horas de bateria, watts). Fotos sem logo de marca visível.

**Fotos (Unsplash/Pexels):** "black over-ear headphones dark background", "portable bluetooth speaker product", "minimal smartwatch product shot", "wireless earbuds case product".

---

## Faixa dos exemplos (compartilhada)

- `aside.faixa-exemplo`, primeira coisa do `<body>` de cada exemplo. Fundo #0E1113, texto #F3F4F6, letra Inter (cores atuais da marca desde 2026-12-22), em `0.875rem`, altura 44 px no computador.
- Da esquerda para a direita: símbolo da Upgrade Lab (16 px, claro com a barra âmbar), "Site de exemplo criado pela Upgrade Lab", link "Voltar para a Upgrade Lab" (#E5A93C, sublinhado) e, à direita, o botão com o rótulo visível "Quero um site assim" e `data-wa="exemplo<Nome>"` (`exemploArquitetura`, `exemploServicos` ou `exemploCatalogo`) (#E5A93C, texto #0E1113, 36 px de altura; 44 px em toque).
- No computador (720 px ou mais; no código, `exemplos.css`, ficou 720 px porque em 600 px a faixa em uma linha não cabia), `position: sticky; top: 0` e o cabeçalho do exemplo gruda logo abaixo dela. No celular, a faixa fica no alto, sem grudar, em duas linhas (texto em cima, link e botão embaixo).
- A faixa usa a Manrope do site principal (`../../fonts/manrope-variavel.woff2`), não a fonte do exemplo, para ficar claro que é da Upgrade Lab.

---

## Demonstrações e a mensagem do WhatsApp

**Barra de rolagem (2026-12-22):** todo site tem a sua, nas cores dele. Upgrade Lab em âmbar, Prumo em verde e latão, Talude em líquen, Ondalta em vermelho. Desde 2026-12-25 a cor vale também no celular (`--barra-celular` ou `--barra-alto`); no iPhone a barra pode continuar cinza.

**Vitta no celular (2026-12-25):** os ambientes se arrastam com o dedo. Aviso "Arraste para o lado" sobre a foto (some no primeiro arraste), um empurrãozinho na primeira vez e setas com o nome do ambiente ("1 de 4"). A rolagem que anda de lado fica só no computador. Nos dois, os nomes dos móveis ficam sempre à vista, pulam quando chegam na tela e cada botão solta um anel de leve.

**Convite do carrossel (2026-12-25):** na vitrine dos Sites no celular, nada de texto mandando passar para o lado. Quem avisa é o aviso "Arraste para o lado" e um empurrãozinho nas telas; os dois somem no primeiro arraste. A fileira de setas e barrinhas embaixo da tela foi retirada a pedido do Marlon.

**Menu das soluções (2026-12-25):** no celular, some ao descer e volta ao subir, junto com o menu principal. Nos botões que levam a um começo ("Próximo"), os dois aparecem.

**Surgimento (2026-12-25):** todo site tem: textos e fotos sobem e aparecem ao entrar na tela. Nos exemplos novos é só pôr `data-surge` (o próprio elemento) ou `data-surge-filhos` (um filho depois do outro) no HTML e chamar `../surgir.js`. Quem pede menos movimento vê tudo parado.

**Distância dos lados (2026-12-25):** igual em todos os sites. Em tela larga o conteúdo para em 1240px, no meio da tela, e alinha com a faixa preta. Fotos e fundos podem ir até a borda; texto, menu e botões não. A medida é `--margem-padrao`, em `site/exemplos/exemplos.css`.

**Desde 2026-12-22**, nos três sites de exemplo só o "Quero um site assim" da faixa abre o WhatsApp. Os botões do negócio inventado ("Agendar avaliação", "Consultar disponibilidade", "Falar com o escritório") têm `data-so-exemplo`, não abrem nada e mostram o aviso "Página de exemplo".

Cada demonstração termina numa conversa. `exemploArquitetura`, `exemploServicos` e `exemploCatalogo` são **chaves** de `CONFIG.mensagens` (Task 3), usadas no atributo `data-wa`. "Quero um site assim", "Agendar avaliação" e "Consultar disponibilidade" são só **rótulos visíveis** dos botões: o rótulo muda, a chave não. O texto sugerido de cada chave:
- Exemplo de arquitetura (`exemploArquitetura`): "Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de arquitetura."
- Exemplo de serviços (`exemploServicos`): "Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de clínica de fisioterapia e pilates."
- Exemplo de catálogo (`exemploCatalogo`): "Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de catálogo de produtos."

---

## Movimento

Bibliotecas: GSAP 3 + ScrollTrigger, Lenis, View Transitions. O título do topo (`h1`) **nunca** é animado. Nenhum texto espera a animação para poder ser lido.

### Regra de ouro: visível por padrão
- **Tudo aparece pronto por padrão**: telas do topo, camadas, títulos h2, cartões, linhas de planta, a tela de "Como funciona" e o botão flutuante do WhatsApp. Sem JS, com GSAP fora do ar ou com "reduzir movimento", o visitante vê tudo, parado.
- **Nenhum estado inicial escondido fica no CSS solto.** Todo estado inicial escondido, cortado, deslocado ou transparente é colocado de um destes dois jeitos:
  1. pelo GSAP na hora (`gsap.from()` / `gsap.fromTo()` com `immediateRender: true`, ou `gsap.set()`), dentro do `movimento.js`, depois de pôr `movimento-ligado` no `<html>`; ou
  2. por uma regra de CSS cujo seletor começa com `html.movimento-ligado` (no `movimento.css`).
- **Se a animação falhar depois de a classe entrar**, o conteúdo termina visível: o `movimento.js` monta cada parte dentro de `try/catch`; no `catch`, chama `gsap.set(alvos, { clearProps: LIMPAR })` nos alvos daquela parte (`LIMPAR` é a lista das propriedades que o movimento mexe: transform, opacity, clip-path, filtro, visibilidade e o traço das linhas; não usa "all", porque isso apagaria o `style` inteiro, onde as caixas das telas guardam `--x`, `--y`, `--l` e `--a`) e, se o erro for geral, tira `movimento-ligado` do `<html>`. A linha do tempo do topo, se der erro, vai para o fim (`timeline.progress(1)`).
- Elementos que já estão acima da tela quando a página abre (ex.: o visitante chegou por um link `#contato`) recebem o estado final na hora, sem animar (o ScrollTrigger com `once: true` já toca o que passou do ponto; conferir).
- Coluna "Estado inicial" da tabela: quem coloca e onde. "—" quer dizer que nada é escondido.

Curvas (nomes do GSAP; equivalentes em CSS entre parênteses):
- **saída**: `expo.out` (`cubic-bezier(0.16, 1, 0.3, 1)`): entradas e revelações.
- **suave**: `power3.out` (`cubic-bezier(0.22, 1, 0.36, 1)`): respostas a mouse e clique.
- **vai-e-volta**: `sine.inOut` (`cubic-bezier(0.37, 0, 0.63, 1)`): flutuação e rolagem do celular.
- **traço**: `power2.inOut` (`cubic-bezier(0.45, 0, 0.55, 1)`): linhas de planta.

### Montagem das telas do topo (linha do tempo exata)
O tempo 0 é 150 ms depois do `DOMContentLoaded`. As fases **se sobrepõem** (cada uma começa antes de a anterior acabar). Cada tela tem um atraso: computador +0,00 s, navegador +0,15 s, celular +0,30 s. Os tempos abaixo são **dentro de cada tela** (somar o atraso da tela):

| Camada | Começa | Dura | Termina | Curva | O que acontece |
|---|---|---|---|---|---|
| `rascunho` | 0,00 s | 0,50 s | 0,50 s | traço | o tracejado se desenha (`stroke-dashoffset` ou largura da borda de 0 a 100%) |
| `blocos` | 0,35 s | 0,55 s (cada bloco 0,40 s, intervalo 0,05 s, até 4 blocos) | 0,90 s | saída | cada bloco cresce de baixo para cima (`scaleY` 0→1, origem embaixo) |
| `cores` | 0,80 s | 0,45 s | 1,25 s | suave | a camada aparece (opacidade 0→1); o `rascunho` some junto (opacidade 1→0) |
| `conteudo` | 1,15 s | 0,65 s | 1,80 s | saída | fotos revelam por máscara de baixo para cima; textos sobem 8 px e aparecem |

Fim de cada tela: computador 1,80 s, navegador 1,95 s, **celular 2,10 s**. Total: **2,10 s** depois do tempo 0, ou seja, **2,25 s depois do `DOMContentLoaded`** (dentro dos ~2,5 s da spec). As linhas de planta do topo (linha 2 da tabela) se desenham de 0,2 s a 1,4 s e o quadradinho azul aparece de 1,4 s a 1,60 s, antes disso. A flutuação (linha 3) começa quando cada tela termina.

**No celular (até 599 px, só computador e celular aparecem):** mesmas fases, tempos menores. Atrasos: computador +0,00 s, celular +0,15 s.

| Camada | Começa | Dura | Termina |
|---|---|---|---|
| `rascunho` | 0,00 s | 0,35 s | 0,35 s |
| `blocos` | 0,25 s | 0,40 s | 0,65 s |
| `cores` | 0,55 s | 0,30 s | 0,85 s |
| `conteudo` | 0,80 s | 0,50 s | 1,30 s |

Total no celular: **1,45 s** depois do tempo 0 (1,60 s depois do `DOMContentLoaded`).

**Estado inicial da montagem:** colocado pelo GSAP na hora (`gsap.set` no começo da linha do tempo): `rascunho` com o traço em 0, `blocos` com `scaleY: 0`, `cores` e `conteudo` com opacidade 0. Nada disso existe no CSS. Sem JS, as quatro camadas aparecem empilhadas e o site pronto fica por cima.

### Tabela do movimento

| # | Animação | Onde | Duração | Curva | Estado inicial | Detalhe |
|---|---|---|---|---|---|---|
| 1 | Montagem das telas | topo, ao abrir, uma vez | 2,10 s (1,45 s no celular) | por fase | GSAP na hora (veja acima) | linha do tempo exata acima |
| 2 | Linhas de planta do topo | topo | 1,2 s, de 0,2 s a 1,4 s | traço | GSAP na hora (`strokeDashoffset` = comprimento) | desenham junto com a montagem; o quadradinho azul aparece no fim (0,2 s) |
| 3 | Flutuação | as três telas, depois da montagem | 6 s / 7 s / 5,5 s, vai e volta sem parar | vai-e-volta | — | sobe e desce 6 px, cada tela num tempo diferente |
| 4 | Celular rola sozinho | conteúdo da tela do celular | 14 s para descer, pausa 2 s, volta | vai-e-volta | — | para quando o mouse está em cima da tela |
| 5 | Inclinar com o mouse | `div.telas`, só com `(pointer: fine)` e 1024 px ou mais | 0,8 s (`gsap.quickTo`) | suave | — | no máximo 4° em Y e 3° em X; volta ao normal quando o mouse sai |
| 6 | Entradas de seção | `[data-entrada="mascara"]` (títulos h2) | 0,9 s | saída | GSAP na hora (`gsap.fromTo` com `immediateRender: true`), só depois de `movimento-ligado`. **Nenhum CSS** com `clip-path` no h2; sem JS ou com falha, o h2 aparece inteiro | revela de baixo para cima (`clip-path: inset(100% 0 0 0)` → `inset(0)`), uma vez, ao chegar a 85% da tela |
| 7 | Entradas de seção | `[data-entrada="subir"]` (cartões, listas, imagens) | 0,8 s, intervalo 0,08 s | saída | GSAP na hora (`gsap.from` com `immediateRender: true`). Nenhum CSS com opacidade 0 | sobe 24 px, desfoque 6 px → 0, opacidade 0 → 1, uma vez |
| 8 | Linhas de planta das seções | `[data-linha]` | 1,2 s | traço | GSAP na hora (`strokeDashoffset`) | desenham quando a seção chega a 80% da tela |
| 9 | Como funciona preso | `div.tela-montagem`, 900 px ou mais | presa durante as 6 etapas, `scrub: 0.6` | — | GSAP na hora; o HTML mostra o estado "pronto" | cada etapa troca o estado da tela em 0,4 s (suave): rascunho → cores → conteúdo → pronto → selo "no ar" → indicador "cuidado todo mês" |
| 10 | Vitrine 3D | `div.vitrine` em Projetos | ligada à rolagem, `scrub: 1` | — | — (só giro, nada some) | notebook e celular giram de -12° a 12° em Y e de 6° a 0° em X; nunca passam da largura da tela |
| 11 | Transição de página | índice ↔ exemplos | 450 ms | saída | — (o navegador cuida; sem suporte, abre normal) | `@view-transition { navigation: auto; }` dentro de `(prefers-reduced-motion: no-preference)`. A tela do topo e o cabeçalho do exemplo dividem o `view-transition-name` (`tela-arquitetura`, `tela-servicos`, `tela-catalogo`). A página que sai some em 200 ms |
| 12 | Rolagem suave | página toda (Lenis) | `duration: 1.1` | padrão do Lenis | — | só com ponteiro fino; no toque, rolagem nativa. Âncoras param abaixo do cabeçalho (`--altura-cabecalho`) |
| 13 | Botões e links | toda a página (CSS) | 180 ms | suave | — | cor do fundo e seta 3 px para a direita. Funciona mesmo sem GSAP; em "reduzir movimento", só a cor muda |
| 14 | Botão flutuante | aparece depois do topo | 250 ms | suave | **Visível por padrão.** Só o `main.js` o tira de cena enquanto o topo está na tela: põe `data-escondido` e `inert` no link; o CSS `.flutuante[data-escondido]` só o desloca (`transform: translateY(calc(100% + 24px))` e `pointer-events: none`), sem opacidade 0 nem `visibility: hidden`. Sem JS, o botão fica visível o tempo todo | volta subindo 16 px quando o topo sai da tela; em "reduzir movimento", troca sem transição |

**Regras do movimento**
- No celular (sem ponteiro fino): sem inclinação, sem Lenis. A montagem do topo usa a linha do tempo do celular (1,45 s, veja acima) e as entradas continuam com os mesmos tempos.
- "Reduzir movimento" ou GSAP fora do ar: nada disso acontece e tudo aparece pronto e parado (veja "Regra de ouro"). A única mudança que continua é o botão flutuante sair do topo, que é comportamento do `main.js`, sem transição.
- Nada pisca, nada gira sem parar, nada anima em laço além da flutuação (6 px) e da rolagem do celular.
- A montagem do topo roda **uma vez** por visita à página.

## Laboratório interativo (2026-12-19)

Autor: diretor-de-arte. Base: spec `docs/superpowers/specs/2026-12-19-laboratorio-interativo-design.md` (aprovada pelo Marlon em 2026-12-19).
Esta parte manda na página inicial (`site/index.html`, o laboratório 3D). As seções acima continuam valendo para os exemplos e os protótipos guardados.
Os textos de cada estação estão em `docs/textos-laboratorio.md`. Copiar de lá, palavra por palavra.

### Identidade: "Estação acesa"

**Conceito:** a câmera atravessa o laboratório e estaciona em cada bancada. Só quando ela para, o painel daquela estação acende e explica o tema, com uma interação que dá para tocar.
Por quê: o defeito de hoje é o texto chegar antes da sala. Aqui a regra é uma só: **câmera parada = painel aceso**. O visitante nunca lê sobre algo que ainda não vê.

**Para quem é:** dono de pequena empresa que não entende de tecnologia. Em 5 segundos ele precisa sentir: "isso é coisa séria, e eu entendi o que eles fazem".

**O pico (o momento que ele vai lembrar):** a estação Atendimento 24h (k 4). A conversa de exemplo entra no celular do painel, mensagem por mensagem, enquanto ele rola. É ali que ele vê o robô atendendo um cliente às 23h.
**Movimento-assinatura:** o painel que acende quando a câmera estaciona e apaga quando ela parte. Nenhum outro site da pasta faz isso.

**Mantém (não mudar):**
- Paleta obsidiana e âmbar: `#0E1113` fundo, `#181C20` painel, `#22272D` superfície, `#E5A93C` âmbar (destaque e botão principal), `#38BDF8` azul-dado (foco e dado vivo), `#F3F4F6` texto, `#9CA3AF` texto de apoio, `#2E343B` linha.
- Fontes Space Grotesk (títulos, números, nomes das estações) e Inter (texto, botões, campos). As duas já estão em `site/fonts/`. A spec fala em Manrope, mas o laboratório no ar usa estas duas e o teste `test_fontes_locais` confere. Trocar só com o "sim" do Marlon.
- O botão de efeitos (`#fx`, completos, leves e desligados) e o pôster `img/laboratorio/poster.webp`.
- Componentes atuais: `.panel` (vidro escuro, borda `#2E343B`, raio 18 px), `.btn.pri` (âmbar com texto `#0E1113`), `.btn.sec`, `.step` (rótulo com tracinho), `.svc` (pílulas), `.card` (projetos).

**Cores com função nas estações:**
- Âmbar `#E5A93C`: o que está ativo agora (aba escolhida, etapa atual, ponto do trilho, botão principal, "Depois").
- Azul-dado `#38BDF8`: só foco do teclado e o "digitando" do chat. Nunca em texto longo.
- `#9CA3AF`: o que está esperando (etapa futura, aba não escolhida, "Antes").
- "Feito": âmbar cheio com um visto (✓) em `#0E1113`.

**O que evitar:** robô com cara, cérebro, circuito, roxo, degradê de arco-íris, números gigantes inventados, ícones de "IA" brilhando, painel que pisca, texto que some enquanto a pessoa lê.

### Ordem e zonas

| k | Estação | Zona | Lado do painel (computador) | Tipo |
|---|---|---|---|---|
| 0 | Entrada | 01 · Sites | esquerda, sem moldura (como o topo de hoje) | topo |
| 1 | Presença | 01 · Sites | esquerda | painel preso, 3 passos |
| 2 | Formatos | 01 · Sites | esquerda | painel preso, abas |
| 3 | Método | 01 · Sites | esquerda | painel preso, 6 etapas |
| 4 | Atendimento 24h | 02 · WhatsApp e automação | direita | painel preso, chat |
| 5 | Automação | 02 · WhatsApp e automação | direita | painel preso, antes/depois |
| 6 | Como contratar | 03 · Núcleo | esquerda | rola normal |
| 7 | Projetos | 03 · Núcleo | esquerda | rola normal |
| 8 | Quem está por trás | 03 · Núcleo | esquerda | rola normal |
| 9 | Dúvidas | 03 · Núcleo | esquerda | rola normal |
| 10 | Contato | 03 · Núcleo | direita | rola normal, formulário |

Por quê: o lado muda por zona, não por estação. Assim a câmera de cada zona olha sempre para o lado livre da tela, e a troca de lado avisa "mudou de sala".

### O painel no computador

- Largura: `min(560px, 100%)`. Nas estações de rolar normal (6 a 10): `min(680px, 100%)`.
- Preso com `position: sticky; top: 96px` (abaixo do cabeçalho).
- **Altura máxima:** `calc(100svh - 120px)`. Se o conteúdo passar disso, o painel rola por dentro (`overflow-y: auto`, barra fina `#2E343B`). Em 1366×768 o painel inteiro tem que caber: a borda de baixo nunca passa da janela.
- Ordem dentro do painel: rótulo (`.step`, âmbar, 13 px) → título (h2, Space Grotesk 600, `clamp(28px, 3.4vw, 44px)`) → texto (Inter 17 px, `#D1D5DB`) → a interação → botões.
- Espaço interno: `clamp(22px, 3vw, 36px)`. Intervalo entre blocos: 16 px.
- Notebook de tela baixa (até 860 px de altura): título no máximo 36 px, texto 16 px, intervalo 12 px.

### O painel no celular (até 820 px)

- A câmera fica em cima (os 40% de cima da tela) e o painel embaixo, preso com `bottom: 12px`.
- Altura máxima do painel: `58svh`. Passou disso, rola por dentro.
- Título 26 px, texto 15,5 px, espaço interno 18 px.
- Todo alvo de toque com pelo menos 44 px de altura. Nada depende de passar o mouse.
- Botões principais ocupam a largura toda.
- O botão do WhatsApp do cabeçalho ("Falar no WhatsApp") fica sempre visível: o WhatsApp está sempre a um toque.

### Como o painel entra e sai

- **Entra** quando a câmera chega perto da estação (|P − k| < 0,35): opacidade 0 → 1 e sobe 16 px, em 450 ms, curva de saída (`cubic-bezier(.2,.7,.2,1)`). Os blocos de dentro entram um depois do outro, com 60 ms de intervalo.
- **Sai** quando a câmera parte: opacidade 1 → 0 e sobe 8 px, em 250 ms. Sai mais rápido do que entra.
- **Nunca sai no meio do uso:** com foco num campo, aba escolhida há pouco ou pergunta aberta, o painel fica aceso.
- As estações 6 a 10 não somem: entram uma vez e ficam, porque rolam normal.
- **Sem JS:** nada começa escondido no CSS. Todo painel aparece aberto, um embaixo do outro.
- **Reduzir movimento:** sem subir e sem esmaecer. O painel aparece na hora, a câmera corta seco para a estação e todos os passos de dentro ficam visíveis.

### As interações

**Entrada (k 0): três portas.**
- Três cartões lado a lado (empilhados no celular), cada um um link para a sua estação (`#presenca`, `#atendimento`, `#automacao`).
- Cartão: fundo `rgba(24,28,32,.7)`, borda `#2E343B`, raio 14 px, espaço 16 px. Em cima, o número da zona em Space Grotesk âmbar ("01", "02", "02"); depois o nome do serviço (18 px, `#F3F4F6`) e uma linha de apoio (14 px, `#9CA3AF`); no fim uma seta.
- Hover e foco: a borda vira âmbar e a seta anda 3 px. No toque, nada muda de tamanho.

**Presença (k 1): três passos que acendem.**
- Lista de 3 linhas com um quadradinho de 10 px à esquerda.
- Esperando: quadradinho só contorno `#9CA3AF`, título `#9CA3AF`. Ativo: quadradinho âmbar cheio, título `#F3F4F6`, texto aparece. Feito: quadradinho âmbar com visto.
- O texto de apoio dos passos que esperam continua legível (`#9CA3AF`), nunca abaixo de 4,5:1.

**Formatos (k 2): abas.**
- Três abas em pílula (Prumo, Talude, Ondalta), com `role="tablist"`. Altura 44 px.
- Aba escolhida: fundo `#22272D`, texto `#F3F4F6`, linha âmbar de 2 px embaixo. Aba não escolhida: sem fundo, texto `#9CA3AF`.
- Teclado: setas trocam a aba, Home e End vão para a primeira e a última.
- O conteúdo da aba: a captura (`img/capturas/*.webp`) numa moldura de navegador (barra de 24 px com 3 bolinhas `#2E343B` e o nome do formato), raio 10 px, proporção da imagem; embaixo, "para quem é", 3 itens com ✓ âmbar e o link "Ver o site de exemplo →".
- Troca de aba: o conteúdo esmaece em 200 ms (sem deslizar).
- Com efeitos ligados, a tela 3D da zona 01 mostra a mesma captura.
- **Sem JS:** as três abas viram três blocos, um embaixo do outro, cada um com o seu título.
- No celular, a captura fica com no máximo 150 px de altura (corte pelo topo da imagem).

**Método (k 3): linha do tempo de 6 etapas.**
- Linha vertical de 1 px `#2E343B` à esquerda, com 6 pontos de 10 px. A parte já percorrida da linha fica âmbar.
- Etapa feita: ponto âmbar com visto. Etapa atual: ponto âmbar com anel de brilho (`0 0 0 4px rgba(229,169,60,.18)`), título `#F3F4F6` e o texto aberto. Etapa futura: ponto só contorno, título `#9CA3AF`, texto fechado.
- A rolagem dentro da seção escolhe a etapa atual.
- Embaixo da linha, o prazo numa faixa fina com borda âmbar à esquerda.
- **Sem JS e reduzir movimento:** as 6 etapas abertas, todas com ponto âmbar.
- No celular, só a etapa atual mostra o texto; as outras mostram só o título.

**Atendimento 24h (k 4): o chat no celular (o pico).**
- Um celular desenhado dentro do painel: 260 × 420 px (no celular da pessoa, largura total e altura máxima 300 px), raio 28 px, borda 6 px `#22272D`, fundo `#0E1113`.
- Barra de cima do celular: nome da empresa de exemplo e "online" com bolinha âmbar.
- Balão do cliente: à direita, fundo `#22272D`, texto `#F3F4F6`, raio 14 px (canto de baixo à direita 4 px).
- Balão do robô: à esquerda, fundo `rgba(229,169,60,.12)`, borda `rgba(229,169,60,.35)`, texto `#F3F4F6`.
- Hora de cada mensagem: 11 px `#9CA3AF`.
- As mensagens entram uma a uma com a rolagem (sobem 8 px e aparecem, 300 ms). Antes de cada resposta do robô, três pontinhos `#38BDF8` "digitando" por 400 ms.
- Em cima do celular, o selo fixo "Exemplo de conversa" (pílula, 12 px, `#9CA3AF`). No `modo: "real"` a conversa vira ilustração parada e o selo continua.
- Ao lado do celular (embaixo, no celular da pessoa): a lista "o que ele faz" em pílulas (`.svc`) e o ganho em tempo e dinheiro.
- **Sem JS e reduzir movimento:** todas as mensagens visíveis, sem "digitando".

**Automação (k 5): botão Antes/Depois.**
- Um seletor de duas partes (Antes | Depois), botões com `aria-pressed`, 44 px de altura. Antes escolhido: texto `#F3F4F6` sobre `#22272D`. Depois escolhido: fundo âmbar, texto `#0E1113`.
- Os casos aparecem em cartões. Lado "Antes": borda tracejada `#2E343B`, texto `#9CA3AF`, ícone de relógio. Lado "Depois": borda âmbar sólida, texto `#F3F4F6`, ícone de visto.
- Troca: esmaece em 200 ms, sem deslizar.
- O seletor vale para todos os casos ao mesmo tempo (um toque mostra o "Depois" de tudo).
- **Sem JS:** cada caso mostra os dois lados, "Antes" e "Depois", com o rótulo escrito.

**Como contratar (k 6): dois cartões.**
- Lado a lado no computador, empilhados no celular. Raio 16 px, espaço 24 px.
- Cartão 1 (Assinatura): borda `rgba(229,169,60,.4)`, selo âmbar "Sites e atendimento". Cartão 2 (Sob encomenda): borda `#2E343B`, selo contorno "Automação".
- Dentro: título, a frase de cobrança em Space Grotesk 20 px âmbar, e a lista com ✓.
- Nenhum valor em reais. Um botão só, embaixo dos dois: "Quero saber os valores".

**Projetos (k 7):** os `.card` atuais (captura à esquerda, texto à direita). A Reforlar ganha o selo "No ar". O cartão "o próximo pode ser o seu" fica tracejado.

**Quem está por trás (k 8):** foto `img/foto.webp` (320 × 380, raio 14 px, sem moldura deslocada, sem aurora) e o texto. Sem botão de WhatsApp nesta estação (recusado pelo Marlon). Texto em 16 px, largura até 62 caracteres.

**Dúvidas (k 9):** `<details>` com linha `#2E343B` entre elas. Pergunta em Inter 600 17 px com um "+" âmbar que vira "−" aberto. Abre sem JS.

**Contato (k 10): formulário.**
- Campos: nome, empresa, qual serviço (4 pílulas de rádio: Site, Atendimento 24h, Automação, Ainda não sei) e o que precisa (texto de 3 linhas, opcional).
- Campo: fundo `#0E1113`, borda `#2E343B`, raio 10 px, altura 48 px, rótulo em cima (14 px `#D1D5DB`). Foco: borda âmbar e contorno azul-dado.
- Erro: texto `#F3F4F6` com ícone âmbar, embaixo do campo (sem vermelho, para não brigar com a paleta). O erro também diz o que fazer.
- Botão "Enviar pelo WhatsApp" âmbar, largura total no celular.
- **Sem JS:** o formulário não aparece e fica no lugar um link direto para o WhatsApp.

### Trilho lateral agrupado

- À direita, centralizado na altura. Três grupos, um por zona, com 18 px entre os grupos e 10 px entre os pontos.
- Em cima de cada grupo, o nome da zona: Inter 600, 11 px, maiúsculas, espaçamento `.14em`, `#9CA3AF` ("01 Sites", "02 WhatsApp", "03 Núcleo").
- Ponto: 8 px, contorno `#9CA3AF`. Ativo: âmbar cheio com brilho leve. O nome da estação aparece à esquerda do ponto ativo e no hover/foco.
- Os nomes do trilho são os nomes das estações (veja `docs/textos-laboratorio.md`).
- Some no celular (até 820 px). Lá, o rótulo do painel já diz onde a pessoa está.

### Faixa de prévia

- Texto: "Prévia: fotos, textos e depoimentos de exemplo".
- Só com `modo: "prototipo"`.
- Uma pílula discreta, presa embaixo à esquerda no computador (`left: 16px; bottom: 16px`), fundo `rgba(24,28,32,.85)`, borda `#2E343B`, 12,5 px, `#9CA3AF`, bolinha âmbar de 6 px antes do texto.
- No celular ela não fica presa (cobriria o painel): aparece no topo do painel de Entrada e no rodapé.
- Nunca chama atenção mais do que o botão do WhatsApp.

### Contraste conferido

| Texto | Fundo | Contraste |
|---|---|---|
| `#F3F4F6` | `#181C20` | 15,6:1 |
| `#D1D5DB` | `#181C20` | 11,6:1 |
| `#9CA3AF` | `#181C20` | 6,7:1 |
| `#9CA3AF` | `#22272D` | 5,9:1 |
| `#9CA3AF` | `#0E1113` | 7,5:1 |
| `#E5A93C` | `#181C20` | 8,2:1 |
| `#38BDF8` | `#181C20` | 8,0:1 |
| `#0E1113` | `#E5A93C` | 9,1:1 |

Todos passam de 4,5:1. O painel de vidro fica sobre a cena 3D: a opacidade do fundo do painel nunca baixa de `.62`, para o contraste continuar valendo.

### Acessibilidade

- Ordem de leitura = ordem da página (k 0 a 10). O painel é a seção; a cena 3D é enfeite (`aria-hidden`).
- Foco visível em tudo: contorno 2 px `#38BDF8`, afastado 3 px.
- Abas, seletor Antes/Depois e formulário funcionam com o teclado.
- O chat tem o selo "Exemplo de conversa" lido pelo leitor de tela.

## Fundo em vídeo (2026-12-21)

Substitui a cena 3D do "Laboratório interativo". Desenho em `docs/superpowers/specs/2026-12-20-fundo-video-rolagem-design.md`. As cenas e os cortes ficam em `scripts/cenas.json`.

**Ideia:** o fundo conta a história do que eu faço, em 4 capítulos. Primeiro o laboratório (código rodando), depois o site sendo feito (o site da Reforlar, de verdade, no notebook), depois o WhatsApp atendendo (a conversa do atendimento 24h, no celular) e, por fim, a cidade à noite (atendo em qualquer lugar, a qualquer hora).

| Capítulo | Vídeo (Mixkit, licença livre) | Na tela verde | Cor |
|---|---|---|---|
| Entrada | quatro telas e um notebook com código | — | âmbar: preto e branco tingido de âmbar |
| Sites | mãos digitando num notebook | captura da Reforlar | quente |
| WhatsApp | um celular na mesa, que uma mão pega | a conversa de exemplo do Atendimento | quente |
| Núcleo | a cidade à noite, vista de um drone | — | quente |

**Trocas:** Entrada → Sites por névoa (fumaça de verdade, `fumaca.mp4`). Sites → WhatsApp por clarão âmbar (#E5A93C). WhatsApp → Núcleo por névoa. Só esses dois efeitos, sempre iguais.

**Cor:** "quente" dessatura um pouco e puxa para o laranja. "Âmbar" vira preto e branco tingido de âmbar. Nas cenas de dia (Sites e WhatsApp), o véu escuro da página segura a coerência com a obsidiana.

**Regras:** nenhum rosto em primeiro plano. Os três vídeos de pessoa trabalhando com licença livre mostravam o rosto, por isso o Núcleo ficou com a cidade. Nenhuma marca de outra empresa. O texto "ACCESS GRANTED" que aparece apagado na parede da Entrada é genérico e fica. Se o Marlon não gostar, troca-se o vídeo.

**Tela verde:** o site entra com perspectiva, preso aos 4 cantos da tela verde de cada quadro. A mão que passa na frente do celular continua na frente.

## Mudanças
- 2026-12-12: o site da Upgrade Lab também segue a regra do protótipo. Pode ter fotos, depoimentos e números de exemplo atrás de `modo: "prototipo"`. Fica 100% real quando o Marlon comprar o domínio.
- 2026-12-16: versão premium (prévia, no ramo `site-premium`). Novo arquivo `css/premium.css`, carregado depois de `telas.css`. Novas cores de apoio: noite `#0A0F1D`, noite clara `#111A30`, azul brilho `#5B7FFF`. Topo escuro em tela cheia, começando por trás do cabeçalho de vidro escuro, com grade de planta, brilho azul que segue o mouse e as telas recuando ao rolar (computador). Seções com rótulo numerado (01 a 09). Serviços, Projetos e Contato em fundo noite; cartões de Serviços com captura real de cada exemplo; Reforlar em destaque com o celular por cima. Botões em pílula com brilho. Rodapé com a marca grande em degradê.
- 2026-12-16: cartões de Formatos (02) mais ricos. Cada um ganhou número e selo (01 "1 página", 02 "Várias seções", 03 "Produtos e detalhes"), uma lista de 3 itens com ✓ do que vem no site, e o link virou um botão em pílula com seta ("Ver site de exemplo") que deixa o cartão inteiro clicável. Brilho azul no topo do cartão, mais forte no hover. Só HTML e CSS.
- 2026-12-16: seção Simulador (Bancada de testes) removida: parecia feita por IA e repetia os exemplos reais da seção 02. Seções renumeradas (01 a 08).
- 2026-12-16: tela da seção Método (03) agora mostra o site de exemplo Prumo (fisioterapia e pilates) sendo montado, no lugar das caixas vazias "seusite". Mesmas etapas da animação (rascunho, cores, conteúdo, pronto, no ar, cuidado) e as cores do Prumo (fundo #F4F7F6, texto #0F3D3A, verde #1E7A68, detalhe latão #B08D57). O texto entra "se escrevendo" com recorte (clip-path) em vez de esticar. Só HTML e CSS; o JS não mudou.
- 2026-12-16: o portfólio pessoal de Ciência de Dados saiu da seção "No ar". Fica só a Reforlar (trabalho para cliente).
- 2026-12-16: o link do WhatsApp abaixo do formulário virou "Se preferir chamar direto no WhatsApp, clique aqui." (só o "clique aqui" é link, em azul claro e sublinhado), porque algumas pessoas não perceberam que era clicável.
- 2026-12-16: saiu a prévia da mensagem abaixo do formulário de contato (pedido do Marlon).
- 2026-12-16: no topo, o selo, o texto de apoio e os botões agora surgem na carga (sobem com desfoque, um depois do outro), igual ao resto da página. O título (h1) continua aparecendo na hora, para a página não parecer lenta no Google. Parte `entradaDoTopo` do movimento.js; não roda com "reduzir movimento" nem se a página já foi vista nesta aba.
- 2026-12-16: o celular do topo começa a rolar 0,3 s depois de montado (antes esperava 2 s e parecia parado) e desce em 10 s (antes 14 s). Parte `criarLacos` em `movimento.js`.
- 2026-12-19: nova seção "Laboratório interativo (2026-12-19)": a página inicial vira 11 estações em 3 zonas, cada painel acende só quando a câmera estaciona. Paleta e fontes do laboratório mantidas (Space Grotesk e Inter). Textos em `docs/textos-laboratorio.md`.
- 2026-12-20: acabamento do laboratório interativo (lapidação e revisão). No computador, com a faixa de prévia, o painel preso para 36 px mais alto, para a faixa não encostar nele. Painel que rola por dentro esmaece embaixo (sinal de que tem mais). A Entrada já nasce acesa, sem esperar o JS. Sem JS no celular, os links do menu ficam numa linha embaixo do logo. Títulos com quebra equilibrada (`text-wrap: balance`). Câmera gira o olhar num ritmo constante entre as estações (a meia-volta 5 → 6 ficou suave) e a captura da tela da zona 01 só troca quando a imagem nova chegou.
- 2026-12-20: no celular (até 820 px) o painel preso das estações 1 a 5 não rola mais por dentro. Ele tem a altura do conteúdo, gruda pela borda de baixo e, se for mais alto que a tela, sobe junto com a página até a borda de baixo aparecer, e só então para. O dedo sempre rola a página. No Atendimento, a conversa fica embaixo (texto e lista em cima, preço e botão logo depois da conversa), e os passos só andam depois que o painel parou, para a conversa tocar à vista. Escolhido no lugar de cortar texto no celular ou de soltar as estações (o passo a passo continua). No computador nada muda.
- 2026-12-22: no topo, a tela da Ondalta deu lugar à automação da Clínica Prumo (WhatsApp, Agenda, Planilha, Lembrete), em obsidiana e âmbar. Ela continua a conversa do celular: depois do "Pronto, marcado", as etapas acendem uma a uma e o âmbar corre pela linha; só então a Talude rola. No celular aparecem só as quatro etapas. Com "reduzir movimento" ou sem JavaScript, tudo aparece aceso e parado. A Ondalta continua em Serviços.
- 2026-12-22: em Serviços, os botões Prumo, Talude e Ondalta viraram cartões com a foto de cada site, porque um visitante não percebeu que havia mais dois. O escolhido diz "Vendo agora", os outros "Ver este site", e o texto ao lado da tela mostra "Site 1 de 3".
- 2026-12-22: a aba Atendimento 24h segue o jeito da aba Sites: dois cartões de escolha (Chatbot e Agente de IA, que abre primeiro) e um atendente por vez, com o celular grande. Ao lado, "O que ele fez nesta conversa": as etapas acendem junto com as mensagens. Em tela estreita elas ficam embaixo e acendem quando o visitante chega nelas. O celular cabe inteiro na tela e a conversa rola por dentro. O que os dois tipos fazem fica na caixa do alto.
- 2026-12-22: em tela estreita, no fim de cada site de exemplo há o botão "Ver o próximo: Talude", só com contorno (o âmbar fica para "Visitar o site" e "Quero um site"). Ele troca o site e sobe até o começo do novo. Os botões formam um caminho pelos três serviços: Prumo, Talude, Ondalta, "Ver o Atendimento 24h", Chatbot, Agente de IA, "Ver as Automações". Por isso, em tela estreita o Atendimento abre no Chatbot; no computador, no Agente de IA.
- 2026-12-23: no Método, a tela da Prumo que se montava deu lugar a cinco cenas, uma por etapa, com a Casa do Pão (padaria inventada). Identidade dela: azul de azulejo #1F3A8F, branco-farinha #F6F6F1, títulos em Georgia. Cada cena toca uma vez ao aparecer. O chatbot do Atendimento também é da Casa do Pão; a Prumo fica no topo, em Sites e no Agente de IA.
- 2026-12-23: Método no computador (a partir de 900 px) virou uma etapa por vez: barra com as cinco etapas, cena grande à esquerda, texto à direita e botão "Próxima". Nada troca sozinho. No celular não mudou. As cenas tocam em até uns 2 segundos ao escolher a etapa, com a janela já visível. "Versão beta" virou "Protótipo funcional", e Testes e Upgrade contínuo citam os três serviços. Recusados: visual de terminal, números como "99%", trocar ao passar o mouse e selo de prazo.
- 2026-12-23: a seção Método passou a ser o "Método LAB" (`#metodo`), com textos do Marlon: linha do tempo de 5 etapas (Diagnóstico, Planejamento, Desenvolvimento, Testes e lançamento, Evolução contínua) e um bloco final com botão para o WhatsApp. As cenas da Casa do Pão saíram desta seção; a padaria continua só no chatbot. Marca da seção: a linha é uma régua de laboratório que se enche de âmbar com a rolagem. Cinco colunas a partir de 1100 px, três a partir de 900, duas a partir de 640 e uma no celular.
- 2026-12-23: no Método LAB, cada cartão ficou com um texto curto e uma linha "Você recebe". O cartão 4 ganhou borda âmbar e o selo "só com o seu sim". O bloco final virou um convite ("Quer saber como seria no seu negócio?").
- 2026-12-23: a "Como contratar" (`#contratar`) trocou os dois cartões de assinatura e encomenda por quatro passos, uma faixa de diferenciais e um bloco final todo em âmbar, com os degraus do logo (o único bloco assim na página). Para não repetir a régua do Método LAB, aqui a linha corre pela borda dos cartões e o ícone fica num círculo em cima dela. Prazo, fidelidade e rescisão continuam nas Dúvidas.
- 2026-12-23: os quatro passos de "Como contratar" repetiam o Método LAB, então as duas viraram uma: o contato entrou na etapa 1 e a proposta virou a etapa 2. "Como contratar" (`#assinatura`) voltou a ter os cartões Assinatura e Sob encomenda e termina no bloco âmbar, o único convite entre o Método e a seção Quem faz.
- 2026-12-23: "Como contratar" deixou de ser dois cartões de listas. O visitante escolhe Site, Atendimento 24h ou Automação e vê um por vez, com o pagamento desenhado em quadrados: branco = paga uma vez, âmbar = um mês de mensalidade, só contorno = mês livre. Os meses se enchem um a um ao chegar na seção e a cada troca (até uns 2 segundos).
- 2026-12-23: em tela estreita, o menu de "Como contratar" (Site, Atendimento, Automação) acompanha a leitura, mais baixo, só com ícone e nome. No fim de Site e de Atendimento 24h um botão leva ao próximo; na Automação não há botão, porque o bloco âmbar vem logo abaixo. No PC o menu não fica preso, mas o botão também aparece e sobe até o menu. Os botões de próximo de Serviços também passaram a aparecer no PC.
- 2026-12-23: geral no site. Em tela estreita, "Quem faz" mostra o título antes da foto; a linha decorativa termina antes do número da seção; o nome gigante do rodapé cabe inteiro. Página de erro própria (404.html).
- 2026-12-23: Talude (exemplo de arquitetura) no nível do site principal. Cada projeto abre uma ficha com o croqui da casa no terreno, o desafio e a solução, com Anterior e Próximo. No corte, o visitante arrasta o sol das 7h às 17h e vê a luz entrar na sala; ao chegar, o sol anda sozinho uma vez. O contato pergunta a ideia e o terreno, desenha a casa nele e mostra a mensagem que o escritório receberia. Entraram Perguntas, menu no celular, menu que marca a seção atual e o botão do canto (só avisa "Página de exemplo", e some no topo e no contato). Sem números inventados. Tudo em `talude-interacao.js`; sem JavaScript a página continua completa.
- 2026-12-23: Talude, "O que fazemos": saíram as fotos que apareciam ao passar o mouse. No computador ficam só os textos; no celular cada serviço mantém a sua foto.
- 2026-12-23: Ondalta (exemplo de catálogo) ganhou "Meu pedido": a pessoa junta os produtos e o pedido vira uma mensagem de WhatsApp. Continua sem valor, sem pagamento e sem loja virtual (vale no lugar da regra "sem carrinho" da seção do exemplo). Entraram também a ajuda para escolher (duas perguntas, seis indicações), três destaques que trocam, Anterior/Próximo e "Combina com" no detalhe, o desenho de cada passo em Como pedir (mostra o pedido da pessoa) e Perguntas. Tudo em `pedido.js`; o pedido não é guardado no aparelho; sem JavaScript o catálogo segue completo.
- 2026-12-23: no topo, em telefone, saiu a janela da automação: ficam só a Talude e a conversa no celular. No tablet e no computador nada mudou.
- 2026-12-23: os botões de próximo dos sites dizem o tipo, e não o nome do exemplo ("Próximo: site institucional", "Próximo: site de catálogo"): quem chega não conhece a Talude nem a Ondalta.
- 2026-12-23: na vitrine dos Sites, a Prumo aparece em vídeo, com os efeitos do site (pêndulo, fotos que trocam, pergunta que abre, pedido sendo montado), como a Reforlar em Projetos: toca uma vez quando aparece, pausa com o mouse ou o dedo e volta ao começo.
- 2026-12-23: a Talude e a Ondalta também aparecem em vídeo na vitrine dos Sites, com os efeitos delas (ficha do projeto, sol na casa e desenho do terreno; filtros, ajuda para escolher e pedido). Na Talude, a luz do sol só aparece depois que a casa é desenhada.
- 2026-12-24: a vitrine dos Sites virou "Um site para cada etapa do seu negócio": seis níveis, demonstração à esquerda e seis barras crescentes à direita, inspiradas no símbolo da marca. A barra escolhida fica âmbar. Entraram quatro exemplos navegáveis (Cedro e Vime, hoje Vitta Móveis, Navalha 12, hoje Lord's Barber, Grão Alto e Rota Nove). A Talude saiu da vitrine e continua no topo.
- 2026-12-24: no computador, os seis níveis trocam com a rolagem (a seção fica parada na tela) e as funcionalidades ficam sempre à vista, sem "ver detalhes". No celular, ficou o texto no formato de antes, e as miniaturas viraram um carrossel em arco (a tela do centro grande, as vizinhas inclinadas, as barrinhas do logo mostrando o nível), com os seis níveis. Recusados no celular: cartões empilhados e um por vez como stories.
- 2026-12-25: o exemplo de móveis virou a Vitta Móveis, um site completo no nível da Prumo e da Reforlar (ver "Exemplo: móveis").
- 2026-12-25: a barbearia virou a Lord's Barber, com a cadeira em 3D que gira com a rolagem (ver "Exemplo: barbearia").
- 2026-12-25: vitrine nova. A Vellora entra no nível 3 (catálogo com carrinho), a Ondalta vira loja virtual e passa para o nível 5, e o Grão Alto sai da vitrine e fica guardado.
