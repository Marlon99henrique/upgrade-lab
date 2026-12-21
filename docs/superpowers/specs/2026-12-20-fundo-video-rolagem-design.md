# Fundo em vídeo que anda com a rolagem: design

Data: 2026-12-20. Substitui o laboratório 3D (spec `2026-12-19-laboratorio-interativo-design.md`).

## Por que

O Marlon não gostou do laboratório 3D. Ele quer que o próprio site mostre ao cliente o nível que a Upgrade Lab entrega. A referência é o reel em `arquivos/exemplo.mp4`. Nele, o fundo é uma cena de cinema que anda junto com a rolagem, uma frase grande fica por cima, e a troca de cena acontece no próprio fundo (fumaça ou clarão), sem corte seco.

Este site é o primeiro nesse estilo e serve de modelo. Desde 2026-12-20, todos os sites do Marlon devem seguir o mesmo estilo (anotado em `upgrade-lab/padrao-visual-dos-sites.md` no segundo cérebro). Levar o estilo para o padrão dos agentes e para a Reforlar é um passo separado, depois deste.

## Metas

- A página rola normal, uma parte depois da outra. Não há painel fixo nem câmera 3D.
- O fundo é um vídeo que avança quando a pessoa desce, para quando ela para e volta quando ela sobe.
- São 4 cenas, como capítulos, e a troca entre elas acontece no fundo, por névoa ou por clarão.
- O mouse inclina a cena de leve (só no computador).
- As 11 estações continuam, com os textos de `docs/textos-laboratorio.md`.

## O que não é meta

- Cena 3D, Three.js, modelos GLB.
- Vídeos feitos por IA (podem entrar depois, cena por cena, sem mexer no resto).
- Textos novos. Só os ajustes de texto que a mudança de formato exigir, como tirar "Role para entrar no laboratório" e as referências a "zona" e "estação".
- Levar o estilo para outros sites.

## O que faria o projeto falhar, mesmo funcionando

- O texto fica difícil de ler por cima do vídeo.
- A cena dá trancos ao rolar, ou demora a aparecer no celular.
- As cenas parecem soltas, sem uma história, e o site fica com cara de "banco de imagens".
- Personagens, marcas ou qualquer coisa copiada do reel de referência aparecem no site.
- A página pesa tanto que o celular trava.

## Regras que valem (do CLAUDE.md da pasta `sites`)

- Funciona sem JavaScript, respeita "reduzir movimento", cabe em notebook de tela baixa e é rápido no celular.
- O modo protótipo e a faixa "Prévia" continuam (`config.js`).
- Toda mensagem de WhatsApp começa com "Olá! Vi o site da Upgrade Lab".
- Não há preço no site, e Brasília não aparece como limite.
- O site está no ar. Publicar é sinal vermelho: só com o "sim" do Marlon.

## Caminhos considerados

1. **Vídeos gratuitos de banco** (Pexels, Pixabay), ligados à rolagem, com névoa e clarão feitos em código. Custo zero e rápido. O risco é as cenas parecerem soltas. **Escolhido pelo Marlon.**
2. **Vídeos gerados por IA para o site.** Ficam mais perto do reel e são únicos, mas as boas ferramentas são pagas e o Marlon teria que gerar as cenas. Fica para depois: a estrutura deixa trocar cena por cena.
3. **Cena 3D em código.** É grátis e única, mas é o visual que ele acabou de recusar.

## O desenho

### As 4 cenas (capítulos)

| Cena | Estações por cima | O que mostrar (proposta) | Entrada da cena |
|---|---|---|---|
| 1 · Entrada | Entrada | laboratório ou sala escura com luz âmbar, câmera se aproximando | primeira tela |
| 2 · Sites | Presença, Formatos, Método | telas, notebook, mãos trabalhando num site | névoa |
| 3 · WhatsApp | Atendimento 24h, Automação | celular aceso à noite, mensagens, máquinas trabalhando sozinhas | clarão |
| 4 · Núcleo | Como contratar, Projetos, Quem está por trás, Dúvidas, Contato | pessoa trabalhando, mesa, cidade à noite pela janela | névoa |

- Para as cenas parecerem uma história só, os vídeos devem ter luz quente e fundo escuro, puxando para a obsidiana e o âmbar, e todos levam o mesmo tratamento de cor em código (escurecer e tingir de leve).
- Os vídeos não podem mostrar rostos em primeiro plano, marcas, logos ou telas com texto legível de outra empresa.

**Decidido depois da prova (2026-12-21):**
- As cenas mostram o foco da empresa, não paisagens genéricas.
- Sites e WhatsApp usam vídeos com tela verde (Mixkit, licença livre): a tela verde é trocada, quadro a quadro, pelos sites reais do Marlon (Reforlar, Prumo, Talude) no notebook e pela conversa do atendimento 24h no celular. A troca é feita no computador, antes de gerar os quadros.
- Só entram vídeos com a "Mixkit Stock Video Free License" (ou licença igual de outro banco). A "Restricted License" fica de fora.
- A prova está em `site/prototipos/prova-video/` (descartável): cidade, névoa de fumaça real e telas de código.

### Como o fundo se comporta

