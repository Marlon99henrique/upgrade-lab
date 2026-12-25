# Site da Upgrade Lab: guia do dono

Este guia explica como o site novo funciona e como mexer nele sozinho. Leia com calma: cada parte diz qual arquivo abrir e o que trocar.

A página inicial (desde 2026-12-21) é o **site premium com as cores atuais**: o layout do site anterior (topo com as três telas, seções em sequência) em obsidiana e âmbar, com títulos em Space Grotesk. A Upgrade Lab vende 3 serviços: **site** e **atendimento 24h no WhatsApp** (chatbot ou agente de IA) por assinatura (adesão + mensalidade) e **automação** sob encomenda (orçamento por problema). Nenhum preço aparece no site. As cores e as letras ficam em `css/cores-atuais.css`, usado pela página inicial, pela Privacidade e pelos Termos: para trocar uma cor, troque ali. A página do fundo em vídeo foi guardada em `prototipos/fundo-video/`.

## Como o projeto está organizado

```
site/                        ← o site. SÓ ESTA PASTA vai para a internet.
  index.html                 ← a página principal (todas as seções)
  privacidade.html           ← Política de Privacidade
  termos.html                ← Termos de uso
  css/cores-atuais.css       ← as cores e as letras de hoje (a "cara" do site)
  css/cores-e-fontes.css     ← tamanhos e espaços (e as cores antigas, usadas só no site anterior)
  css/estilo.css             ← o visual das seções
  css/telas.css              ← as telas de exemplo do topo
  css/premium.css            ← o acabamento premium: topo escuro em tela cheia, vidro, brilhos, cartões
  css/movimento.css          ← as animações
  js/config.js               ← número do WhatsApp, mensagens, chave liga/desliga
  js/whatsapp.js             ← monta os links do WhatsApp
  js/main.js                 ← menu, botão flutuante, formulário
  js/movimento.js            ← as animações (montagem do topo, rolagem, vitrine 3D)
  js/telas-foco.js           ← no topo, a tela sob o mouse cresce e vem para a frente
  js/vendor/                 ← bibliotecas de animação (GSAP e Lenis), guardadas aqui
  exemplos/                  ← os sites de exemplo (cada um na sua pasta)
  img/  fonts/               ← imagens e as letras (Space Grotesk e Inter)
  robots.txt, sitemap.xml    ← ajudam o Google a encontrar as páginas
testes/                      ← testes automáticos (conferem as regras do site)
scripts/                     ← ferramentas: conferir no navegador, gerar imagens, mostrar links
docs/                        ← direção de arte, usabilidade, revisão e créditos das fotos
.github/workflows/           ← automação que testa e publica a pasta site/
```

Cada seção do `index.html` começa com `<!-- ===== SEÇÃO: NOME ===== -->` e termina com `<!-- ===== FIM: NOME ===== -->`. Assim fica fácil achar uma parte inteira.

## Como ver o site no seu computador

Jeito mais fácil: no VS Code, instale a extensão **Live Server**, abra `site/index.html` e clique em **Go Live** (canto de baixo). O site abre no navegador e atualiza sozinho quando você salva.

Sem extensão: abra o terminal na pasta `site` e rode:

```
python -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador. Para ver como fica no celular, aperte **F12** e clique no ícone de celular (ou **Ctrl+Shift+M**).

Uma coisa que parece erro, mas não é: **a montagem das telas do topo só acontece uma vez por aba**. Se você recarregar a página, as telas já aparecem prontas. Para ver a montagem de novo, abra o site numa aba nova. Quem ligou "reduzir movimento" no aparelho (ou está sem JavaScript) vê tudo pronto e parado, sempre.

Outra: em "Como funciona" (Método LAB), **a linha entre as etapas se enche conforme a rolagem** e o número acende quando ela chega. Os textos das etapas estão no `index.html` (procure por "SEÇÃO: METODO").

### Como rodar os testes

Na pasta principal do projeto (não dentro de `site`), rode:

```
python -m unittest discover -s testes -v
node --test testes/
```

Se tudo estiver certo, aparece `OK` e `fail 0`. Se algo falhar, a mensagem diz o quê. Os testes conferem, por exemplo: que não tem preço no site, que todo botão de WhatsApp funciona, que toda imagem tem descrição, que nenhum arquivo está faltando e que as cores são as da marca.

**Rode os testes sempre antes de publicar.**

### Como conferir no navegador (capturas de tela)

O `conferir.py` abre cada página no Google Chrome, em várias larguras (de celular pequeno até tela grande), tira uma foto de cada uma e procura problemas: rolagem para o lado, texto escondido, topo que não cabe na tela, erro no console.

Na primeira vez, instale a ferramenta:

```
python -m pip install --user playwright
```

Depois, na pasta principal do projeto, rode os três jeitos:

```
python scripts/conferir.py
python scripts/conferir.py --movimento off
python scripts/conferir.py --js off
```

- O primeiro abre o site normal, com as animações.
- `--movimento off` abre como quem pediu "reduzir movimento".
- `--js off` abre sem JavaScript (o site precisa funcionar assim também).

No fim aparece `Tudo certo.` ou uma lista de linhas `FALHA: ...`. As fotos ficam em `testes/capturas/` (essa pasta não vai para o GitHub). Demora alguns minutos.

## Como trocar textos

Quase todo texto está no `site/index.html`. Abra o arquivo, procure a seção (ex.: `SEÇÃO: COMO CONTRATAR`) e troque o texto entre as marcas, sem apagar as marcas (`<p>`, `<h2>` etc.). Os textos aprovados de cada estação também estão em `docs/textos-laboratorio.md`: se mudar no site, mude lá também.

- **Título e texto do topo:** na seção `ENTRADA`. Se mudar o título, confira no celular e no notebook se ele ainda cabe na primeira tela (o `conferir.py` avisa).
- **Perguntas frequentes:** na seção `DÚVIDAS`. Cada pergunta é um `<details>`: o `<summary>` é a pergunta, o `<p>` é a resposta.
- **Quem está por trás:** é o seu texto, igual ao do site antigo. Pode mudar quando quiser. (O teste confere esse texto; se você mudar, atualize também a lista `SOBRE_PARAGRAFOS` em `testes/test_site.py`.)
- **Páginas legais:** `privacidade.html` e `termos.html`.
- **Título e descrição para o Google:** no começo do `index.html` (`<title>` e `<meta name="description">`).

Regras que valem sempre: nada de preço (nem "R$", nem "reais"), nada de número, opinião ou cliente inventado fora do modo protótipo, e nada de loja virtual. Hoje a Upgrade Lab vende 3 serviços e o site pode anunciar os três: **site** e **atendimento 24h no WhatsApp** (chatbot ou agente de IA) por assinatura, sempre com as palavras "adesão + mensalidade"; e **automação** sob encomenda, sempre com "orçamento por problema". Os testes avisam se escapar algo assim.

### Número e mensagens do WhatsApp

O número fica num lugar só: `site/js/config.js`, em `whatsapp: '61981788041'` (DDD + número, só os dígitos). As mensagens ficam logo abaixo, em `mensagens`. **Toda mensagem começa com "Olá! Vi o site da Upgrade Lab"**: mantenha esse começo.

Cada botão do WhatsApp no HTML tem um `data-wa="nome"`, que diz qual mensagem ele usa (ex.: `data-wa="assinatura"` usa a mensagem `assinatura`).

Para trocar o número:

1. Troque em `config.js`.
2. Cada botão também tem o link escrito no `href` (é a reserva, para quando o JavaScript falha). Rode `node scripts/mostrar_links.js`: ele mostra o link certo de cada mensagem. Copie cada um para o `href` dos botões com o mesmo `data-wa`, no `index.html` e nos três exemplos.
3. No `index.html`, troque também `"telephone": "+5561981788041"` (na ficha da empresa para o Google, no começo do arquivo).
4. Rode os testes. Se esqueceu algum botão, o teste diz qual.

### A chave `mostrarPortfolio`

Em `site/js/config.js`, `mostrarPortfolio: true` mostra a seção **Projetos** (a vitrine com o site da Reforlar e o seu portfólio). Com `false`, a seção some e somem também os links "Projetos" do menu e o "Conhecer projetos" do topo, para não sobrar link quebrado. Coloque ali só trabalho real.

## Como trocar cores e letra

As cores e as letras ficam em `site/css/cores-atuais.css`. Trocar ali muda a página inicial, a Privacidade e os Termos.

- **Cores:** cada linha `--cor-...: #código;` é uma cor. Alguns nomes são antigos: `--cor-azul: #E5A93C;` hoje é o **âmbar** dos botões. Troque só o código, não o nome. Antes, teste se o texto continua fácil de ler (pesquise "contrast checker": o mínimo é 4.5). Algumas partes da página inicial têm a cor escrita no bloco `<style>` do `index.html`: use "Localizar" do VS Code para achar o código antigo.
- **Letras:** títulos em Space Grotesk e texto em Inter, guardadas em `site/fonts/` (não dependem do Google Fonts). Para trocar, coloque o arquivo novo `.woff2` em `site/fonts/` e mude o `@font-face` e as linhas `--titulo` e `--fonte`.
- **Tamanhos e espaços:** as linhas `--fs-...` e `--espaco-...` ficam em `site/css/cores-e-fontes.css`.
- **Imagem que aparece ao mandar o link no WhatsApp:** `python scripts/gerar_imagens.py` refaz a `og-image.png` (os textos e as cores ficam no começo do arquivo). O WhatsApp guarda a imagem antiga por um tempo: ao trocar, aumente o número em `og-image.png?v=2` no começo do `index.html`.

