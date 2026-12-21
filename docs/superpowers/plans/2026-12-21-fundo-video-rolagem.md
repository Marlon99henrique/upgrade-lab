# Fundo em vídeo ligado à rolagem: plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** trocar o laboratório 3D da página inicial por uma página que rola normal, com um fundo em vídeo (sequência de quadros) que anda com a rolagem, em 4 cenas ligadas aos serviços, trocadas por névoa ou clarão.

**Arquitetura:** um script Python gera, a partir de vídeos de banco (Mixkit, licença livre), as sequências de quadros WebP de cada cena (computador e celular), já com a cor tratada e, nas cenas de Sites e WhatsApp, com a tela verde trocada pelos sites reais. No navegador, `js/fundo.js` (contas puras, testadas no Node) diz qual quadro e qual troca mostrar para cada rolagem, e `js/fundo-cena.js` desenha isso num `canvas` preso atrás da página. O texto das 11 estações vira seções comuns, agrupadas em 4 capítulos.

**Tecnologia:** HTML, CSS e JavaScript puro (sem biblioteca no fundo); Python 3.12 com Pillow e numpy; ffmpeg do `imageio_ffmpeg`; testes com `python -m unittest` e `node --test`; Playwright para conferir no navegador.

**Desenho:** `docs/superpowers/specs/2026-12-20-fundo-video-rolagem-design.md` (ler antes de tudo). Prova descartável que funcionou: `site/prototipos/prova-video/index.html`.

**Ponto de partida:** em 2026-12-21, `python -m unittest discover -s testes` passa 160 testes e `node --test testes/` passa 46.

## Restrições globais

- Ordem da equipe (CLAUDE.md da pasta `sites`): diretor-de-arte → redator → construtor → animador → lapidador → revisor → testador. Cada tarefa diz o agente.
- Só vídeos com a "Mixkit Stock Video Free License" (ou uma licença igual, de uso comercial livre). A "Mixkit Restricted License" fica de fora.
- Os vídeos não podem ter rostos em primeiro plano, marcas, logos ou texto legível de outra empresa.
- Peso por cena: até 2,5 MB no computador (`pc`) e até 1 MB no celular (`cel`).
- Cores: fundo `#0E1113`, âmbar `#E5A93C`, texto `#F3F4F6`. Fontes: Space Grotesk (títulos) e Inter (corpo), como hoje.
- Toda mensagem de WhatsApp começa com "Olá! Vi o site da Upgrade Lab".
- Nenhum preço e nada de "Brasília" como limite.
- Funciona sem JavaScript, respeita "reduzir movimento", cabe em notebook de tela baixa (1366×650) e é rápido no celular.
- `modo: "prototipo"` e a faixa "Prévia" continuam. Créditos dos vídeos no rodapé e em `docs/creditos-imagens.md`.
- Publicar (enviar para o GitHub `main`) é sinal vermelho: só com o "sim" do Marlon. Nenhuma tarefa deste plano publica.
- Textos novos para o site saem só do redator. Os ids das seções não mudam: `inicio`, `presenca`, `formatos`, `metodo`, `atendimento`, `automacao`, `contratar`, `projetos`, `quem`, `duvidas`, `contato`.
- Mudança em relação ao desenho: o desenho previa o GSAP/ScrollTrigger. A prova mostrou que um `requestAnimationFrame` simples basta, então o `index.html` deixa de carregar o GSAP (os arquivos continuam em `js/vendor/`, porque os protótipos usam).

## Foco da revisão

1. **Entrar por um link com `#contato` ou `#projetos`:** o fundo já mostra a cena do capítulo 4 (não a cidade do capítulo 1), e os quadros desse capítulo carregam primeiro. → teste em `ordemDeCarga` (Tarefa 4) e conferência no navegador (Tarefa 9).
2. **Internet lenta:** enquanto os quadros não chegam, aparece o pôster do capítulo, nunca uma tela preta. → teste `quadroMaisPerto` com lista vazia (Tarefa 4) e conferência com a rede lenta (Tarefa 9).
3. **Barra de endereço do celular aparecendo ou sumindo:** a cena não pula. Só a mudança de largura mede tudo de novo. → teste em `progressoNoCapitulo` (Tarefa 4).
4. **Quem navega pelo teclado (abas, dúvidas, formulário):** o texto focado está sempre sobre o véu escuro e legível. → conferência de contraste (Tarefa 9).
5. **Efeitos salvos da versão 3D:** quem tinha "desligados" salvo por falta de WebGL não pode ficar preso nesse estado. Usar a chave nova `ul-fundo`. → teste no `TestFundoVideo` (Tarefa 5).

