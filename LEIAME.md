# Site da Upgrade Lab: guia do dono

Este guia explica como o site novo funciona e como mexer nele sozinho. Leia com calma: cada parte diz qual arquivo abrir e o que trocar.

A página inicial é o **laboratório interativo** (desde 2026-12-19): uma cena 3D em que a câmera estaciona em 11 estações, em 3 zonas. A Upgrade Lab vende 3 serviços: **site** e **atendimento 24h no WhatsApp** por assinatura (adesão + mensalidade) e **automação** sob encomenda (orçamento por problema). Nenhum preço aparece no site. O jeito de mexer nas estações está em "Página inicial: as 11 estações", mais abaixo.

## Como o projeto está organizado

```
site/                        ← o site. SÓ ESTA PASTA vai para a internet.
  index.html                 ← a página principal (todas as seções)
  privacidade.html           ← Política de Privacidade
  termos.html                ← Termos de uso
  css/cores-e-fontes.css     ← cores, letra e espaços (a "cara" do site)
  css/estilo.css             ← o visual das seções
  css/telas.css              ← as telas de exemplo do topo
  css/premium.css            ← o acabamento premium: topo escuro em tela cheia, vidro, brilhos, cartões
  css/movimento.css          ← as animações
  js/config.js               ← número do WhatsApp, mensagens, chave liga/desliga
  js/whatsapp.js             ← monta os links do WhatsApp
  js/main.js                 ← menu, botão flutuante, formulário
  js/movimento.js            ← as animações (montagem do topo, rolagem, vitrine 3D)
  js/vendor/                 ← bibliotecas de animação (GSAP e Lenis), guardadas aqui
  exemplos/                  ← os três sites de exemplo (cada um na sua pasta)
  img/  fonts/               ← imagens e a letra Manrope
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

Outra: se você recarregar a página já no meio de "Como funciona", a tela dessa seção pode piscar por um instante enquanto se arruma na etapa certa. É normal e só acontece ao recarregar ali.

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

Tudo fica em `site/css/cores-e-fontes.css`. O resto do site só usa esses nomes, então trocar ali muda o site inteiro.

- **Cores:** cada linha `--cor-...: #código;` é uma cor. Por exemplo, `--cor-azul: #315EF7;` é o azul dos botões. Troque só o código. Antes, teste se o texto continua fácil de ler (pesquise "contrast checker": o mínimo é 4.5).
- **Letra:** o site usa a Manrope, guardada em `site/fonts/manrope-variavel.woff2` (não depende do Google Fonts). Para trocar, coloque o arquivo novo `.woff2` em `site/fonts/`, mude o `src` e o nome no `@font-face` e na linha `--fonte`. (Os testes conferem a Manrope; se trocar, ajuste o teste também.)
- **Tamanhos:** as linhas `--fs-...` são os tamanhos de letra e as `--espaco-...` são os espaços.

O visual oficial (navy, off-white e azul elétrico, Manrope, sem laranja) foi decidido em 2026-12-12. A explicação de cada escolha está em `docs/direcao-de-arte.md`.

## Os sites de exemplo

São três sites inventados, feitos para mostrar o que a Upgrade Lab entrega. Os nomes são inventados e **não são clientes**:

| Pasta | Empresa inventada | Tipo |
|---|---|---|
| `site/exemplos/arquitetura/` | Talude Arquitetura | site institucional (várias seções) |
| `site/exemplos/servicos/` | Prumo (fisioterapia e pilates) | página única de serviços |
| `site/exemplos/catalogo/` | Ondalta (fones e caixas de som) | catálogo com filtro e detalhe do produto, sem carrinho |

Como funcionam:

- Cada exemplo tem o próprio `index.html`, o próprio `estilo.css` e a própria letra (pasta `fonts/` dentro dele).
- No alto de cada exemplo há uma faixa escura: "Site de exemplo criado pela Upgrade Lab", o link "Voltar para a Upgrade Lab" e o botão "Quero um site assim", que abre o **seu** WhatsApp com a mensagem daquele exemplo (`exemploArquitetura`, `exemploServicos`, `exemploCatalogo` no `config.js`). A faixa é igual nos três e fica em `site/exemplos/exemplos.css` e `exemplos.js`.
- Os botões de contato dentro dos exemplos nunca levam a um WhatsApp de outra pessoa: levam ao "Quero um site assim" ou a uma parte da página.
- Os exemplos ficam **fora do Google** (`noindex` no começo de cada página e fora do `sitemap.xml`), para não parecerem empresas de verdade.
- **Catálogo:** os produtos estão no `index.html` da Ondalta. Cada produto tem uma categoria (`data-categoria`), e os botões de filtro usam os mesmos nomes. Sem JavaScript, todos os produtos aparecem e o link de cada um leva à ficha dele, mais abaixo. O filtro e a janela de detalhe ficam em `catalogo.js`.
- **Telas do topo:** as três telas do topo do site principal são versões pequenas desses exemplos, escritas no próprio `index.html` (seção `INICIO`), com o visual em `css/telas.css`. Se você mudar um exemplo, a telinha do topo não muda sozinha. Clicar numa tela abre o exemplo; em navegadores que suportam, a tela "vira" a página do exemplo numa transição.
- **Prumo (versão premium):** títulos em Instrument Serif e texto em Lexend (as duas em `site/exemplos/servicos/fonts/`). O movimento fica em `site/exemplos/servicos/prumo.js`: o peso do prumo balançando, a foto de Tratamentos que troca com a rolagem, o fio da Avaliação que se enche e as entradas. Para desligar o movimento, tire a linha `<script src="prumo.js" defer></script>` do `index.html`; a página continua inteira.
- **Fotos:** vêm do Unsplash, em `site/img/exemplos/`. Para baixar de novo ou em outro tamanho, use `python scripts/preparar_fotos.py`.

## Como publicar no GitHub Pages

**Hoje o site novo está no ramo `site-novo`. O site no ar continua o antigo até você decidir publicar.** Enviar para o ramo `main` publica.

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

As imagens em `site/img/capturas/` (`prumo.webp`, `talude.webp`, `ondalta.webp`) são capturas de tela dos três sites de exemplo, usadas nos cartões de Serviços. Se mudar um exemplo, tire a captura de novo (960 × 577, formato webp).

## Página inicial: as 11 estações (laboratório interativo, dez/2026)

A câmera 3D atravessa o laboratório e **estaciona** em cada estação. Só quando ela para, o painel daquela estação acende. As estações, na ordem (o número é o `data-k` da seção no `index.html`):

| k | Estação | Seção no `index.html` | Zona |
|---|---|---|---|
| 0 | Entrada | `ENTRADA` (`#inicio`) | 01 Sites |
| 1 | Presença | `PRESENÇA` (`#presenca`) | 01 Sites |
| 2 | Formatos (abas Prumo, Talude, Ondalta) | `FORMATOS` (`#formatos`) | 01 Sites |
| 3 | Método (6 etapas) | `MÉTODO` (`#metodo`) | 01 Sites |
| 4 | Atendimento 24h (a conversa no celular) | `ATENDIMENTO 24H` (`#atendimento`) | 02 WhatsApp e automação |
| 5 | Automação (Antes / Depois) | `AUTOMAÇÃO` (`#automacao`) | 02 WhatsApp e automação |
| 6 | Como contratar | `COMO CONTRATAR` (`#contratar`) | 03 Núcleo |
| 7 | Projetos | `PROJETOS` (`#projetos`) | 03 Núcleo |
| 8 | Quem está por trás | `QUEM ESTÁ POR TRÁS` (`#quem`) | 03 Núcleo |
| 9 | Dúvidas | `DÚVIDAS` (`#duvidas`) | 03 Núcleo |
| 10 | Contato (formulário) | `CONTATO` (`#contato`) | 03 Núcleo |

### Como trocar o texto de uma estação

1. Abra `site/index.html` e procure `SEÇÃO: ` com o nome da estação (tabela acima).
2. Troque só o texto entre as marcas. Não mude o `id`, o `data-k`, o `data-passo` nem o `data-passos` (eles ligam a seção à câmera e aos passos que acendem).
3. Os passos que acendem com a rolagem (Presença, Método e as mensagens da conversa) são os itens com `data-passo="0"`, `"1"`... Se tirar ou somar um passo, mude também o número em `data-passos` da seção.
4. Os nomes do trilho da direita ficam no fim do `index.html`, na lista `NAMES`, e o nome das zonas na lista `ZONAS`.
5. Rode os testes e o `conferir.py` (ele confere, em cada tamanho de tela, que cada painel acende e cabe na tela).

No computador, se um painel ficar alto demais para a tela, ele rola por dentro e a parte de baixo esmaece, avisando que tem mais. No celular o painel nunca rola por dentro: ele sobe junto com a página até a borda de baixo aparecer e só então para (o dedo sempre rola a página). A conversa e as etapas só começam a andar quando o painel parou.

### O modo do site: `CONFIG.modo`

Em `site/js/config.js`, a linha `modo: 'prototipo'` diz em que modo o site está:

- `'prototipo'` (hoje): aparece a faixa "Prévia: fotos, textos e depoimentos de exemplo" (embaixo à esquerda no computador, no alto da Entrada no celular, e no rodapé) e a conversa de exemplo toca mensagem por mensagem.
- `'real'`: a faixa some e a conversa vira uma ilustração parada, com todas as mensagens e o selo "Exemplo de conversa".

Troque para `'real'` só quando for publicar de verdade, com domínio próprio e sem nada de exemplo na tela.

### Itens de exemplo para trocar antes do modo real

- **A conversa do Atendimento 24h** (k 4): "Clínica Prumo", com os horários e as respostas. É uma conversa inventada para mostrar como o robô atende. Quando tiver um cliente de verdade (e a autorização dele), troque pelas mensagens reais, ou deixe como está com o selo "Exemplo de conversa".
- **Os 3 casos da Automação** (k 5): "Relatório do mês", "Pedidos no WhatsApp" e "Lembrete de horário". Estão marcados como "Casos de exemplo". Quando fizer uma automação de verdade, troque um deles pelo caso real.
- **Os 3 formatos** (k 2): Prumo, Talude e Ondalta são sites de exemplo feitos pela Upgrade Lab (o painel avisa que não são clientes). Ficam no modo real também; só troque a captura (`site/img/capturas/`) se mudar o exemplo.
- **A faixa de prévia:** some sozinha no modo real. Para ela sumir também em quem está sem JavaScript, ao trocar para `'real'` troque no `site/index.html` a primeira linha `<html lang="pt-BR">` por `<html lang="pt-BR" data-modo="real">`.
- **Projetos** (k 7): só trabalho real (Reforlar e o próprio site). Não entra exemplo aqui.

### Como desligar os efeitos

- **Para o visitante:** o botão "Efeitos" no rodapé troca entre completos, leves e desligados (fica salvo no navegador). Desligados: some o 3D e todos os painéis ficam acesos.
- **Esmaecer do painel que rola por dentro (só no computador):** em `site/css/estacoes.css`, apague a regra `html.js .panel.tem-mais{...}`.
- **Painel que acende e apaga:** é o coração do laboratório; para desligar de vez, mude no `index.html` a linha `const estatico=()=>reduce||mode==='off';` para `const estatico=()=>true;` (todos os painéis ficam sempre acesos).
- Quem pediu "reduzir movimento" no aparelho já vê tudo parado: a câmera corta seco para cada estação e os painéis aparecem na hora.

### Paleta, efeitos e bibliotecas

- Paleta obsidiana e âmbar: fundos #0E1113, #181C20 e #22272D, âmbar #E5A93C como assinatura (botões, indicadores, anéis, logo), azul gelo #38BDF8 só em dados, status e foco, texto #F3F4F6 e #9CA3AF, bordas #2E343B. As cores e as letras da página inicial ficam no começo do `index.html` (bloco `<style>`, linha `:root`), e o visual das estações em `site/css/estacoes.css`.
- Botão "Efeitos": no celular e com "reduzir movimento" o padrão é o modo leve, com o 3D ligado. Sem WebGL, o fundo vira um degradê e o site continua normal.
- Projetos: só os reais (Upgrade Lab e Reforlar), com capturas em `site/img/laboratorio/`. Não inventar projetos nem resultados.
- Usa `gsap.min.js` e `ScrollTrigger.min.js` (carregados com `defer`, sem travar a página), e as fontes locais Space Grotesk e Inter (`site/fonts/*-variavel.woff2`, licença OFL nos arquivos `*-LICENCA-OFL.txt`).

### A cena 3D (`site/js/laboratorio.js`)