O visual oficial é **obsidiana e âmbar** (desde dezembro de 2026).

## Os sites de exemplo

São oito sites inventados, feitos para mostrar o que a Upgrade Lab entrega. Os nomes são inventados e **não são clientes**:

| Pasta | Empresa inventada | Tipo |
|---|---|---|
| `site/exemplos/arquitetura/` | Talude Arquitetura | site institucional (várias seções) |
| `site/exemplos/servicos/` | Prumo (fisioterapia e pilates) | página única de serviços |
| `site/exemplos/catalogo/` | Ondalta (fones e caixas de som) | loja virtual: preço, carrinho, entrega, pagamento e acompanhamento do pedido, tudo de mentira |
| `site/exemplos/moveis/` | Vitta Móveis | catálogo com cor da parede, quatro ambientes, ficha de cada peça e o teste "Cabe na sua parede?" |
| `site/exemplos/barbearia/` | Lord's Barber | agendamento: a cadeira gira com a rolagem; a pessoa escolhe serviço, barbeiro, dia e horário e vê a mensagem pronta |
| `site/exemplos/moda/` | Vellora | loja de roupas com provador: a peça escolhida aparece no manequim, com 3 cores e tamanho, e o look vira um pedido de WhatsApp |
| `site/exemplos/cafe/` | Grão Alto | loja virtual simples. **Guardado:** saiu da vitrine em 2026-12-25, quando a Ondalta virou a loja virtual |
| `site/exemplos/oficina/` | Rota Nove | área do cliente: entrada e acompanhamento do conserto |

Nos quatro últimos, nada é enviado, cobrado ou guardado. Os valores do café e da Ondalta são inventados.

**Os seis níveis (Serviços > Sites):** cada nível tem quatro peças no `index.html` com o mesmo número: a opção (`nv1`), a tela (`nv-tela--1`), a barra (`nv-barra--1`) e o texto (`nv-info--1`). No computador, a rolagem da página troca o nível; para deixar mais curta ou mais comprida, mude `PASSO` em `js/niveis.js`. No celular, aparece um carrossel em arco com as telas (`sv-roda`) e, embaixo, o texto da tela que está no centro (`sv-banner`), com os mesmos textos. **Para mudar um texto, mude nos dois lugares: no `nv-info` e no `sv-banner`.** O visual dos dois fica em `css/niveis.css`. As mensagens do WhatsApp são `nivel1` a `nivel6` no `config.js`. Se mudar um dos quatro exemplos novos, refaça a imagem da vitrine: `python scripts/capturar_niveis.py moveis` (ou `barbearia`, `oficina`). A Prumo, a Vellora e a Ondalta aparecem em vídeo: `python scripts/gravar_site.py vellora` (ou `prumo`, `ondalta`).