---

### Tarefa 0: cópia de segurança do laboratório 3D (CEO)

**Arquivos:** nenhum.

- [ ] **Passo 1:** criar o ramo de segurança a partir do `main` atual e enviá-lo. Isso não muda o site no ar.

```bash
git branch backup-laboratorio-estacoes-2026-12-20 main
git push origin backup-laboratorio-estacoes-2026-12-20
```
Esperado: `* [new branch] backup-laboratorio-estacoes-2026-12-20`.

- [ ] **Passo 2:** criar o ramo de trabalho: `git checkout -b fundo-video`.

---

### Tarefa 1: escolher as cenas e preparar as capturas (diretor-de-arte)

**Arquivos:**
- Criar: `scripts/cenas.json`
- Modificar: `docs/direcao-de-arte.md` (seção nova "Fundo em vídeo (2026-12-21)")
- Criar: `arquivos/cenas/*.mp4` (os vídeos baixados; a pasta `arquivos/` não vai para a internet)
- Criar: `arquivos/telas/reforlar.png`, `arquivos/telas/conversa.png` (o que entra na tela verde)
- Teste: `testes/test_docs.py` (classe nova `TestCenas`)

**Interfaces:**
- Produz `scripts/cenas.json`, que as Tarefas 3 e 6 leem:

```json
{
  "cenas": [
    {"nome": "entrada", "video": "arquivos/cenas/entrada.mp4", "inicio": 0, "duracao": 8, "fps": 10,
     "cor": "quente", "tela": null, "foco_x": 0.5,
     "fonte": "https://mixkit.co/free-stock-video/...", "licenca": "Mixkit Stock Video Free License",
     "credito": "Vídeo: Mixkit"}
  ],
  "fumaca": {"video": "...", "inicio": 3, "duracao": 8, "fps": 10, "fonte": "...", "licenca": "..."}
}
```
- `nome` é um de `entrada`, `sites`, `whatsapp`, `nucleo`, nessa ordem. `cor` é `"quente"` (dessatura de leve e esquenta) ou `"ambar"` (preto e branco tingido de âmbar). `tela` é o caminho da imagem que entra na tela verde, ou `null`. `foco_x` (0 a 1) é para onde o corte vertical do celular olha.

- [ ] **Passo 1: escrever o teste que falha** (`TestCenas` em `testes/test_docs.py`):
  - `test_quatro_cenas_em_ordem`: os nomes são exatamente `["entrada", "sites", "whatsapp", "nucleo"]`.
  - `test_licenca_livre`: toda cena e a fumaça têm `licenca == "Mixkit Stock Video Free License"` e `fonte` começando com `https://mixkit.co/free-stock-video/`.
  - `test_tela_verde_nas_cenas_certas`: `sites` e `whatsapp` têm `tela` não nula, e o arquivo existe; `entrada` e `nucleo` têm `tela` nula.
  - `test_videos_existem`: todo `video` existe no disco.
  - `test_direcao_cita_o_fundo`: `docs/direcao-de-arte.md` tem o título `Fundo em vídeo (2026-12-21)`.

- [ ] **Passo 2:** rodar `python -m unittest testes.test_docs.TestCenas -v`. Esperado: FALHA (o arquivo `scripts/cenas.json` não existe).

- [ ] **Passo 3: escolher os vídeos.** Procurar na Mixkit e abrir a página de cada candidato: só vale se ela mostrar "Mixkit Stock Video Free License". O arquivo de 720p está na página, num endereço `https://assets.mixkit.co/...-720.mp4`. Pontos de partida já conferidos (licença livre): `hands-typing-on-a-laptop-with-a-green-screen-display-100321` (Sites), `a-hand-reaches-for-a-mobile-phone-featuring-a-green-100070` (WhatsApp) e `a-trail-of-smoke-rapidly-twirls-over-a-dark-background-50951` (fumaça). Para a Entrada e o Núcleo, escolher cenas de ambiente de trabalho com tecnologia e luz quente, sem rosto em primeiro plano. Se nenhuma servir, a cidade à noite da prova (`aerial-shot-of-a-city-at-night-42342`) fica na Entrada. Baixar os vídeos para `arquivos/cenas/`.