- Todo o 3D fica em `site/js/laboratorio.js`. O `index.html` só guarda os textos, o menu e a rolagem, e chama o 3D quando o texto já apareceu.
- **Ordem de carregamento:** primeiro aparece o pôster `site/img/laboratorio/poster.webp` (uma foto parada da cena). Quando o navegador fica livre, o 3D carrega e aparece por cima, devagar. Em "Efeitos desligados" o 3D nem é baixado.
- **Precisa de servidor para ver o 3D:** abrir o `index.html` com dois cliques não carrega o 3D (fica só o pôster). Use o Live Server ou, dentro de `site/`, `python -m http.server 8000` e abra `http://localhost:8000`.
- **Cores da cena** (no topo do arquivo, objeto `C`): `ambar` (assinatura), `cinza`, `branco`, `grafite`, `chumbo`, `fundo` e `dado` (azul gelo, só em dados).
- **Three.js r187** (MIT) em `site/js/vendor/three.module.min.js`. O leitor de modelos (`gltf-loader.min.js`) e o exportador (`gltf-exporter.min.js`) ficam em arquivos separados e só são baixados quando precisa (modelo ligado em `MODELOS` ou `?exportar=glb`). O `three.min.js` antigo (r128) fica só para os protótipos e os testes. Não apague.
- **As paradas da câmera:** uma por estação (k 0 a 10), na lista `KP` de `laboratorio.js` (onde a câmera fica e para onde olha). No celular em pé, a câmera recua e olha para o ponto da lista `FOCO`. Zona 01 é o portal e a tela dos sites (k 0 a 3); Zona 02 é o corredor com as colunas do atendimento e os trilhos da automação (k 4 e 5); Zona 03 é a sala de oito lados com o núcleo, a galeria e o contato (k 6 a 10). A câmera de cada estação mostra a peça do lado oposto ao painel de texto. Se mudar uma peça de lugar, mude também a parada (`KP`) e o `FOCO` daquela estação.
- **Entre duas paradas** a câmera anda em linha e gira o olhar num ritmo constante (a meia-volta entre Automação e Como contratar não dá um "chicote"). No celular, uma trava (`naSala`) impede que a câmera recuada saia pela parede da sala.
- **Notebook de tela baixa:** no `index.html`, duas regras `@media(... max-height:860px)` e `max-height:700px` deixam o texto do topo menor e parado, para caber inteiro na primeira tela (testado em 1366 × 768, 1280 × 720 e 1366 × 600).

### Modelos do Blender

1. **Levar a cena para o Blender:** com o site rodando, abra `http://localhost:8000/?exportar=glb`. O navegador baixa `laboratorio.glb`. No Blender: Arquivo › Importar › glTF 2.0.
2. **Trazer um modelo de volta:** exporte do Blender como `.glb` (glTF binário), salve em `site/modelos/` e ligue no objeto `MODELOS`, perto do topo de `laboratorio.js`. Exemplo: `const MODELOS={portal:'modelos/portal.glb'};`
3. As partes que podem ser trocadas: `portal` (entrada), `corredor`, `web` (estação dos sites), `ia` (estação da IA), `auto` (estação de automação), `sala` (sala de oito lados), `nucleo` (núcleo), `gal` (galeria de projetos) e `fin` (contato). O modelo entra no lugar das formas feitas por código daquela parte. Se o arquivo não abrir, as formas antigas ficam e o site não quebra.
4. Mantenha cada `.glb` pequeno (até uns 2 MB) para o celular.

### Refazer o pôster

Se a cena mudar, tire uma nova captura da entrada, só da área do 3D (1366 × 768, sem textos por cima), e salve como `site/img/laboratorio/poster.webp` (qualidade 55, perto de 10 a 20 KB; o atual tem 9 KB).

### Atualizar o Three.js

Numa pasta fora do site: `npm install three@<versão> esbuild`. Crie `entry.js` com `export * from 'three';` e rode `npx esbuild entry.js --bundle --format=esm --minify --legal-comments=inline --outfile=three.module.min.js`. Para o leitor, `entry-ld.js` com `export { GLTFLoader } from './node_modules/three/examples/jsm/loaders/GLTFLoader.js';` e o mesmo comando com `--external:three --outfile=gltf-loader.min.js`; para o exportador, `entry-exp.js` com `export { GLTFExporter } from './node_modules/three/examples/jsm/exporters/GLTFExporter.js';` e `--outfile=gltf-exporter.min.js`. Nos dois, troque o `from "three"` do resultado por `from "./three.module.min.js"`. Copie os três para `site/js/vendor/`, rode os testes e confira a cena no navegador.

## Protótipos

- `site/prototipos/` guarda toda versão já feita, com `noindex`, e tem uma página índice em `/prototipos/`: `laboratorio-ambar/` (âmbar com a abertura antiga), `laboratorio-azul/` (laboratório na paleta azul, foi a inicial antes do âmbar), `laboratorio-grafite/` (laboratório na paleta grafite e verde-lima), `cidade/` (cidade 3D com carro), `laboratorio-3d/` (jogo 3D do laboratório), `fliperama/`, `rpg/` e `site-anterior/` (site premium só de sites).
- Ramos de reserva: `backup-site-premium-2026-12-18` (antes do laboratório) `backup-laboratorio-3d-2026-12-19` (antes da cidade) `backup-cidade-3d-2026-12-19` (antes do laboratório de tecnologia) `backup-laboratorio-azul-2026-12-19` (antes do âmbar) e `backup-laboratorio-ambar-2026-12-19` (antes do novo topo).
- Os testes do site premium leem a cópia em protótipos (`ANTERIOR` em `testes/test_site.py`); a página inicial fica em `TestLaboratorio`, a cidade em `TestCidade3D` e os protótipos em `TestPrototipos`.