Como funcionam:

- Cada exemplo tem o próprio `index.html`, o próprio `estilo.css` e a própria letra (pasta `fonts/` dentro dele).
- No alto de cada exemplo há uma faixa escura: "Site de exemplo criado pela Upgrade Lab", o link "Voltar para a Upgrade Lab" e o botão "Quero um site assim", que abre o **seu** WhatsApp com a mensagem daquele exemplo (`exemploArquitetura`, `exemploServicos`, `exemploCatalogo` no `config.js`). A faixa é igual nos três e fica em `site/exemplos/exemplos.css` e `exemplos.js`.
- Os botões de contato dentro dos exemplos não abrem nada: são os que têm `data-so-exemplo` no HTML e mostram o aviso "Página de exemplo" (`site/exemplos/aviso.js`). Só o "Quero um site assim", da faixa, abre o seu WhatsApp.
- Para um texto ou uma foto surgir ao rolar a página, escreva `data-surge` dentro da etiqueta dele no HTML (ou `data-surge-filhos` na caixa, para os itens surgirem um depois do outro). Para tirar o efeito, apague essa palavra.
- A barra de rolagem de cada exemplo tem as cores dele: são as linhas `--barra-...` no começo do `estilo.css`. O desenho é o mesmo nos três (`exemplos.css`).
- Os exemplos ficam **fora do Google** (`noindex` no começo de cada página e fora do `sitemap.xml`), para não parecerem empresas de verdade.
- **Loja virtual (Ondalta):** o preço de cada produto fica no `index.html` em dois lugares, no cartão e na ficha (e no destaque, para os três que aparecem lá). Mude em todos, com a parcela de 6 vezes. O preço da entrega e a compra mínima para ela sair de graça ficam no começo de `loja.js`. Os produtos estão no `index.html`. Cada produto tem uma categoria (`data-categoria`), e os botões de filtro usam os mesmos nomes. Sem JavaScript, todos os produtos aparecem e o link de cada um leva à ficha dele, mais abaixo. O filtro e a janela de detalhe ficam em `catalogo.js`.
- **Telas do topo:** cada tela mostra um serviço: a Talude é o site, o celular é o atendimento no WhatsApp e a janela "Automação · Clínica Prumo" é a automação. Tudo está escrito no próprio `index.html` (seção `INICIO`), com o visual em `css/telas.css`. Quando a conversa chega em "Pronto, marcado", as quatro etapas acendem uma a uma; os tempos ficam no começo de `js/topo-conversa.js`. Se você mudar o dia ou a hora na conversa, mude também na etapa "Agenda" e na lista de horários. No telefone a janela da automação não aparece (ficam o site e a conversa). As telas do topo não têm clique: os exemplos abrem em Serviços.
- **Prumo (versão premium):** títulos em Instrument Serif e texto em Lexend (as duas em `site/exemplos/servicos/fonts/`). O movimento fica em `site/exemplos/servicos/prumo.js`: o peso do prumo balançando, a foto de Tratamentos que troca com a rolagem, o fio da Avaliação que se enche, as entradas, o "aberto agora" dos Horários (o horário fica na linha `HORAS` e também na tabela do `index.html`: mude nos dois) e o painel "Monte o seu pedido". Para desligar o movimento, tire a linha `<script src="prumo.js" defer></script>` do `index.html`; a página continua inteira (somem só o "aberto agora" e o painel do pedido).
- **Fotos:** vêm do Unsplash, em `site/img/exemplos/`. Para baixar de novo ou em outro tamanho, use `python scripts/preparar_fotos.py`.

## Como publicar no GitHub Pages

**Enviar para o ramo `main` publica.** Mudanças em outro ramo não aparecem no site no ar.

O repositório precisa ser **público** (só a pasta `site` vira o site).

**Uma vez só, para ligar:**

1. No repositório no GitHub, vá em **Settings → Pages**.
2. Em **Source**, escolha **GitHub Actions**.