- [ ] **Passo 4: preparar as telas.** `arquivos/telas/reforlar.png` é uma captura de 1280×800 da página da Reforlar (https://marlon99henrique.github.io/reforlar/), feita com o Playwright. `arquivos/telas/conversa.png` é uma captura de 720×1280 só do celular da seção Atendimento do site atual (`.celular` em `site/index.html`, com todas as mensagens acesas).

- [ ] **Passo 5:** escrever `scripts/cenas.json` e a seção da direção de arte: o que cada cena mostra e por quê, qual troca entra em cada capítulo (1→2 névoa, 2→3 clarão, 3→4 névoa) e o tratamento de cor de cada uma.

- [ ] **Passo 6:** rodar `python -m unittest testes.test_docs.TestCenas -v`. Esperado: PASSA.

- [ ] **Passo 7: commit.** `git add scripts/cenas.json docs/direcao-de-arte.md testes/test_docs.py` e `git commit -m "docs: cenas do fundo em vídeo (direção de arte)"`. Os vídeos de `arquivos/` não entram no Git.

---

### Tarefa 2: textos da página que rola (redator)

**Arquivos:**
- Modificar: `docs/textos-laboratorio.md` (seção nova "Página que rola (2026-12-21)")
- Teste: `testes/test_docs.py` (classe nova `TestTextosCapitulos`)

**Interfaces:**
- Produz, para cada capítulo, um bloco com as linhas exatas `Capítulo:`, `Selo:` e `Título de abertura:`. A Tarefa 5 copia esses textos palavra por palavra.

- [ ] **Passo 1: escrever o teste que falha** (`TestTextosCapitulos`):
  - `test_quatro_aberturas`: a seção nova tem 4 linhas `Título de abertura:`, cada uma com no máximo 6 palavras.
  - `test_sem_laboratorio_3d`: a seção nova não tem "Role para entrar", "Zona" nem "estação".
  - `test_rotulos_novos`: a seção lista o rótulo (`.step`) novo de cada uma das 11 estações, sem "Zona".

- [ ] **Passo 2:** rodar `python -m unittest testes.test_docs.TestTextosCapitulos -v`. Esperado: FALHA.

- [ ] **Passo 3:** escrever a seção, com as 4 aberturas (Entrada usa o h1 atual, "Upgrade Lab, seu laboratório de tecnologia."), os 11 rótulos novos e o aviso de rolagem novo, em linguagem simples e na voz em primeira pessoa do resto do site.

- [ ] **Passo 4:** rodar o teste. Esperado: PASSA. Depois, rodar `python -m unittest discover -s testes`. Esperado: tudo passa (o teste de termos proibidos continua valendo).

- [ ] **Passo 5: commit.** `git commit -m "docs: textos dos capítulos da página que rola" -- docs/textos-laboratorio.md testes/test_docs.py`

---

### Tarefa 3: gerador de quadros (construtor)

**Arquivos:**
- Criar: `scripts/gerar_cenas.py`
- Criar (gerado): `site/img/cenas/<nome>/pc/001.webp…`, `site/img/cenas/<nome>/cel/001.webp…`, `site/img/cenas/<nome>/poster.webp`, `site/img/cenas/fumaca/pc/…`, `site/js/cenas-dados.js`
- Teste: `testes/test_gerar_cenas.py`

**Interfaces:**
- Consome: `scripts/cenas.json` (Tarefa 1).
- Produz funções puras (sem ffmpeg, testáveis):
  - `mascara_verde(quadro: np.ndarray) -> np.ndarray` (bool, H×W): verde quando `g > 90`, `g > 1.3*r` e `g > 1.3*b`.
  - `caixa(mascara: np.ndarray) -> tuple[int,int,int,int] | None`: `(x0, y0, x1, y1)` dos pixels verdes, ou `None` se tiver menos de 0,5% de verde.
  - `compor(quadro: np.ndarray, tela: PIL.Image.Image) -> np.ndarray`: põe a `tela` redimensionada na `caixa` e usa a máscara (com borda suavizada em 1 px e o verde do contorno tirado) para mostrar a tela só onde era verde.
  - `corte_vertical(largura: int, altura: int, foco_x: float) -> tuple[int,int,int,int]`: o retângulo 9:16 de altura inteira, centrado em `foco_x` e sem sair do quadro.
- Produz `site/js/cenas-dados.js`, que a Tarefa 6 lê:

```js
window.CENAS = {
  ordem: ['entrada', 'sites', 'whatsapp', 'nucleo'],
  trocas: ['nevoa', 'clarao', 'nevoa'],   // entre 1→2, 2→3, 3→4
  quadros: { entrada: { pc: 80, cel: 60 }, sites: {...}, whatsapp: {...}, nucleo: {...}, fumaca: { pc: 80, cel: 80 } }
};
```
- Linha de comando: `python scripts/gerar_cenas.py` gera tudo. `python scripts/gerar_cenas.py sites` gera só uma cena (é assim que o Marlon troca uma cena depois).

- [ ] **Passo 1:** conferir o ambiente: `python -c "import numpy, PIL, imageio_ffmpeg"`. Esperado: nenhuma saída. Se faltar o numpy: `python -m pip install --user numpy`.

- [ ] **Passo 2: escrever os testes que falham** (`testes/test_gerar_cenas.py`, com quadros sintéticos de numpy):
  - `test_mascara_acha_o_verde`: num quadro 100×100 cinza com um retângulo `(0,255,0)` em x 20–59, y 30–69, a máscara tem 1600 pixels e `caixa` devolve `(20, 30, 60, 70)`.
  - `test_sem_verde_devolve_none`: quadro todo cinza → `caixa(...) is None`.
  - `test_compor_so_troca_o_verde`: depois de `compor` com uma tela toda vermelha, o pixel (40, 50) é vermelho e o pixel (5, 5) continua cinza.
  - `test_corte_vertical_nao_sai_do_quadro`: `corte_vertical(1280, 720, 0.0) == (0, 0, 405, 720)`, `corte_vertical(1280, 720, 1.0) == (875, 0, 1280, 720)`, `corte_vertical(1280, 720, 0.5) == (437, 0, 842, 720)`.
  - `test_dados_js_bate_com_os_arquivos` (pula se a pasta `site/img/cenas` ainda não existir): para cada cena e tipo, o número em `cenas-dados.js` é igual ao número de `.webp` na pasta.
  - `test_peso_das_cenas` (mesma regra de pular): cada `pc/` tem até 2,5 MB e cada `cel/` até 1 MB.

- [ ] **Passo 3:** rodar `python -m unittest testes.test_gerar_cenas -v`. Esperado: FALHA (módulo não existe).

- [ ] **Passo 4: escrever `scripts/gerar_cenas.py`.** O caminho: o ffmpeg tira os quadros em PNG numa pasta temporária (`-ss inicio -t duracao -vf fps=N`). Para cada quadro, o Python faz `compor` (se `tela` não for nula), aplica a cor e salva `pc` (largura 1280) e `cel` (o `corte_vertical` em 540×960). O pôster é o quadro do meio da versão `pc`. Os filtros de cor são os que a prova aprovou:
  - `quente`: `eq=saturation=0.75:contrast=1.08:brightness=-0.03,colorbalance=rs=0.06:gs=0.01:bs=-0.08:rm=0.05:bm=-0.06`
  - `ambar`: `hue=s=0,eq=contrast=1.25:brightness=-0.06,colorchannelmixer=rr=1:gg=0.68:bb=0.32`
  - fumaça: `hue=s=0,eq=contrast=1.15,colorchannelmixer=rr=1:gg=0.9:bb=0.75`, só `pc` (largura 960) e `cel` (largura 540)

  A cor pode ser aplicada no próprio ffmpeg, antes da composição. Nesse caso, a tela composta recebe um leve escurecimento (multiplicar por 0,85) para combinar com a cena. A qualidade do WebP começa em 40. Se uma cena passar do limite de peso, o script baixa a qualidade de 5 em 5 (mínimo 25) e, depois, o fps, e avisa no terminal o que fez. O ffmpeg vem de `imageio_ffmpeg.get_ffmpeg_exe()`. O script apaga a pasta da cena antes de gerar, para não sobrar quadro velho.

- [ ] **Passo 5:** rodar `python scripts/gerar_cenas.py`, depois `python -m unittest testes.test_gerar_cenas -v`. Esperado: PASSA, incluindo os dois testes que olham os arquivos gerados.

- [ ] **Passo 6: olhar.** Montar uma folha com 6 quadros de cada cena (`pc` e `cel`) e conferir: a tela verde sumiu por inteiro, o site aparece reto dentro da tela e não há borda verde. Se o vídeo balança e o site "escorrega", anotar na direção de arte e trocar o vídeo (volta para a Tarefa 1).

- [ ] **Passo 7: commit.** `git add scripts/gerar_cenas.py testes/test_gerar_cenas.py site/img/cenas site/js/cenas-dados.js` e `git commit -m "feat: gerador dos quadros das cenas, com tela verde e cor"`.

---

### Tarefa 4: contas do fundo (construtor)

**Arquivos:**
- Criar: `site/js/fundo.js` (mesmo formato do `estacoes.js`: no navegador vira `window.Fundo`, no Node `module.exports`)
- Teste: `testes/fundo.test.js`

**Interfaces** (todas puras, sem DOM; `caps` é `[{topo, altura}]` dos 4 capítulos, `H` é a altura da janela):
- `faixaDoCapitulo(cap, H, primeiro: boolean) -> {ini, fim}`: `ini = primeiro ? 0 : cap.topo - H/2`; `fim = cap.topo + cap.altura - H/2`.
- `progressoNoCapitulo(y, faixa) -> number`: de 0 a 1, preso nas pontas.
- `capituloEm(y, caps, H) -> number`: o índice do capítulo que está no meio da tela (`y + H/2`).
- `trocaEm(y, caps, H, largura = 0.9) -> {k, t} | null`: se `y` está numa faixa de troca, devolve o índice `k` da troca (0 = do 1 para o 2) e `t` de 0 a 1. A faixa de troca `k` tem largura `largura*H` e é centrada em `caps[k+1].topo - H/2`. Fora de toda troca, `null`.
- `pico(t) -> number`: `sin(π·t)`.
- `zoomDaTroca(t) -> number`: `1.06 + suave(2t)·0.18` para `t < 0.5`, e `1.06 + suave(2(1−t))·0.18` depois, com `suave(x) = x²(3−2x)`.
- `quadroMaisPerto(carregados: boolean[], p) -> number`: o índice carregado mais perto de `round(p·(n−1))`; se nenhum estiver carregado, `-1`.
- `ordemDeCarga(atual, total) -> number[]`: os capítulos na ordem de carga: o atual, o próximo, o anterior e depois os demais, em ordem. A fumaça não entra (ela carrega logo depois do primeiro capítulo, no `fundo-cena.js`).

- [ ] **Passo 1: escrever os testes que falham** (`testes/fundo.test.js`, no estilo do `estacoes.test.js`), com `CAPS = [{topo:0,altura:2000},{topo:2000,altura:3000},{topo:5000,altura:2500},{topo:7500,altura:4000}]` e `H = 800`:
  - `faixaDoCapitulo(CAPS[0], 800, true)` → `{ini:0, fim:1600}`; `faixaDoCapitulo(CAPS[1], 800, false)` → `{ini:1600, fim:4600}`.
  - `progressoNoCapitulo(800, {ini:0,fim:1600}) === 0.5`, com `-10 → 0` e `9999 → 1`.
  - `capituloEm(0, CAPS, 800) === 0`, `capituloEm(1700, CAPS, 800) === 1`, `capituloEm(7200, CAPS, 800) === 3`.
  - `trocaEm(1600, CAPS, 800)` → `{k:0, t:0.5}`; `trocaEm(1000, CAPS, 800) === null`; `trocaEm(4600, CAPS, 800).k === 1`.
  - `pico(0) === 0`, `pico(0.5) === 1`; `zoomDaTroca(0) === 1.06`, `zoomDaTroca(0.5) ≈ 1.24`, `zoomDaTroca(1) === 1.06`.
  - `quadroMaisPerto([false,false,true,false], 0) === 2`, `quadroMaisPerto([false,false], 0.5) === -1` (Foco da revisão 2).
  - `ordemDeCarga(0, 4)` → `[0,1,2,3]`; `ordemDeCarga(3, 4)` → `[3,2,0,1]`; `ordemDeCarga(1, 4)` → `[1,2,0,3]` (Foco da revisão 1).
  - Só a altura mudou (de 800 para 740): `capituloEm(1700, CAPS, 740) === 1`. A cena não troca de capítulo (Foco da revisão 3).

- [ ] **Passo 2:** rodar `node --test testes/fundo.test.js`. Esperado: FALHA (`Cannot find module`).

- [ ] **Passo 3:** escrever `site/js/fundo.js` com as funções acima.

- [ ] **Passo 4:** rodar `node --test testes/`. Esperado: PASSA (os 46 testes de antes e os novos).

- [ ] **Passo 5: commit.** `git commit -m "feat: contas do fundo em vídeo (fundo.js) com testes" -- site/js/fundo.js testes/fundo.test.js`

---

### Tarefa 5: a página que rola (construtor)

**Arquivos:**
- Modificar: `site/index.html`
- Criar: `site/css/fundo.css`
- Mover: `site/img/laboratorio/reforlar.webp` e `upgrade-lab.webp` → `site/img/projetos/` (os cartões de Projetos usam essas imagens)
- Apagar: `site/js/laboratorio.js`, `site/js/estacoes.js`, `site/css/estacoes.css`, `site/js/vendor/three.min.js`, `three.module.min.js`, `gltf-loader.min.js`, `gltf-exporter.min.js`, o resto de `site/img/laboratorio/`, `testes/estacoes.test.js`
- Modificar: `testes/test_site.py` (trocar `TestLaboratorio` e `TestCidade3D` por `TestFundoVideo` e ajustar os testes que citam `estacoes`)

**Interfaces:**
- Consome: os textos da Tarefa 2, `site/js/fundo.js` (Tarefa 4) e `site/js/cenas-dados.js` (Tarefa 3).
- Produz a estrutura que a Tarefa 6 usa:

```html
<div class="fundo" id="fundo" aria-hidden="true">
  <canvas id="cena"></canvas><div class="nevoa"></div><div class="clarao"></div>
  <canvas id="fumaca"></canvas><div class="veu"></div>
</div>
<main>
  <div class="capitulo" data-cena="entrada" style="--poster:url(img/cenas/entrada/poster.webp)">
    <section id="inicio" data-veu="claro">…</section>
  </div>
  <div class="capitulo" data-cena="sites" …>
    <section class="abertura" data-veu="claro">selo + título de abertura</section>
    <section id="presenca" data-veu="escuro">…</section> (formatos, metodo)
  </div>
  <div class="capitulo" data-cena="whatsapp" …> abertura, atendimento, automacao </div>
  <div class="capitulo" data-cena="nucleo" …> abertura, contratar, projetos, quem, duvidas, contato </div>
</main>
```
- Scripts no fim do `body`, com `defer` e nesta ordem: `js/config.js`, `js/whatsapp.js`, `js/fundo.js`, `js/cenas-dados.js`, `js/fundo-cena.js` e o script em linha.
- O script em linha marca `window.__paginaOk = true` no fim. O vigia do `<head>` passa a olhar `__paginaOk`, no lugar de `__estacoesOk`.
- A chave dos efeitos no `localStorage` passa a ser `ul-fundo` (valores `full`, `lite`, `off`).

- [ ] **Passo 1: escrever os testes que falham** (`TestFundoVideo` em `testes/test_site.py`):
  - `test_quatro_capitulos_em_ordem`: há 4 `.capitulo`, com `data-cena` igual a `entrada, sites, whatsapp, nucleo`.
  - `test_ids_das_secoes_mantidos`: os 11 ids continuam, na ordem de antes.
  - `test_sem_laboratorio_3d`: o `index.html` não cita `laboratorio.js`, `estacoes`, `three`, `#gl` nem `rail`, e os arquivos apagados não existem mais.
  - `test_scripts_do_fundo_em_ordem`: a ordem dos scripts é a da Interface.
  - `test_poster_de_cada_capitulo_existe`: o arquivo de cada `--poster` existe.
  - `test_sem_js_mostra_o_poster`: `css/fundo.css` tem a regra `html:not(.js) .capitulo` com `var(--poster)` e esconde `.fundo` sem JS.
  - `test_chave_nova_dos_efeitos`: o script em linha usa `ul-fundo` e não usa `ul-fx2` (Foco da revisão 5).
  - `test_textos_dos_capitulos`: as 4 aberturas estão no HTML exatamente como em `docs/textos-laboratorio.md`.
  - `test_creditos_no_rodape`: o rodapé cita "Mixkit".

- [ ] **Passo 2:** rodar `python -m unittest testes.test_site.TestFundoVideo -v`. Esperado: FALHA.

- [ ] **Passo 3: montar o HTML.** Tirar `#gl`, `.backdrop`, `.vignette`, `.bar` e o trilho `#rail`. As 11 seções perdem `stage fixa`, `data-k` e `data-zona`, ganham `data-veu`, e o `.panel` fica como bloco de conteúdo comum, sem posição presa. Os rótulos `.step` e as aberturas vêm da Tarefa 2. A Entrada continua com o h1. As capturas dos Projetos passam a apontar para `img/projetos/`.

- [ ] **Passo 4: limpar o script em linha.** Ficam o menu do celular, os links do WhatsApp, as abas de Formatos (sem o `window.__lab.mostrarCaptura`), o Antes/Depois da Automação, os pontinhos do chat, o formulário e o botão de efeitos (agora chama `Fundo.cena.setModo(modo)`). Saem a conta de faixas, `P`, o trilho, a âncora de rotação e o `carregar3d`. Os passos (`[data-passo]` de Presença, Método e da conversa) acendem quando entram na tela, por um `IntersectionObserver`. A conversa acende uma mensagem a cada 0,9 s depois que o celular aparece. No `modo: "real"`, com "reduzir movimento" ou com efeitos desligados, tudo já começa aceso.

- [ ] **Passo 5: escrever `site/css/fundo.css`** a partir da prova (`site/prototipos/prova-video/index.html`): as camadas do `.fundo`, o véu (`data-veu="claro"` = 0,35; `"escuro"` = 0,8), o pôster para sem JS, para `.fundo-parado` e para `.fx-off`, o cabeçalho com o degradê atrás e o `.abertura` em tela cheia (`min-height:100svh`). Tirar do `<style>` em linha do `index.html` tudo que era do painel preso e do `#gl`.

- [ ] **Passo 6: mover, apagar e corrigir os testes antigos.** Fazer as mudanças de arquivo listadas acima. Em `test_site.py`, apagar `TestLaboratorio` e `TestCidade3D`, e ajustar `test_scripts_em_ordem_com_defer` e o teste da linha 903 (`checar_estacoes`) ao que existe agora.

- [ ] **Passo 7:** rodar `python -m unittest discover -s testes` e `node --test testes/`. Esperado: tudo passa.

- [ ] **Passo 8: commit.** `git add -A site testes` e `git commit -m "feat: página que rola em 4 capítulos; sai o laboratório 3D"`.

---

### Tarefa 6: o fundo que anda (animador)

**Arquivos:**
- Criar: `site/js/fundo-cena.js`
- Modificar: `site/css/fundo.css` (se precisar)
- Teste: `testes/test_site.py` (classe `TestFundoVideo`, testes novos)

**Interfaces:**
- Consome: `window.Fundo` (Tarefa 4), `window.CENAS` (Tarefa 3) e o HTML da Tarefa 5.
- Produz `window.Fundo.cena = { iniciar(opcoes), setModo(modo) }`, com `opcoes = { modo: 'full'|'lite'|'off', celular: boolean, parado: boolean }`.

- [ ] **Passo 1: escrever os testes que falham** (estáticos, no `TestFundoVideo`):
  - `test_fundo_cena_respeita_reduzir_movimento`: `fundo-cena.js` cita `prefers-reduced-motion` e, nesse caso, só põe a classe `fundo-parado` (sem `requestAnimationFrame` em laço).
  - `test_fundo_cena_sem_innerHTML`: o arquivo não usa `innerHTML`.
  - `test_mouse_so_no_ponteiro_fino`: o arquivo cita `(pointer: fine)`.

- [ ] **Passo 2:** rodar os testes. Esperado: FALHA.

- [ ] **Passo 3: escrever `site/js/fundo-cena.js`** a partir do script da prova, trocando as contas soltas pelas de `Fundo`:
  - O conjunto de quadros é `cel` quando `celular` é verdadeiro (largura < 820 ou `pointer: coarse`) ou o modo é `lite`, e `pc` nos outros casos.
  - A carga segue `Fundo.ordemDeCarga(capituloEm(scrollY), 4)`, com a fumaça logo depois do primeiro capítulo. Enquanto `quadroMaisPerto` devolver `-1`, a tela fica vazia e o pôster do capítulo (CSS) aparece por baixo.
  - Na **névoa**, desenhar a fumaça no `#fumaca` com opacidade `pico(t)·1,1`, `.nevoa` com opacidade `max(0, (pico−0,45)/0,55·0,95)` e a cena com `zoomDaTroca(t)`. Esses são os valores da prova.
  - No **clarão**, `.clarao` é um degradê radial âmbar (`#E5A93C` no meio, transparente na borda) com `mix-blend-mode: screen`, opacidade `pico(t)`, e a cena fica com `filter: brightness(1 + pico·0,8)`. A cena troca quando `t` passa de 0,5.
  - No **modo `lite`**, a troca vira um esmaecer simples de 0,4 s e o mouse não age.
  - No **modo `off`** ou com "reduzir movimento", aplicar a classe `fundo-parado` e parar o desenho: aparecem os pôsteres, como sem JS.
  - O **mouse** (só com `pointer: fine`) desloca até 22 px na horizontal e 14 px na vertical, com atraso de 0,08 por quadro.
  - O **véu** segue o `data-veu` da seção que está no meio da tela.
  - Medir de novo só quando a **largura** mudar. Se só a altura mudar, guardar o `H` novo sem trocar de capítulo.
  - O `dpr` vai no máximo até 1,5.

- [ ] **Passo 4:** rodar `python -m unittest discover -s testes` e `node --test testes/`. Esperado: tudo passa.

- [ ] **Passo 5: conferir no navegador.** Usar o `scripts/conferir.py` (ou um script parecido com o da prova) para tirar fotos em 8 pontos de rolagem: antes, durante e depois de cada uma das 3 trocas e em uma seção de texto. Esperado: as trocas cobrem a tela no meio, o texto fica legível e não há erros no console.

- [ ] **Passo 6: commit.** `git commit -m "feat: fundo em vídeo anda com a rolagem, com névoa, clarão e mouse" -- site/js/fundo-cena.js site/css/fundo.css testes/test_site.py`

---

### Tarefa 7: lapidação (lapidador)

**Arquivos:** `docs/lapidacao.md` (seção nova) e os arquivos que ele mexer.

- [ ] **Passo 1:** medir o Lighthouse (celular e computador) antes, como diz o agente `lapidador`, e anotar.
- [ ] **Passo 2:** fazer a limpeza e os 5 efeitos de "site caro" do agente, sem mudar a direção de arte. A prioridade é que o primeiro quadro apareça rápido: pré-carregar o pôster da Entrada e pedir os quadros só depois do `load`.
- [ ] **Passo 3:** medir de novo. Esperado: performance no celular igual ou maior que a de antes, e o primeiro conteúdo (LCP) abaixo de 2,5 s.
- [ ] **Passo 4:** rodar os dois conjuntos de testes. Esperado: tudo passa.
- [ ] **Passo 5: commit.** `git commit -m "fix: lapidação do fundo em vídeo"`.

---

### Tarefa 8: revisão (revisor)

- [ ] **Passo 1:** revisar o ramo inteiro contra o desenho e contra as Restrições globais, incluindo a auditoria `hallmark` (cara de IA). Escrever em `docs/revisao.md` (seção nova, com data).
- [ ] **Passo 2:** corrigir o que for do construtor ou do animador (no máximo 2 voltas). O que mudar a direção de arte volta para o diretor-de-arte.
- [ ] **Passo 3:** rodar os dois conjuntos de testes. Esperado: tudo passa.
- [ ] **Passo 4: commit.** `git commit -m "fix: revisão do fundo em vídeo"`.

---

### Tarefa 9: teste no navegador, LEIAME e créditos (testador)

**Arquivos:**
- Modificar: `scripts/conferir.py`, `LEIAME.md`, `docs/creditos-imagens.md`
- Criar: `docs/capturas-fundo/*.png`

- [ ] **Passo 1:** no `scripts/conferir.py`, conferir com o Playwright, em 1366×650, 1440×900, 390×844 e 768×1024:
  - Abrir `index.html#contato`: a cena é a do capítulo `nucleo` (Foco 1).
  - Com a rede lenta (`route` atrasando `img/cenas/**` em 3 s): aparece o pôster, nunca preto (Foco 2).
  - No 390×844, mudar a altura para 760: o `data-cena` ativo não muda (Foco 3).
  - Contraste do texto sobre o véu ≥ 4,5:1 nos pontos de texto, inclusive na seção focada pelo teclado (Foco 4).
  - Com `localStorage['ul-fx2'] = 'off'` salvo de antes, os efeitos começam completos (Foco 5).
  - Sem JavaScript, com "reduzir movimento" e com efeitos desligados: todo o texto aparece e cada capítulo mostra o seu pôster.
  - Nada sai da tela na horizontal, e não há erro no console.
- [ ] **Passo 2:** salvar as capturas em `docs/capturas-fundo/`.
- [ ] **Passo 3:** no LEIAME, trocar a parte do laboratório por "Página inicial: os 4 capítulos e o fundo em vídeo", com o passo a passo para trocar uma cena: pôr o vídeo em `arquivos/cenas/`, ajustar `scripts/cenas.json` e rodar `python scripts/gerar_cenas.py <nome>`. Listar os vídeos de exemplo que o Marlon pode trocar depois. Nos créditos, cada vídeo com a página da Mixkit e a licença.
- [ ] **Passo 4:** rodar os dois conjuntos de testes e o `scripts/conferir.py`. Esperado: tudo passa.
- [ ] **Passo 5: commit.** `git commit -m "docs: LEIAME do fundo em vídeo, créditos e conferência no navegador"`.

---

### Tarefa 10: entrega (CEO)

- [ ] **Passo 1:** apagar a prova descartável `site/prototipos/prova-video/` (ela nunca entrou no Git).
- [ ] **Passo 2:** anotar no segundo cérebro (`upgrade-lab/site.md`, `registro.md`, `painel.md`) e numa linha do design em `docs/`.
- [ ] **Passo 3:** entregar ao Marlon: o que mudou, como abrir a prévia (`python -m http.server 8000` dentro de `site/`), os vídeos que ele pode querer trocar e a pergunta "posso publicar?". Juntar o ramo `fundo-video` ao `main` e enviar só depois do "sim" dele.
