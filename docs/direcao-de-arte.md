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
| `--cor-branco` | #FFFFFF | cartões, painel do simulador, seção "Quem está por trás" |
| `--cor-azul` | #315EF7 | botão principal, links, ícones, indicadores, "à altura." |
| `--cor-azul-royal` | #2447C7 | botão ao passar o mouse e ao apertar; link visitado |
| `--cor-azul-gelo` | #E9EFFF | fundo suave (faixa do simulador, ícone ativo) |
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
- Raios: `--raio: 6px` (botões, campos, cartões), `--raio-grande: 10px` (janelas das telas, painel do simulador). Celular desenhado: 28 px. Nada de canto muito redondo.
- Sombras:
  - `--sombra-leve: 0 1px 2px rgba(16,24,40,.05), 0 1px 3px rgba(16,24,40,.06)` (cartões).
  - `--sombra-tela: 0 28px 56px -20px rgba(16,24,40,.30), 0 10px 20px -10px rgba(16,24,40,.14)` (telas do topo, simulador, vitrine).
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
| Simulador | #E9EFFF (faixa) com painel #FFFFFF | texto de apoio em #172033 |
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

**Sem:** nomes de profissionais, registro profissional, antes e depois, preços, depoimentos.

**Fotos (Unsplash/Pexels):** "pilates reformer studio bright", "physiotherapist treatment session", "pilates studio plants natural light", "stretching mat pilates".

---

## Exemplo: catálogo

- Nome: Ondalta
- Pasta: `site/exemplos/catalogo/`. `<title>`: "Ondalta · Site de exemplo". Subtítulo na página: "Áudio e acessórios". O nome não usa a palavra "loja".
- Ramo: catálogo de fones, caixas de som e acessórios (como a tela de eletrônicos da referência). Filtro por categoria e detalhe do produto. **Sem carrinho, sem preço, sem pagamento.**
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

**Sem:** "carrinho", "comprar agora", "R$", prazos de entrega, números técnicos inventados (horas de bateria, watts). Fotos sem logo de marca visível.

**Fotos (Unsplash/Pexels):** "black over-ear headphones dark background", "portable bluetooth speaker product", "minimal smartwatch product shot", "wireless earbuds case product".

---

## Faixa dos exemplos (compartilhada)