**Para publicar:** envie as mudanças para o `main` (`git push`). A automação em `.github/workflows/publicar.yml` faz o resto:

1. Roda os testes. **Se algum falhar, nada é publicado** (o site anterior continua no ar).
2. Publica só a pasta `site`.

Acompanhe na aba **Actions** do repositório: bolinha verde é sucesso, vermelha é erro (clique para ver qual teste falhou). Em 1 ou 2 minutos o site fica em `https://marlon99henrique.github.io/upgrade-lab/`.

## Quando tiver domínio próprio

Hoje todos os endereços apontam para `https://marlon99henrique.github.io/upgrade-lab/`. Quando o domínio existir, troque esse endereço por ele nestes lugares (use "Localizar e substituir" do VS Code, em toda a pasta `site`):

- `site/js/config.js`: o `endereco`.
- `site/index.html`, no começo (head): `canonical`, `og:url` e `og:image`.
- `site/index.html`, na ficha da empresa para o Google (JSON-LD, o bloco `application/ld+json`): `url` e `image`.
- `site/sitemap.xml`: as três linhas `<loc>`.
- `site/robots.txt`: a linha `Sitemap:`.
- Páginas legais: o `canonical` de `site/privacidade.html` e de `site/termos.html`.
- `site/404.html` (a página de endereço errado): trocar `/upgrade-lab/` por `/` nos dois botões.
- Os três exemplos: o `canonical` de cada `site/exemplos/*/index.html`.

Depois, ligue o domínio no GitHub (**Settings → Pages → Custom domain**), crie as entradas de DNS que o GitHub pedir no lugar onde registrou o domínio e marque **Enforce HTTPS** quando aparecer.

Os testes conferem o endereço. Troque também o endereço nos testes: a linha `BASE = ...` de `testes/test_site.py` e de `testes/test_exemplos.py`, e o `endereco` em `testes/whatsapp.test.js`. Depois rode os testes.

## O que ainda falta preencher

Hoje nada aparece vazio para o visitante: o que ainda não existe ficou fora do site. Quando você tiver:

- **E-mail da empresa:** em `config.js` (`email`), no rodapé das três páginas e como contato na Política de Privacidade e nos Termos.
- **Instagram:** em `config.js` (`instagram`) e no rodapé das três páginas (`<a href="https://instagram.com/SEU-PERFIL" target="_blank" rel="noopener">`).
- **CNPJ ou nome completo do responsável:** na Política de Privacidade, em "Quem é o responsável pelos dados".
- **Domínio:** veja "Quando tiver domínio próprio", acima.
- **Preços:** ficam fora do site por decisão sua. Os valores vão no orçamento, pelo WhatsApp. Se um dia quiser mostrar, lembre que hoje os testes bloqueiam "R$" no site.
- **Número definitivo do WhatsApp:** se mudar, veja "Número e mensagens do WhatsApp", acima.
- **Projetos novos:** cada trabalho real entra como um cartão na seção `PROJETOS` do `index.html`, com imagem, descrição e link.

Avisos:

- Os textos de privacidade e termos são um modelo em linguagem simples, não aconselhamento jurídico. Quando tiver clientes pagando, vale uma revisão com um advogado ou contador.
- Se adicionar Google Analytics ou pixel de anúncios, atualize a Política de Privacidade e coloque um aviso de cookies.

## Créditos das imagens

As fotos dos sites de exemplo são do Unsplash (uso livre). A lista de cada foto, com o autor e a página de origem, está em [`docs/creditos-imagens.md`](docs/creditos-imagens.md). Toda foto nova precisa de uma linha nessa lista.

A sua foto (`site/img/foto.webp`) e as imagens dos projetos (`projeto-reforlar.webp`, `projeto-reforlar-celular.webp`) são suas.