- O fundo fica preso atrás da página, em tela inteira. Cada capítulo tem o seu trecho de rolagem: do começo ao fim do capítulo, o vídeo vai do primeiro ao último quadro.
- Na primeira tela de cada capítulo, a cena aparece clara, com o título grande. Quando entram os blocos de texto, o fundo escurece e anda mais devagar, para o texto ficar fácil de ler.
- A troca de capítulo dura cerca de meia tela de rolagem. Na névoa, uma camada de fumaça cobre a cena velha e se abre já mostrando a nova. No clarão, uma luz âmbar enche a tela e baixa já na cena nova. Só existem esses dois efeitos, sempre os mesmos, para o site ficar coerente. Eles também andam com a rolagem: quem sobe vê a troca ao contrário.
- O mouse inclina a cena de leve para o lado do cursor, com um deslocamento pequeno e suave. No toque, isso não existe.

### Estrutura da página

- Cabeçalho fixo com o menu atual (Sites, Atendimento 24h, Automação, Como contratar, Dúvidas) e o botão do WhatsApp.
- As 11 estações viram seções comuns, na ordem atual, com os mesmos ids (`#inicio`, `#presenca`, `#formatos`, `#metodo`, `#atendimento`, `#automacao`, `#contratar`, `#projetos`, `#quem`, `#duvidas`, `#contato`). Os links do menu continuam funcionando.
- O trilho lateral das estações sai, porque era do painel fixo.
- O que já funciona dentro das estações (abas de Formatos, os passos que acendem, a conversa de exemplo do atendimento, formulário de contato) continua, se não depender da câmera 3D ou do painel fixo.
- O rodapé continua com o botão "Efeitos: completos / leves / desligados" e ganha os créditos dos vídeos.

### Cores e letras

- Continuam a obsidiana, o âmbar e as fontes atuais (`css/cores-e-fontes.css`).

### Sem JavaScript, "reduzir movimento" e efeitos

- **Sem JavaScript:** cada capítulo mostra uma imagem parada (um quadro do seu vídeo), com o mesmo escurecimento. A página continua inteira e legível.
- **"Reduzir movimento" ligado:** é igual a sem JavaScript, mas a troca entre as imagens paradas é um esmaecer curto, sem névoa nem clarão.
- **Efeitos completos:** tudo o que está acima.
- **Efeitos leves:** o vídeo anda com a rolagem, mas em resolução menor, sem a inclinação do mouse, e a troca vira um esmaecer simples.
- **Efeitos desligados:** imagens paradas, como sem JavaScript.

### Celular

- Usa uma versão menor de cada cena (menos quadros e quadros menores, recortados na vertical).
- Só baixa a cena do capítulo atual e a do próximo. As outras esperam.
- Até a sequência chegar, a imagem parada do capítulo fica no lugar.

### Como o vídeo vira fundo (escolha técnica)

- Cada vídeo vira uma sequência de imagens WebP, e a página desenha o quadro certo numa tela (`canvas`) conforme a rolagem. Escolhemos isso porque mexer na posição de um vídeo comum dá trancos, principalmente no celular.
- Os quadros são gerados no computador com o ffmpeg que já vem com o `imageio_ffmpeg` (já instalado). O script fica em `scripts/` e o LEIAME explica como trocar uma cena: pôr o vídeo novo na pasta, rodar o script e pronto. É assim que um vídeo de IA entra no lugar depois.
- A rolagem usa o GSAP e o ScrollTrigger que já estão em `js/vendor/`.

### O que sai

- `js/laboratorio.js`, `js/estacoes.js`, `css/estacoes.css`, os arquivos do Three.js e do GLTF em `js/vendor/`, `img/laboratorio/` e os testes que só valem para o laboratório. Antes de apagar, a versão atual vai para o ramo `backup-laboratorio-estacoes-2026-12-20` no GitHub.

## Ordem de trabalho

1. **Prova rápida, primeiro:** o CEO faz direto só a Entrada e a passagem para Sites (2 vídeos, a névoa e o mouse), sem equipe e sem testes, para o Marlon sentir o movimento e aprovar. É a regra da "tela para aprovar sai barata", adaptada: aqui o movimento é o que se aprova, então este pedaço leva o JavaScript mínimo.
2. **Depois do "sim" dele:** o diretor-de-arte escolhe os vídeos das 4 cenas e o tratamento de cor (`docs/direcao-de-arte.md`). O redator faz os ajustes de texto. Depois vêm o construtor, o animador, o lapidador, o revisor e o testador, nessa ordem.
3. **Publicar:** só com o "sim" do Marlon.

## Escolhas deixadas para quem constrói (marcadas como escolha do CEO)

- Quais vídeos exatos usar. Quem constrói escolhe, dentro das regras acima, e o Marlon revê na prova e no protótipo.
- Quantidade de quadros por cena. Ponto de partida: até 2,5 MB por cena no computador e até 1 MB no celular.
- A força exata do escurecimento, da inclinação do mouse e da névoa, ajustada olhando a tela, com o texto sempre fácil de ler.
- Se os vídeos de banco não puderem ser baixados por script, quem constrói passa ao Marlon os links para ele baixar e colocar em `arquivos/`.
