# Usabilidade: site novo da Upgrade Lab

Data: 2026-12-12. Autor: consultor-usabilidade.
Lê junto com `docs/direcao-de-arte.md`. Aqui não se escolhe cor nem fonte; só se confere se a direção funciona para quem usa e se escreve as regras deste site.
Skill: a `ui-ux-pro-max` não está instalada. Usei o meu próprio conhecimento (WCAG 2.2, boas práticas de toque e de formulário).

---

## Quem chega e o que procura primeiro

Quem chega é dono de pequena ou média empresa, quase sempre pelo celular, vindo de um link no WhatsApp ou no Instagram. Em ordem, ele quer saber:
1. **"Vocês fazem site para um negócio como o meu?"** → o topo responde com três sites de ramos diferentes, prontos.
2. **"Fica bonito? Funciona no celular?"** → as telas do topo e os exemplos completos (Serviços).
3. **"Como eu pago? É caro?"** → a Assinatura (adesão + mensalidade fixa) e a pergunta "Quanto custa?". Sem valores; o caminho é o orçamento.
4. **"Quem é que faz?"** → Quem está por trás.
5. **"Como eu peço?"** → o botão do WhatsApp, sempre a um toque.

A ordem de seções da spec (topo → por que → serviços → simulador → como funciona → assinatura → projetos → quem → perguntas → contato) responde isso bem. Não mudar.

---

## Topo no celular

Larguras de 320 a 599 px. Meta: o título e o botão "Quero meu site" aparecem sem rolar num celular de 360×640.

**Ordem (é a ordem do HTML, não mudar com `order` no CSS):**
1. Cabeçalho: 64 px de altura. Logo à esquerda (símbolo 28 px + nome). À direita, só o botão "Menu" (44×44 px no mínimo, com `aria-expanded`). O botão "Solicitar orçamento" sai do cabeçalho no celular e entra dentro do menu aberto, no fim da lista.
2. Selo "Estúdio de tecnologia": 12 px, 24 px abaixo do cabeçalho.
3. Título h1: **38 px em qualquer celular** (é o mínimo do `--fs-h1`; não existe tamanho menor), altura de linha 1.05. Até 4 linhas em 360 px ou mais; até 5 linhas em 320 px.
4. Texto: 17 px, altura de linha 1.55, cor #667085.
5. Botão "Quero meu site": largura total, 52 px de altura.
6. Link "Conhecer projetos": logo abaixo, centralizado, com área de toque de 44 px de altura (padding vertical), 8 px de distância do botão.
7. Telas: computador atrás, celular na frente (veja a direção de arte). Caixa de 100% da largura e proporção 4:3. Legenda "Exemplos criados pela Upgrade Lab" centralizada, embaixo.
8. Diferenciais: um por linha, ícone 24 px à esquerda, título e frase à direita, divisórias horizontais de 1 px #E4E7EC.

**Conta da altura (360×640):** 64 + 24 + 20 + 16 + 160 (título, 4 linhas) + 16 + 130 (texto) + 24 + 52 (botão) = 506 px. O botão principal fica dentro da primeira tela, com folga para a barra do navegador.

**Abaixo de 360 px (ex.: 320×568), espaços compactos** para o botão continuar na primeira tela, sem diminuir o título: selo 16 px abaixo do cabeçalho, 12 px entre selo e título e entre título e texto, texto em 16 px com altura de linha 1.5, 20 px antes do botão. Conta: 64 + 16 + 20 + 12 + 200 (título, 5 linhas) + 12 + 144 (texto, 6 linhas) + 20 + 52 (botão) = 540 px ≤ 568 px. O `conferir.py` confere isso na largura de 360 (padrão do plano); 320 é a pior hipótese.

**Regras:**
- As telas vêm **depois** dos botões. Elas nunca empurram o título nem o botão para fora da primeira tela.
- Cada tela inteira é um único link (`a.tela`), com `aria-label="Ver o site de exemplo de <ramo>"`. O conteúdo de dentro tem `aria-hidden="true"` e **nenhum** link ou botão de verdade dentro (os "botões" dos mini-sites são `span`).
- A tela de trás (computador) tem pelo menos 60% dela visível e tocável; a área de toque do celular desenhado tem pelo menos 120×200 px.
- Sem rolagem horizontal em 320 px: as telas ficam dentro da caixa (`overflow: hidden` na caixa `div.telas` no celular; nada de `rotate` que passe da borda).
- O corte diagonal no celular fica mais raso (o mesmo SVG, altura 48 px), para não comer espaço.