As imagens em `site/img/capturas/` (`prumo.webp`, `talude.webp`, `ondalta.webp`) são capturas de tela da Prumo, da Talude e da Ondalta, usadas nos protótipos guardados. Se mudar um exemplo, tire a captura de novo (960 × 577, formato webp). Na aba Sites, a Prumo (nível 1) e a Ondalta (nível 3) aparecem em vídeo, com os efeitos dele (`prumo.mp4`, `talude.mp4`, `ondalta.mp4`, com as imagens paradas `-poster.webp`). Se mudar um desses sites, grave o vídeo de novo: `python scripts/gravar_site.py prumo` (ou `talude`, ou `ondalta`). Leva uns 2 minutos. A `prumo-og.jpg` (1200 × 630) é a imagem que aparece quando o link da Prumo é enviado no WhatsApp.

## Protótipo do fundo em vídeo: os 4 capítulos (dez/2026)

Foi a página inicial até 2026-12-21. Hoje fica em `site/prototipos/fundo-video/`. O texto abaixo continua valendo para ela.

A página rola normal, de cima para baixo. Atrás do texto passa um fundo em vídeo que **anda junto com a rolagem**: rolou para baixo, o vídeo anda para a frente; rolou para cima, ele volta. A página é dividida em 4 capítulos, e cada capítulo tem a sua cena:

| Capítulo | Cena do fundo | Seções no `index.html` |
|---|---|---|
| `entrada` | Telas de código (âmbar) | `ENTRADA` (`#inicio`) |
| `sites` | Notebook com o site da Reforlar na tela | abertura "01 · Sites", `PRESENÇA`, `FORMATOS`, `MÉTODO` |
| `whatsapp` | Celular com a conversa de exemplo na tela | abertura "02 · WhatsApp e automação", `ATENDIMENTO 24H`, `AUTOMAÇÃO` |
| `nucleo` | Cidade à noite | abertura "03 · Como eu trabalho", `COMO CONTRATAR`, `PROJETOS`, `QUEM ESTÁ POR TRÁS`, `DÚVIDAS`, `CONTATO` |

Na troca de um capítulo para o outro o fundo passa por uma névoa (entrada → sites e whatsapp → núcleo) ou por um clarão (sites → whatsapp). No computador, o fundo também se mexe um pouco com o mouse.

**Onde fica cada coisa:**
- `site/js/fundo.js`: as contas (em que capítulo está, qual quadro mostrar, força da troca). Tem testes em `testes/fundo.test.js`.
- `site/js/fundo-cena.js`: quem desenha o fundo na tela.
- `site/js/cenas-dados.js`: gerado sozinho pelo script; diz quantos quadros cada cena tem. Não edite à mão.
- `site/css/fundo.css` (o fundo) e `site/css/secoes.css` (os painéis de texto).
- `site/img/cenas/<cena>/pc/` e `cel/`: os quadros (fotos `.webp` numeradas) para computador e celular, e o `poster.webp` (a foto parada da cena).

### Como trocar o texto de uma seção

1. Abra `site/index.html` e procure `SEÇÃO: ` com o nome da seção (tabela acima).
2. Troque só o texto. Não mude o `id`, o `data-cena`, o `data-veu`, o `data-passo` nem o `data-passos`.
3. Os passos que acendem um a um (Presença, Método e as mensagens da conversa) são os itens com `data-passo="0"`, `"1"`... Se tirar ou somar um passo, mude também o número em `data-passos` da seção.
4. `data-veu="escuro"` escurece mais o fundo atrás daquela seção (para o texto ler bem); `"claro"` deixa o vídeo mais visível.
5. Rode os testes e o `conferir.py`.

### Como trocar uma cena do fundo