- `aside.faixa-exemplo`, primeira coisa do `<body>` de cada exemplo. Fundo #101828, texto #F7F8FA em `0.875rem`, altura 44 px no computador.
- Da esquerda para a direita: símbolo da Upgrade Lab (16 px, #315EF7), "Site de exemplo criado pela Upgrade Lab", link "Voltar para a Upgrade Lab" (#8FA8FF, sublinhado) e, à direita, o botão com o rótulo visível "Quero um site assim" e `data-wa="exemplo<Nome>"` (`exemploArquitetura`, `exemploServicos` ou `exemploCatalogo`) (#315EF7, texto branco, 36 px de altura; 44 px em toque).
- No computador (720 px ou mais; no código, `exemplos.css`, ficou 720 px porque em 600 px a faixa em uma linha não cabia), `position: sticky; top: 0` e o cabeçalho do exemplo gruda logo abaixo dela. No celular, a faixa fica no alto, sem grudar, em duas linhas (texto em cima, link e botão embaixo).
- A faixa usa a Manrope do site principal (`../../fonts/manrope-variavel.woff2`), não a fonte do exemplo, para ficar claro que é da Upgrade Lab.

---

## Demonstrações e a mensagem do WhatsApp

Cada demonstração termina numa conversa. `exemploArquitetura`, `exemploServicos`, `exemploCatalogo` e `simulador` são **chaves** de `CONFIG.mensagens` (Task 3), usadas no atributo `data-wa`. "Quero um site assim", "Agendar avaliação" e "Consultar disponibilidade" são só **rótulos visíveis** dos botões: o rótulo muda, a chave não. O texto sugerido de cada chave:
- Exemplo de arquitetura (`exemploArquitetura`): "Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de arquitetura."
- Exemplo de serviços (`exemploServicos`): "Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de clínica de fisioterapia e pilates."
- Exemplo de catálogo (`exemploCatalogo`): "Olá! Vi o site da Upgrade Lab e quero um site como o exemplo de catálogo de produtos."
- Simulador (`simulador`): a frase de `montarMensagemSimulador` (Task 10), com empresa, ramo, estilo e cor.

---

## Simulador

**Conceito:** uma "mesa de trabalho": à esquerda os controles, à direita uma tela de site que muda na hora. Mesma linguagem das telas do topo (janela de navegador, `--raio-grande`, `--sombra-tela`), para o visitante ligar uma coisa à outra.

- **Fundo da seção:** faixa #E9EFFF; o simulador fica num painel #FFFFFF com borda #E4E7EC, raio 10 px, padding 32 px (20 no celular).
- **Computador (900 px ou mais):** controles nas colunas 1 a 5, tela nas colunas 6 a 12. A tela fica presa (`position: sticky`) enquanto os controles rolam, se os controles forem mais altos.
- **Controles, nesta ordem:** "Nome da sua empresa" (campo, até 40 letras) · "Ramo" (lista) · "Estilo" (dois botões de opção grandes: Claro / Escuro, cada um com uma miniatura de 40×28 px) · "Cor de destaque" (cinco amostras redondas de 28 px **com o nome escrito ao lado**: Azul, Verde, Vinho, Petróleo, Grafite) · botão "Quero um site assim".
- **Cores do simulador** (fixadas no plano, `CORES` do `simulador.js`): azul #315EF7, verde #0F9D6E, vinho #9B2C4A, petróleo #0E7490, grafite #343A46.
- **A tela (mini-site em `telas.css`):**
  - Tema claro: fundo #FFFFFF, texto #172033, apoio #667085. Tema escuro: fundo #101828, texto #F7F8FA, apoio #A4AEC0.
  - Menu com um quadradinho na cor de destaque + o nome da empresa (peso 700). Título grande = o nome da empresa (Manrope 800, `clamp(1.5rem, 1rem + 1.6vw, 2.25rem)`, quebra palavra longa com `overflow-wrap: anywhere`, no máximo 2 linhas). Subtítulo = o `subtitulo` do ramo. Botão na cor de destaque. Três blocos embaixo com ícones Lucide do ramo: restaurante `utensils`, saúde `heart-pulse`, reformas `hammer`, comércio `shopping-bag`, escritório `briefcase`.
  - **Cor do texto no botão** (contraste): branco sobre azul (5,2), vinho (7,4), petróleo (5,4) e grafite (11,4); **#101828 sobre verde (5,1)**, porque branco sobre esse verde não passa.
  - No tema escuro, a cor de destaque **não** vira texto (vinho e grafite somem no navy). Destaques de texto ficam brancos com um traço de 3 px na cor escolhida embaixo. Se a cor for vinho ou grafite no escuro, o botão ganha borda 1 px `rgba(247,248,250,.35)`.
  - Troca de cor e de tema: transição de 300 ms nas variáveis (`--sim-cor`, `data-tema`).
- **Estado inicial (e sem JS):** "Sua empresa", ramo restaurante, claro, azul. É uma prévia pronta e bonita, não um formulário vazio.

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
| 15 | Simulador | tela do simulador | 300 ms | suave | — | troca de cor e de tema (CSS). O nome digitado aparece na hora, sem animação |

**Regras do movimento**
- No celular (sem ponteiro fino): sem inclinação, sem Lenis. A montagem do topo usa a linha do tempo do celular (1,45 s, veja acima) e as entradas continuam com os mesmos tempos.
- "Reduzir movimento" ou GSAP fora do ar: nada disso acontece e tudo aparece pronto e parado (veja "Regra de ouro"). A única mudança que continua é o botão flutuante sair do topo, que é comportamento do `main.js`, sem transição.
- Nada pisca, nada gira sem parar, nada anima em laço além da flutuação (6 px) e da rolagem do celular.
- A montagem do topo roda **uma vez** por visita à página.

## Mudanças
- 2026-12-12: o site da Upgrade Lab também segue a regra do protótipo. Pode ter fotos, depoimentos e números de exemplo atrás de `modo: "prototipo"`. Fica 100% real quando o Marlon comprar o domínio.
- 2026-12-16: versão premium (prévia, no ramo `site-premium`). Novo arquivo `css/premium.css`, carregado depois de `telas.css`. Novas cores de apoio: noite `#0A0F1D`, noite clara `#111A30`, azul brilho `#5B7FFF`. Topo escuro em tela cheia, começando por trás do cabeçalho de vidro escuro, com grade de planta, brilho azul que segue o mouse e as telas recuando ao rolar (computador). Seções com rótulo numerado (01 a 09). Serviços, Projetos e Contato em fundo noite; cartões de Serviços com captura real de cada exemplo; Reforlar em destaque com o celular por cima. Botões em pílula com brilho. Rodapé com a marca grande em degradê.