**Notebook de tela baixa (1366×768):** o título, o texto e os dois botões terminam antes de 768 px e não ficam embaixo das telas. Se faltar espaço, encolher as telas (a caixa `div.telas` tem altura máxima `calc(100vh - 220px)`), nunca o título.

---

## Checklist do celular (o site todo)

- Texto corrido com pelo menos 16 px. Legendas e rodapé com pelo menos 14 px.
- Campos de formulário com letra de 16 px (abaixo disso o iPhone dá zoom sozinho).
- Tudo que se toca tem pelo menos 44×44 px: itens do menu, botões, opções do simulador, filtros do catálogo, perguntas (`summary`), botões de fechar.
- Entre dois alvos de toque, pelo menos 8 px de espaço.
- Nada depende de passar o mouse. O que acontece no "passar o mouse" (inclinar as telas, sombra que cresce) é enfeite; a informação já está visível.
- **WhatsApp sempre a um toque:** o botão flutuante (56×56 px, canto inferior direito, 16 px da borda, ícone #101828 sobre #25D366) é **visível por padrão** (sem JS, ele fica na tela o tempo todo). Com JS, o `main.js` o tira de cena enquanto o topo está na tela e na seção Contato, quando o botão "Enviar pelo WhatsApp" aparece (para não cobri-lo). Tirar de cena = `data-escondido` + `inert` no link e `transform` para fora da tela no CSS; nunca opacidade 0 nem `visibility: hidden` (veja "Regra de ouro" em `## Movimento` da direção de arte).
- Menu aberto no celular: ocupa a tela abaixo do cabeçalho, itens de 56 px de altura, fecha com o botão "Menu", com a tecla Esc e ao tocar num item. O foco vai para o primeiro item ao abrir e volta para o botão "Menu" ao fechar.
- Cabeçalho fixo: as âncoras param com o título visível abaixo dele (`scroll-margin-top: calc(var(--altura-cabecalho) + 16px)`).

---

## Contraste

Conferi todos os pares da direção de arte (valores na seção "Cores" dela). Todos os pares de texto passam 4,5:1 desde que as três regras abaixo sejam seguidas. Nenhum ajuste de paleta foi preciso; as regras já estão na direção de arte:
1. Sobre navy, texto pequeno e links usam #8FA8FF, nunca #315EF7 (3,44:1).
2. Sobre azul-gelo #E9EFFF, texto de apoio usa #172033, nunca #667085 (4,32:1).
3. O ícone do WhatsApp no flutuante é #101828 sobre #25D366 (branco dá 1,98:1).

Nos exemplos: Talude, Prumo e Ondalta passam em todos os pares listados. Atenção na Prumo: #1E7A68 sobre #DCEAE4 dá 4,19:1, então nas faixas #DCEAE4 o texto é sempre #0F3D3A.

No simulador: texto do botão em #101828 quando a cor for verde ou dourado (veja a direção de arte).

---

## Simulador

**Precisa ser entendido sem instrução.** Título da seção + uma frase ("Escreva o nome da sua empresa e veja como o site pode ficar.") e mais nada de explicação.

**Ordem no computador:** controles à esquerda, tela à direita. **Ordem no celular (até 899 px):** a tela vem primeiro, depois os controles, na ordem: nome, ramo, estilo, cor, botão.
- No celular, a tela fica presa no alto da seção (`position: sticky; top: calc(var(--altura-cabecalho) + 8px)`), com altura máxima de 34vh (o mini-site encolhe com `transform: scale`), para a pessoa ver a mudança enquanto escolhe. Quando o teclado está aberto (tela com pouca altura, `@media (max-height: 500px)`), a tela solta (`position: static`) para não cobrir o campo.

**Campos e rótulos:**
- `label for="sim-nome"` "Nome da sua empresa". Sem usar o placeholder como rótulo. `maxlength="40"`, `autocomplete="organization"`, letra de 16 px, altura 48 px. Abaixo, uma dica pequena: "Até 40 letras."
- `label for="sim-ramo"` "Ramo". `select` nativo, 48 px de altura.
- Estilo e cor: cada grupo dentro de `fieldset` com `legend` ("Estilo", "Cor de destaque"). Rádios nativos (escondidos com `.visualmente-escondido`, nunca `display: none`) e o `label` inteiro é a área de toque: 44 px de altura no mínimo.
- Cada cor tem o **nome escrito** ao lado da amostra (Azul, Verde, Vinho, Dourado, Grafite). Quem não distingue cores escolhe pelo nome.
- Opção marcada: anel de 2 px #172033 afastado 2 px + ícone de "check" dentro da amostra. Não depender só da cor.

**Teclado:**
- Ordem do Tab: nome → ramo → grupo Estilo → grupo Cor → botão "Quero um site assim". A tela de prévia não recebe foco (não é interativa).
- Dentro de cada grupo de rádios, as setas mudam a opção (comportamento nativo; não trocar por `div` clicável). A tela muda na hora, também pelo teclado.
- Foco visível em tudo: contorno 2 px #315EF7, afastado 3 px. No rádio escondido, o contorno vai no `label` (`input:focus-visible + label`).
- Enter dentro do campo de nome **não** envia nada nem recarrega a página (`form` com `submit` bloqueado pelo JS; sem JS, o form não tem `action` que saia da página).

**Leitor de tela:**
- A prévia tem `aria-label="Prévia do seu site"` e **não** é região viva (anunciar a cada letra cansa).
- Ao lado do botão, um texto `.visualmente-escondido` com `aria-live="polite"` resume as escolhas, atualizado 600 ms depois da última mudança: "Prévia: empresa X, ramo Y, estilo Z, cor W."

**Texto estranho:** nome muito longo quebra em até 2 linhas no título da prévia e corta com reticências depois disso; emoji aparece normal; `<b>` digitado aparece como texto (o JS usa só `textContent`).

**Sem JS:** os controles aparecem, a tela mostra a prévia pronta ("Sua empresa") e o botão do WhatsApp funciona com a mensagem padrão. Uma frase pequena aparece só com `.sem-js`: "Ative o JavaScript para a prévia mudar enquanto você escolhe."

---

## Filtro do catálogo (exemplo Ondalta)

- Filtros são `button` de verdade, com `aria-pressed="true|false"`, dentro de um grupo com rótulo (`role="group" aria-label="Filtrar por categoria"`). Só um ativo por vez.
- No celular, os filtros ficam numa linha que rola de lado **dentro dela mesma** (`overflow-x: auto` no grupo, sem barra visível), com 44 px de altura. A página não ganha rolagem horizontal. O filtro ativo rola para dentro da vista.
- Ao filtrar, o foco **fica no botão** apertado. Um texto com `aria-live="polite"` diz "Mostrando 4 produtos de Fones" (ou "Mostrando todos os 10 produtos").
- Produtos escondidos pelo filtro usam o atributo `hidden` (sai da ordem do Tab e do leitor de tela).
- Cada produto abre o detalhe por um link/botão com o nome do produto como texto ("Ver detalhes de Fone Ondalta Studio", com o nome visível e o resto em `.visualmente-escondido`).
- **Detalhe (`<dialog>`):** abre com `showModal()`; o foco vai para o título do produto; fecha com Esc, com o botão "Fechar" (44×44 px, no canto, com texto ou `aria-label`) e ao tocar fora; ao fechar, o foco volta para o produto que abriu. No celular, o diálogo ocupa a tela toda e rola por dentro.
- **Sem JS:** todos os produtos aparecem, os filtros ficam escondidos (o grupo de filtros vem com o atributo `hidden` no HTML e o JS tira) e o link de cada produto leva à âncora `#produto-<id>` com o detalhe escrito na página.

---

## Assinatura (leitura do texto)

O que se vende é uma assinatura, e isso pode assustar ("fidelidade", "contrato"). O texto precisa ser claro, sem letra miúda.

- Abrir com uma frase só: o que é ("Seu site é contratado como uma assinatura: uma adesão reduzida e uma mensalidade fixa.").
- Os passos como lista ordenada (`ol`), com ícone de linha: adesão → site no ar → cuidado todo mês → depois de 12 meses, mês a mês. Computador: em linha, com a linha de planta ligando os passos. Celular: em coluna, um embaixo do outro.
- "O que a mensalidade cobre" como lista (`ul`) com visto: site no ar, domínio, ajustes de texto e foto, pequenas melhorias, suporte técnico. Cada item em uma linha curta.
- A regra do contrato no **mesmo tamanho e cor do texto normal** (#172033, 16–17 px), nunca em cinza pequeno, nunca com asterisco: "O primeiro contrato é de 12 meses. Depois, segue mês a mês, sem fidelidade. Se precisar cancelar antes, valem as condições de rescisão do contrato."
- "12 meses" e "mês a mês" em peso 600 (não em cor).
- Linhas com no máximo 65 caracteres. Parágrafos de até 3 linhas.
- O botão "Quero saber os valores" vem logo depois, sem precisar rolar muito (no máximo uma tela de distância do começo da seção no computador).

---

## Exemplos (os três sites)

- A faixa "Site de exemplo criado pela Upgrade Lab" é a primeira coisa lida pelo leitor de tela (`aside` com `aria-label="Aviso: site de exemplo"`).
- O link "Voltar para a Upgrade Lab" sempre visível no computador (faixa presa). No celular, a faixa fica no alto da página.
- Todo botão de contato do exemplo diz o que acontece. "Agendar avaliação" e "Consultar disponibilidade" abrem o WhatsApp **da Upgrade Lab**; por isso, ao lado do primeiro desses botões, uma linha pequena: "Neste exemplo, o botão fala com a Upgrade Lab."
- Cada exemplo tem um `h1` só, menu que funciona no celular (mesmas regras do menu principal) e foco visível nas cores do exemplo.

---

## Formulário de contato

- Três campos, nesta ordem: "Seu nome" (obrigatório), "Nome da empresa" (obrigatório), "O que você precisa no site? (opcional)" (`textarea`, 3 linhas).
- Rótulos sempre visíveis acima do campo, letra de 16 px, campos de 48 px.
- Erro: mensagem escrita embaixo do campo, ligada por `aria-describedby`, dizendo o que fazer ("Escreva seu nome para a mensagem sair completa."). Foco vai para o primeiro campo com erro.
- A prévia ao vivo da mensagem fica ao lado (computador) ou embaixo (celular), com `aria-live="polite"`.
- Botão "Enviar pelo WhatsApp" de largura total no celular. Abaixo, o link direto "Prefere chamar direto? Abrir o WhatsApp".

---

## Acessibilidade (o site todo)

- Um `h1` por página; h2 por seção; h3 dentro. Sem pular nível.
- Primeiro item do `<body>` no índice: link "Pular para o conteúdo", visível ao receber foco.
- Ordem de leitura = ordem visual. Nada de `order` ou `flex-direction: row-reverse` que troque a ordem do texto.
- Imagens com `alt` que diz o que se vê. Fotos dentro das telas do topo: `alt=""` (a tela inteira já tem `aria-label`). Ícones decorativos com `aria-hidden="true"`.
- Linhas de planta, grade técnica e corte diagonal: `aria-hidden="true"`.
- Foco visível em todo elemento interativo (2 px #315EF7; no navy, #8FA8FF). Nunca `outline: none` sem substituto.
- "Como funciona" preso: sem rolagem presa no celular e no teclado. A lista `ol.etapas` é texto normal, lida em ordem; a etapa ativa ganha `aria-current="step"`, mas o conteúdo de todas as etapas está sempre no HTML.
- Vitrine 3D: os links dos projetos continuam tocáveis durante a rotação (a rotação é pequena) e cada cartão tem texto e link de verdade.
- Transição de página: depois de abrir um exemplo, o foco começa no topo da nova página (comportamento normal do navegador; não mexer).
- "Reduzir movimento": nada se mexe, nada fica escondido, rolagem nativa.
- Conteúdo visível por padrão: títulos h2, cartões, telas e o botão flutuante aparecem sem JS e se a animação falhar. Estados iniciais escondidos só existem quando o `movimento.js` os coloca (GSAP na hora ou CSS debaixo de `html.movimento-ligado`).