1. Baixe o vídeo novo (só da Mixkit com a licença "Mixkit Stock Video Free License"; a "Restricted" não serve) e salve em `arquivos/cenas/<nome>.mp4`. Essa pasta fica fora do Git, porque os vídeos são grandes.
2. Em `scripts/cenas.json`, na cena certa, ajuste: `inicio` e `duracao` (o trecho do vídeo, em segundos), `fps` (quantos quadros por segundo), `cor` (`ambar` ou `quente`), `foco_x` (de 0 a 1: onde cortar o vídeo para o celular em pé), `fonte`, `licenca` e `credito`.
3. **Vídeo com tela verde:** em `tela`, ponha a imagem que vai aparecer dentro da tela (ex.: `arquivos/telas/reforlar.png`). O script acha o verde e encaixa a imagem com perspectiva. Se sobrar marquinha verde, use `"preencher": true`.
4. Rode `python scripts/gerar_cenas.py <nome>` (ex.: `python scripts/gerar_cenas.py sites`). Sem nome, ele gera todas. Precisa do `numpy`, do `Pillow` e do `imageio-ffmpeg` (`python -m pip install --user numpy pillow imageio-ffmpeg`).
5. O script regrava os quadros, o pôster e o `cenas-dados.js`, e cuida do peso (até 2,5 MB por cena no computador e 1 MB no celular). No celular, o site só baixa a cena do capítulo atual e a do próximo; os 4 pôsteres (fotos paradas) vêm logo no começo, para nunca aparecer tela preta.
6. Atualize o crédito em `docs/creditos-imagens.md` e confira no navegador.

### O modo do site: `CONFIG.modo`

Em `site/js/config.js`, a linha `modo: 'prototipo'` diz em que modo o site está:

- Hoje essa linha **não muda nada na página inicial**: a faixa "Prévia" e a conversa que ela controlava eram da página do fundo em vídeo, que foi para os protótipos.
- Antes de comprar o domínio, confira à mão os itens de exemplo da lista abaixo.

### Itens de exemplo para trocar antes do modo real

- **Os vídeos do fundo** (só na página guardada em protótipos) são de banco (Mixkit). Podem ficar no modo real, porque a licença permite, mas o ideal é trocar por imagens próprias com o tempo.
- **A conversa do Atendimento 24h:** "Clínica Prumo", inventada para mostrar como o robô atende. Ela aparece no celular do topo e na aba Atendimento 24h do `index.html`. Quando tiver um cliente de verdade (e a autorização dele), troque nos dois lugares.
- **As 8 tarefas da Automação:** Pedidos do WhatsApp, Lembrete de horário, Relatório do mês e as outras, marcadas como "Casos de exemplo".
- **Os seis níveis:** os sites da vitrine são inventados (a legenda diz "site fictício" e a nota avisa que são possibilidades, não pacotes).
- **Projetos:** só trabalho real (Reforlar e o próprio site). Não entra exemplo aqui.

### Como desligar os efeitos

- Quem pediu "reduzir movimento" no aparelho vê tudo pronto e parado.
- Sem JavaScript, todo o texto aparece, com as três soluções uma embaixo da outra.
- Para desligar uma animação para todos, tire o nome dela das listas em `iniciarMovimento`, no fim do `site/js/movimento.js`.

## Protótipos

- `site/prototipos/` guarda toda versão já feita, com `noindex`, e tem uma página índice em `/prototipos/` (sem link no site, abra pelo endereço): `laboratorio-ambar/` (âmbar com a abertura antiga), `laboratorio-azul/` (laboratório na paleta azul, foi a inicial antes do âmbar), `laboratorio-grafite/` (laboratório na paleta grafite e verde-lima), `cidade/` (cidade 3D com carro), `laboratorio-3d/` (jogo 3D do laboratório), `fliperama/`, `rpg/` e `site-anterior/` (site premium só de sites).
- Ramos de reserva: `backup-site-premium-2026-12-18` (antes do laboratório) `backup-laboratorio-3d-2026-12-19` (antes da cidade) `backup-cidade-3d-2026-12-19` (antes do laboratório de tecnologia) `backup-laboratorio-azul-2026-12-19` (antes do âmbar) `backup-laboratorio-ambar-2026-12-19` (antes do novo topo) `backup-laboratorio-estacoes-2026-12-20` (o laboratório 3D das 11 estações, antes do fundo em vídeo) e `backup-fundo-video-2026-12-21` (o fundo em vídeo, antes do site premium em âmbar).
- Os testes do site premium leem a cópia em protótipos (`ANTERIOR` em `testes/test_site.py`); a página inicial fica em `TestPaginaInicial`; o fundo em vídeo (em protótipos) em `TestPagina` e `TestFundoVideo`, a cidade em `TestCidade3D` e os protótipos em `TestPrototipos`.
