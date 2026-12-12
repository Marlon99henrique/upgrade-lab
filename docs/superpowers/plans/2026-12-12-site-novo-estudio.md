# Site novo da Upgrade Lab: plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refazer do zero o site da Upgrade Lab como "estúdio de tecnologia que vende sites": identidade nova, topo com 3 telas vivas, 3 sites de exemplo completos, simulador, movimento de alto acabamento.

**Architecture:** O site continua estático (HTML, CSS e JavaScript puros, sem etapa de build), publicado pela pasta `site/` no GitHub Pages. O HTML traz todo o conteúdo no estado final. O JavaScript só acrescenta: comportamento (`main.js`), simulador (`simulador.js`) e movimento (`movimento.js` com GSAP, ScrollTrigger e Lenis guardados em `js/vendor/`). Os exemplos ficam em `site/exemplos/<nome>/`, cada um com a própria identidade, e todos compartilham uma faixa "site de exemplo".

**Tech Stack:** HTML5, CSS com variáveis, JavaScript clássico (sem `type="module"`), GSAP 3 + ScrollTrigger, Lenis, Manrope (woff2 variável local), Python 3.12 `unittest` e Pillow, `node --test`, Playwright para Python usando o Chrome já instalado (só para conferência visual, fora da CI).

**Spec:** [docs/superpowers/specs/2026-12-12-site-novo-estudio-design.md](../specs/2026-12-12-site-novo-estudio-design.md). Imagem de referência: [docs/referencia/2026-12-12-topo-referencia.png](../../referencia/2026-12-12-topo-referencia.png).

## Global Constraints

- Ramo `site-novo`. Nunca enviar (`git push`) para o `main` nem publicar sem o "sim" do Marlon.
- Paleta (tokens em `site/css/cores-e-fontes.css`): `--cor-navy: #101828`, `--cor-off-white: #F7F8FA`, `--cor-azul: #315EF7`, `--cor-azul-royal: #2447C7`, `--cor-azul-gelo: #E9EFFF`, `--cor-grafite: #172033`, `--cor-cinza: #667085`, `--cor-borda: #E4E7EC`, `--cor-branco: #FFFFFF`, `--cor-whatsapp: #25D366`. Nenhum laranja, nenhum roxo no site principal.
- Letra: Manrope, arquivo local `site/fonts/manrope-variavel.woff2`, `font-display: swap`. Nada de Google Fonts.
- Endereço base: `https://marlon99henrique.github.io/upgrade-lab/` (canonical, og, JSON-LD, sitemap).
- WhatsApp: número só em `CONFIG.geral.whatsapp` (`61981788041`). Toda mensagem começa com `Olá! Vi o site da Upgrade Lab`.
- Todo link `a[data-wa]` tem `href` de reserva `https://wa.me/55…` completo, `target="_blank"` e `rel="noopener"`.
- Sem JavaScript, todo o texto e os links funcionam. **O CSS nunca esconde conteúdo por padrão.** Estados iniciais de animação só valem debaixo de `html.movimento-ligado`, classe que o `movimento.js` coloca depois de carregar o GSAP com sucesso e só se `prefers-reduced-motion` não for `reduce`.
- A classe `sem-js` fica no `<html>` e sai só no fim do `iniciar()` do `main.js` (padrão de hoje).
- Nenhum preço, número de resultado, depoimento ou cliente inventado. Exemplos nunca aparecem como clientes. Sem "Brasília" como limite.
- Não anunciar WhatsApp com IA, automações, loja virtual, sistemas, apps ou dados como serviços.
- Textos em português do Brasil simples. Nunca "formado" ou semestre.
- Scripts sem `type="module"`, todos com `defer`.
- Metas Lighthouse (mobile), no índice e nos 3 exemplos: Desempenho ≥ 90, Acessibilidade ≥ 95, Boas práticas ≥ 95, SEO ≥ 95 (SEO dos exemplos fica fora por causa do `noindex`).
- Sem rolagem horizontal de 320 px até 1920 px. O topo cabe em 1366×768: título, texto e os dois botões aparecem sem rolar.
- Equipe de agentes (pasta `sites/.claude/agents/`): diretor-de-arte (Task 1), construtor (Tasks 2–10), animador (Tasks 11–12), revisor e testador (Task 13). Autoridade: o que o Marlon disse > spec > `docs/direcao-de-arte.md` > skills.

## Review Focus

1. **Notebook de tela baixa (1366×768):** o título, o texto e os dois botões do topo ficam visíveis sem rolar, e as telas não cobrem o texto. O teste fica em `scripts/conferir.py` (Task 2), e a Task 5 adiciona a checagem `topo_cabe`.
2. **Celular estreito (320–390 px):** as telas inclinadas e a vitrine 3D não criam rolagem horizontal. O `conferir.py` mede `scrollWidth <= innerWidth` em todas as páginas (Task 2), e cada Task de página roda a conferência.
3. **Texto estranho no simulador e no formulário:** nome muito longo, emoji ou `<b>` digitado não quebram o layout nem viram HTML. Testes node em `simulador.test.js` (Task 10) e o teste de `textContent` em `test_site.py` (Task 6).
4. **GSAP falha ou "reduzir movimento" está ligado:** nada fica invisível. Teste estático de CSS (Task 2) e `conferir.py` em modo `reduced_motion` e sem JS (Task 11).
5. **Links do menu com rolagem suave e cabeçalho fixo:** clicar em "Projetos" para com o título da seção visível, sem ficar escondido sob o cabeçalho. O botão "voltar" de um exemplo volta para o índice. Teste de `scroll-margin-top` (Task 3) e checagem `ancora_visivel` no `conferir.py` (Task 11).

---

### Task 1: Direção de arte e usabilidade

Agentes: `diretor-de-arte`, depois `consultor-usabilidade`. Antes, instalar a equipe: copiar `../_equipe-claude-code/agents/*.md` para `../.claude/agents/` (e `settings.json`, se lá não existir), como faz o `instalar-equipe.bat`.

**Files:**
- Create: `docs/direcao-de-arte.md`, `docs/usabilidade.md`
- Create: `testes/test_docs.py`

**Interfaces:**
- Produces: `docs/direcao-de-arte.md` com as seções `## Logo`, `## Topo`, `## Exemplo: arquitetura`, `## Exemplo: serviços`, `## Exemplo: catálogo`, `## Simulador`, `## Movimento`. Cada exemplo define nome inventado, paleta (hex), letra (Google Fonts open source, baixada para woff2 local) e 2–4 fotos (palavras de busca). `## Movimento` lista as animações com duração e curva. As Tasks 4, 5, 7–12 leem este arquivo.

- [ ] **Step 1: Escrever o teste** `TestDocs.test_direcao_de_arte_tem_secoes` (cada título acima existe; cada seção de exemplo contém `#` seguido de 6 dígitos hex e a palavra "Nome:") e `test_usabilidade_existe` (arquivo tem `## Topo no celular` e `## Simulador`).
- [ ] **Step 2: Rodar e ver falhar.** `python -m unittest discover -s testes -p "test_docs.py" -v`. Esperado: FAIL (arquivo não existe).
- [ ] **Step 3: diretor-de-arte escreve `docs/direcao-de-arte.md`.** Segue a spec §5 e §7 e a imagem de referência. O logo é um símbolo de blocos formando um U que sobe em degrau. Os nomes dos exemplos não podem coincidir com marca conhecida (buscar o nome antes). O catálogo não usa a palavra "loja" no nome.
- [ ] **Step 4: consultor-usabilidade escreve `docs/usabilidade.md`.** Ordem e tamanho no celular do topo, alvos de toque, foco do teclado no simulador e no filtro do catálogo, leitura do texto da assinatura.
- [ ] **Step 5: Rodar e ver passar.** Mesmo comando. Esperado: OK.
- [ ] **Step 6: Commit** `docs: direção de arte e usabilidade do site novo`.

---

### Task 2: Fundação (identidade, ferramentas e testes novos)

**Files:**
- Rewrite: `site/css/cores-e-fontes.css`
- Create: `site/fonts/manrope-variavel.woff2`. Delete: `site/fonts/sora-*.woff2`, `site/fonts/inter-*.woff2`
- Create: `site/img/logo.svg`, `site/img/favicon.svg` (novos). Modify: `scripts/gerar_imagens.py` → `site/img/og-image.png` (1200×630) e `site/img/apple-touch-icon.png` (180×180)
- Rewrite: `testes/test_site.py` (apaga todas as classes do site antigo)
- Create: `testes/comum.py` (ajudantes compartilhados), `scripts/conferir.py`, `testes/capturas/` no `.gitignore`

**Interfaces:**
- Produces (`testes/comum.py`): `RAIZ`, `SITE`, `ler(rel)`, `Pagina`, `analisar(rel)`, `paginas_html() -> list[Path]` (todas as `.html` de `site/`, recursivo), `tamanho_png(caminho)`. Os outros arquivos de teste importam daqui (`from comum import ...`; o `discover -s testes` coloca a pasta no caminho).
- Produces (`scripts/conferir.py`): `python scripts/conferir.py [--js on|off] [--movimento on|off]`. Sobe `http.server` na pasta `site/`, abre com Playwright (`channel="chrome"`) cada página de `paginas_html()` nas larguras 360, 390, 768, 1366×768, 1440 e 1920. Salva capturas em `testes/capturas/<pagina>-<largura>.png`, imprime `FALHA:` para rolagem horizontal ou erro no console, e sai com código 1 se houver falha. Checagens extras são funções `checar_<nome>(page, url) -> list[str]` registradas na lista `CHECAGENS` (as Tasks 5 e 11 acrescentam).

- [ ] **Step 1: Escrever os testes** em `test_site.py`:
  - `TestIdentidade.test_cores_exatas`: as 10 variáveis da paleta, com os valores das Global Constraints.
  - `test_fonte_manrope_local`: um `@font-face` com `font-family: "Manrope"`, `url(../fonts/manrope-variavel.woff2)`, `font-display: swap` e `font-weight: 200 800`.
  - `test_tokens_sem_cores_antigas`: `cores-e-fontes.css` não contém `#ff8a2b`, `#2ed3a0`, `Sora` nem `Inter`. (A mesma checagem em todo `site/css` entra na Task 3, quando o `estilo.css` antigo sai.)
  - `test_logo_e_favicon_svg`: os dois são SVG válidos e o `logo.svg` contém `#315EF7`.
  - `test_png_tamanhos`.
- [ ] **Step 2: Rodar e ver falhar.** `python -m unittest discover -s testes -v`. Esperado: FAIL nas cores e na fonte.
- [ ] **Step 3: Baixar a Manrope variável** (subconjunto latino, de `https://cdn.jsdelivr.net/fontsource/fonts/manrope:vf@latest/latin-wght-normal.woff2`) e escrever os tokens: paleta, escala de tipografia fluida com `clamp()`, espaçamentos, raios (`--raio: 6px`, `--raio-grande: 10px`), sombras discretas e `--altura-cabecalho`.
- [ ] **Step 4: Desenhar `logo.svg` e `favicon.svg`** conforme `docs/direcao-de-arte.md` → `## Logo`. Atualizar `gerar_imagens.py`: Manrope no lugar de Sora, `NOME`, `SLOGAN = "Tecnologia que impulsiona negócios."`, `LINHA = "Estúdio de tecnologia"` e a paleta nova. Rodar o script.
- [ ] **Step 5: Escrever `scripts/conferir.py`** e instalar a dependência (`python -m pip install --user playwright`; sem `playwright install`, porque usa o Chrome do computador).
- [ ] **Step 6: Rodar e ver passar** `python -m unittest discover -s testes -v`. Esperado: OK (o `index.html` antigo ainda existe; só os testes novos rodam).
- [ ] **Step 7: Commit** `feat: identidade nova (paleta, Manrope, logo) e ferramentas de teste`.

---

### Task 3: Esqueleto do índice, páginas legais e endereço

**Files:**
- Rewrite: `site/index.html` (cabeçalho, `<main>` com as seções vazias marcadas, rodapé, botão flutuante), `site/css/estilo.css` (base, layout, cabeçalho, rodapé, botões, cartões)
- Rewrite: `site/privacidade.html`, `site/termos.html` (roupa nova; o texto dos termos passa a falar só de sites e da assinatura, sem valores)
- Rewrite: `site/robots.txt`, `site/sitemap.xml`
- Rewrite: `site/js/config.js`
- Delete: `site/img/` das demos antigas que não forem usadas (manter `foto.webp`, `projeto-*.webp`)

**Interfaces:**
- Produces (HTML): `<html lang="pt-BR" class="sem-js">`. As seções, nesta ordem, cada uma com o marcador `<!-- ===== SEÇÃO: X ===== -->`…`<!-- ===== FIM: X ===== -->`: `inicio`, `por-que`, `servicos`, `simulador`, `como-funciona`, `assinatura`, `projetos` (com `hidden`), `sobre`, `perguntas`, `contato`. O menu (`nav#menu-principal`) aponta para `#inicio`, `#servicos`, `#como-funciona`, `#projetos`, `#contato`, com os textos "Início", "Serviços", "Como funciona", "Projetos", "Contato". O botão do cabeçalho é `a.botao[href="#contato"]` "Solicitar orçamento". O botão flutuante é `a.flutuante[data-wa="flutuante"]`.
- Produces (`config.js`): `CONFIG.geral = { nomeEmpresa: 'Upgrade Lab', whatsapp: '61981788041', email: '', instagram: '', endereco: 'https://marlon99henrique.github.io/upgrade-lab/' }`; `CONFIG.mensagens` com as chaves `padrao`, `flutuante`, `servicos`, `assinatura`, `simulador`, `final`, `exemploArquitetura`, `exemploServicos`, `exemploCatalogo`, todas começando com `Olá! Vi o site da Upgrade Lab`; `CONFIG.upgradeLab = { mostrarPortfolio: true }`.
- Scripts no fim do índice, nesta ordem e todos com `defer`: `js/config.js`, `js/whatsapp.js`, `js/main.js`, `js/simulador.js`, `js/vendor/gsap.min.js`, `js/vendor/ScrollTrigger.min.js`, `js/vendor/lenis.min.js`, `js/movimento.js`. (Os arquivos de JS ainda não criados entram nas Tasks 10 e 11; até lá a lista de scripts tem só os três primeiros, e o teste aceita prefixo.)

- [ ] **Step 1: Escrever os testes** em `TestIndice`:
  - `test_lang_um_h1_sem_js`.
  - `test_head_seo`: `<title>` contém "Upgrade Lab" e "site"; a `meta description` tem entre 120 e 160 caracteres; canonical, `og:url` e `og:image` começam com o endereço base; `twitter:card`.
  - `test_jsonld`: `@type` `ProfessionalService`, `url` igual ao endereço base, `slogan` "Tecnologia que impulsiona negócios."
  - `test_ordem_das_secoes`: os ids na ordem acima.
  - `test_marcadores_de_secao`.
  - `test_menu`: hrefs e textos exatos.
  - `test_botao_orcamento`.
  - `test_scroll_margin`: o CSS tem `scroll-margin-top` em `section[id]` usando `--altura-cabecalho`.
  - `test_rodape`: logo, slogan, links de privacidade e termos, ano em `[data-ano]`.
  - `test_sem_google_fonts` e `test_links_externos_seguros` (em `paginas_html()`).
  - `test_referencias_locais_existem`: recursivo, resolve `href`/`src` relativo à pasta de cada página.
  - `test_imagens_com_alt`.
  - `test_robots_sitemap`: o sitemap tem exatamente o endereço base + `privacidade.html` + `termos.html`, sem `exemplos/`.
  - `test_termos_so_sites`: o texto dos termos não contém "automação", "inteligência artificial" nem "R$".
  - `test_sem_cores_antigas`: nenhum `.css` de `site/` contém `#ff8a2b`, `#2ed3a0`, `Sora` ou `Inter`.
  - `TestMovimentoSeguro.test_css_nao_esconde_conteudo`: em todo `.css` de `site/` (recursivo), toda regra com `opacity: 0`, `visibility: hidden` ou `clip-path` tem seletor começando com `.movimento-ligado` (exceções: `[hidden]`, `.visualmente-escondido` e o menu fechado do celular debaixo de `html:not(.sem-js)`).
  - Node, em `whatsapp.test.js`: `todas as mensagens começam com "Olá! Vi o site da Upgrade Lab"`.
- [ ] **Step 2: Rodar e ver falhar.** `python -m unittest discover -s testes -v` e `node --test testes/`. Esperado: FAIL.
- [ ] **Step 3: Escrever o esqueleto, o CSS base, as páginas legais, `robots.txt`, `sitemap.xml` e `config.js`.** Cabeçalho off-white com borda inferior fina; no celular, botão "Menu" com `aria-expanded`; sem JS, o menu aparece aberto e em linha (`.sem-js` não fixa o cabeçalho).
- [ ] **Step 4: Rodar e ver passar** os dois comandos. Esperado: OK, `fail 0`.
- [ ] **Step 5: Commit** `feat: esqueleto do site novo, páginas legais e endereço do GitHub`.

---

### Task 4: Seções de conteúdo

**Files:**
- Modify: `site/index.html` (preencher `por-que`, `servicos`, `como-funciona` no estado final e estático, `assinatura`, `projetos`, `sobre`, `perguntas`, `contato`)
- Modify: `site/css/estilo.css`

**Interfaces:**
- Consumes: os ids da Task 3, `docs/direcao-de-arte.md` e `docs/usabilidade.md`.
- Produces:
  - `#servicos` tem 3 `article.tipo` com `data-exemplo="arquitetura|servicos|catalogo"`; cada um tem um link `a[href="exemplos/<nome>/"]` "Ver site de exemplo".
  - `#como-funciona` tem `ol.etapas` com 6 `li[data-etapa]` na ordem "Diagnóstico", "Versão beta", "Testes", "Aprovação", "No ar", "Cuidado todo mês", e `div.tela-montagem` (a tela que a Task 12 anima).
  - `#projetos` tem `div.vitrine` com 2 `article.projeto` (Reforlar e portfólio, com as imagens de hoje e links reais).
  - `#por-que` tem um `h2` e texto sobre a dor (o cliente procura no Google e não acha; só Instagram não passa confiança), sem números.
  - `#servicos` termina com `a[data-wa="servicos"]`, `#assinatura` com `a[data-wa="assinatura"]` ("Quero saber os valores") e `#contato` com `a[data-wa="final"]` (link direto).
  - O formulário `#form-contato` tem os campos `campo-nome`, `campo-negocio` e `campo-precisa` (rótulo "O que você precisa no site?" + "(opcional)"), e a prévia `div.previa`.

- [ ] **Step 1: Escrever os testes** em `TestConteudo`:
  - `test_tipos_de_site`: 3 tipos, com os títulos "Página única", "Institucional" e "Catálogo"; links para os exemplos.
  - `test_etapas`: os 6 nomes exatos, em ordem.
  - `test_assinatura`: o texto de `#assinatura` contém "assinatura", "adesão", "mensalidade fixa", "12 meses", "mês a mês" e "suporte técnico"; se a palavra "hospedagem" aparecer, a mesma frase contém "não é só".
  - `test_por_que`: `#por-que` tem `h2` e não contém dígitos seguidos de "%".
  - `test_ctas_whatsapp`: as chaves `servicos`, `assinatura`, `final` e `flutuante` existem como `data-wa`, cada uma com `href` de reserva.
  - `test_perguntas`: `details`/`summary` contendo "Quanto custa?", "Quanto tempo leva", "fidelidade" e "mensalidade"; a resposta do prazo contém "10 dias corridos" e "materiais"; a resposta da fidelidade contém "12 meses" e "mês a mês".
  - `test_sem_preco`: nenhum `R$` nem número seguido de "reais".
  - `test_sem_servicos_fora_da_oferta`: fora de `#sobre`, o texto não contém "automação", "automações", "inteligência artificial", "chatbot", "agente de IA" nem "loja virtual".
  - `test_sobre_texto_do_marlon`: os 7 parágrafos de hoje, exatos (copiar o texto atual de `#sobre` para uma constante do teste antes de reescrever o HTML).
  - `test_sobre_foto_com_alt`.
  - `test_projetos_escondido_e_cartoes`: `#projetos` tem `hidden`, e o link do menu para `#projetos` tem `data-depende="projetos"`.
  - `test_form_labels`.
  - `test_sem_brasilia_como_limite`: "Brasília" só aparece dentro de `#sobre`.
- [ ] **Step 2: Rodar e ver falhar.** Esperado: FAIL.
- [ ] **Step 3: Escrever o conteúdo e o CSS das seções.** O construtor escreve os textos de apoio (spec §11). As seções alternam superfície clara e escura (navy) e usam as linhas geométricas da direção de arte.
- [ ] **Step 4: Rodar e ver passar.** Depois, `python scripts/conferir.py --js off`. Esperado: OK e nenhuma `FALHA:`.
- [ ] **Step 5: Commit** `feat: seções de conteúdo do site novo (serviços, método, assinatura, perguntas)`.

---

### Task 5: Topo com as três telas (estado final, sem JS)

**Files:**
- Modify: `site/index.html` (`#inicio`), `site/css/estilo.css`
- Create: `site/css/telas.css` (mini-sites dentro das telas; o simulador da Task 10 reaproveita), `site/img/exemplos/*.webp` (fotos usadas nas telas e nos exemplos)
- Modify: `scripts/conferir.py` (checagem `topo_cabe`)

**Interfaces:**
- Produces:
  - `#inicio` tem o selo "Estúdio de tecnologia", o `h1` com "Seu negócio merece um site <span class="destaque">à altura.</span>", o texto exato da spec, `a.botao[href="#contato"]` "Quero meu site", `a.link-secundario[href="#projetos"]` "Conhecer projetos" e `ul.diferenciais` com 3 itens.
  - `div.telas` contém `a.tela.tela--computador[data-exemplo="arquitetura"]`, `a.tela.tela--navegador[data-exemplo="catalogo"]` e `a.tela.tela--celular[data-exemplo="servicos"]`. Cada uma é um link para `exemplos/<nome>/` com `aria-label="Ver o site de exemplo de <ramo>"`, conteúdo interno com `aria-hidden="true"` e as camadas internas marcadas com `data-camada="rascunho|blocos|cores|conteudo"` (para a montagem da Task 11). O `p.telas__legenda` diz "Exemplos criados pela Upgrade Lab".
- As fotos são de Unsplash ou Pexels (licença livre), convertidas com Pillow para webp na largura máxima usada (×2 para tela retina), com `width`/`height` no HTML. Cada foto ganha uma linha em `docs/creditos-imagens.md` (arquivo, autor, link). As fotos das telas fora da primeira tela usam `loading="lazy"`; as da primeira tela usam `fetchpriority="low"`, e nenhuma delas é o LCP (o LCP é o `h1`).

- [ ] **Step 1: Escrever os testes** em `TestTopo`:
  - `test_textos_exatos`: título, texto complementar e os botões (textos e hrefs da spec §6.1).
  - `test_diferenciais`: os 3 títulos e as 3 frases da spec.
  - `test_tres_telas`: classes, `data-exemplo`, hrefs e `aria-label`.
  - `test_legenda_exemplo`.
  - `test_camadas`: cada tela tem as 4 camadas.
  - `test_sem_brasilia_no_topo`.
  - `test_creditos`: toda imagem em `site/img/exemplos/` aparece em `docs/creditos-imagens.md`.
  - `test_imagens_tem_tamanho`: toda `img` tem `width` e `height`.
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: Montar o topo** conforme a imagem de referência e `## Topo` da direção de arte: composição em perspectiva leve, sombras discretas, linhas geométricas e corte diagonal para a seção navy seguinte. No celular, a composição definida em `docs/usabilidade.md`. Acrescentar `checar_topo_cabe` ao `conferir.py`: em 1366×768, o `h1`, o texto e os dois botões ficam com `getBoundingClientRect().bottom <= 768` e não se sobrepõem às telas.
- [ ] **Step 4: Rodar e ver passar.** Testes + `python scripts/conferir.py --js off`. Abrir `testes/capturas/index-1366.png` e `index-390.png` e comparar com a referência.
- [ ] **Step 5: Commit** `feat: topo com três telas de exemplo`.

---

### Task 6: Comportamento básico (`main.js` e `whatsapp.js`)

**Files:**
- Rewrite: `site/js/main.js`, `site/js/whatsapp.js`
- Modify: `testes/whatsapp.test.js`, `testes/test_site.py`

**Interfaces:**
- Produces (`whatsapp.js`, exportados para o node):
  - `limparNumero` e `montarLinkWhatsApp`, iguais aos de hoje.
  - `montarMensagemFormulario({nome, negocio, precisa}) -> string|null`, que devolve `Olá! Vi o site da Upgrade Lab. Meu nome é {nome}. Minha empresa: {negocio}.` + (se houver) ` O que preciso no site: {precisa}`. Mantém a regra de não repetir o ponto final.
  - `partesDaPrevia({...}) -> Array<{texto, vazio?}>`, que, juntando os pedaços, dá a mesma mensagem.
  - `aplicarLinksWhatsApp(raiz = document)`, que troca o `href` de todo `a[data-wa]` usando `CONFIG` (só a parte de DOM; os exemplos também chamam).
- Produces (`main.js`): `iniciar()` roda, cada um em `try/catch`, `aplicarLinksWhatsApp`, `iniciarMenu`, `iniciarBotaoFlutuante`, `iniciarPortfolio`, `iniciarFormulario`, `iniciarPrevia` e `preencherAno`, e por último tira `sem-js`. A prévia escreve só com `textContent`.

- [ ] **Step 1: Escrever os testes.**
  - Node: os testes de `limparNumero` de hoje continuam.
  - Node: `montarMensagemFormulario` com e sem "precisa"; o nome `"<b>Ana</b>"` sai literal na mensagem e o link codifica com `encodeURIComponent`.
  - Node: `partesDaPrevia` juntada é igual à mensagem, para 5 combinações de campos vazios e cheios.
  - Python: `TestSemJavaScript` (as três checagens de hoje, adaptadas: a classe `sem-js` sai depois de `preencherAno`; `try` no `iniciar`; `.sem-js .formulario { display: none }` com o link direto visível).
  - Python: `test_previa_usa_textContent`: `main.js` não contém `innerHTML`.
  - Python: `test_scripts_classicos`.
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: Implementar.** Reaproveitar a lógica de hoje (menu, flutuante que aparece depois do topo, portfólio pela chave, formulário que abre `wa.me` numa aba nova).
- [ ] **Step 4: Rodar e ver passar.** Testes + `python scripts/conferir.py` (com JS). Esperado: nenhum erro no console.
- [ ] **Step 5: Commit** `feat: menu, WhatsApp, formulário com prévia e portfólio`.

---

### Tasks 7–9: Os três sites de exemplo

Uma Task por exemplo, com a mesma forma. Primeiro a **Task 7, arquitetura** (institucional, com várias seções: projetos, sobre, contato), que também cria as partes compartilhadas. Depois a **Task 8, serviços** (página única, focada em levar ao WhatsApp). Por último a **Task 9, catálogo** (produtos com filtro por categoria e detalhe do produto, sem carrinho nem pagamento).

**Files (por exemplo `<nome>`):**
- Create: `site/exemplos/<nome>/index.html`, `site/exemplos/<nome>/estilo.css`, fontes do exemplo em `site/exemplos/<nome>/fonts/` (se forem diferentes da Manrope)
- Create (só na Task 7): `site/exemplos/exemplos.css` (faixa compartilhada) e `site/exemplos/exemplos.js` (chama `aplicarLinksWhatsApp` e mais nada)
- Create (só na Task 9): `site/exemplos/catalogo/catalogo.js`
- Create: `testes/test_exemplos.py` (Task 7), ampliado nas Tasks 8 e 9; `testes/catalogo.test.js` (Task 9)

**Interfaces:**
- Cada exemplo tem:
  - `<meta name="robots" content="noindex, nofollow">` e `<link rel="canonical">` apontando para ele mesmo.
  - Logo no começo do `<body>`, a `aside.faixa-exemplo` com o texto "Site de exemplo criado pela Upgrade Lab", um link "Voltar para a Upgrade Lab" (`href="../../"`) e `a[data-wa="exemplo<Nome>"]` "Quero um site assim".
  - Todo botão de contato interno do exemplo leva ao mesmo `data-wa` ou a uma âncora interna. Nenhum `wa.me` com outro número, nenhum `tel:`, nenhum `mailto:`.
  - Scripts: `../../js/config.js`, `../../js/whatsapp.js`, `../exemplos.js` (+ `catalogo.js` no catálogo), todos com `defer`.
- Task 9 (`catalogo.js`): `filtrarProdutos(produtos: Array<{categoria: string}>, categoria: string) -> Array`. `'todas'` devolve tudo; uma categoria desconhecida devolve `[]`. Os produtos estão no HTML como `li.produto[data-categoria]` (todos visíveis sem JS). Os filtros são `button[aria-pressed]`. O detalhe usa `<dialog>` com reserva sem JS (link para a âncora `#produto-<id>`, com o detalhe escrito na página).

- [ ] **Step 1: Escrever os testes** em `TestExemplos`, parametrizados pelos exemplos já existentes:
  - `test_noindex`.
  - `test_faixa`: texto exato, link de voltar, `data-wa` certo.
  - `test_sem_contato_de_terceiro`: nenhum `wa.me/` diferente do número da config, nenhum `tel:` nem `mailto:`.
  - `test_fora_do_sitemap`.
  - `test_nome_inventado`: o `<title>` contém o nome definido em `docs/direcao-de-arte.md`.
  - `test_sem_carrinho` (catálogo): o texto não contém "carrinho", "comprar agora" nem "R$".
  - `test_um_h1`.
  - Node (Task 9): `filtrarProdutos` com `'todas'`, com uma categoria existente e com uma desconhecida.
- [ ] **Step 2: Rodar e ver falhar.** `python -m unittest discover -s testes -p "test_exemplos.py" -v` (e `node --test testes/` na Task 9).
- [ ] **Step 3: Construir o exemplo** com a identidade da direção de arte e o mesmo nível de acabamento do site principal. Fotos em webp, com crédito em `docs/creditos-imagens.md`. A mensagem do `data-wa`: `exemploArquitetura`, `exemploServicos` ou `exemploCatalogo` (definidas na Task 3).
- [ ] **Step 4: Rodar e ver passar.** Testes + `python scripts/conferir.py`. Esperado: nenhuma `FALHA:` no exemplo novo, em todas as larguras.
- [ ] **Step 5: Commit** `feat: site de exemplo de <ramo>`.

---

### Task 10: Simulador "Monte a prévia do seu site"

**Files:**
- Create: `site/js/simulador.js`, `testes/simulador.test.js`
- Modify: `site/index.html` (`#simulador`), `site/css/estilo.css`, `site/css/telas.css`

**Interfaces:**
- Produces (`simulador.js`, exportados para o node):
  - `RAMOS`: lista de `{ id, nome, subtitulo }`, nesta ordem: `restaurante` "Restaurante e lanchonete", `saude` "Saúde e estética", `reformas` "Reformas e construção", `comercio` "Comércio e varejo", `escritorio` "Escritório e serviços". O construtor escreve um `subtitulo` curto para cada um.
  - `CORES`: `{ azul: '#315EF7', verde: '#0F9D6E', vinho: '#9B2C4A', dourado: '#B8892B', grafite: '#343A46' }`.
  - `ESTILOS`: `['claro', 'escuro']`.
  - `estadoDaPrevia({nome, ramo, estilo, cor}) -> { titulo, subtitulo, tema, corDestaque, ramoNome }`. O `titulo` é o nome sem espaços nas pontas, cortado em 40 caracteres, ou "Sua empresa" se estiver vazio. Um ramo, estilo ou cor desconhecido cai no primeiro da lista.
  - `montarMensagemSimulador({nome, ramo, estilo, cor}) -> string`, que devolve `Olá! Vi o site da Upgrade Lab e montei uma prévia: empresa {titulo}, ramo {ramoNome}, estilo {estilo}, cor {nome da cor}. Quero um site assim.`
  - `iniciarSimulador()`, chamado pelo `iniciar()` do `main.js`, dentro de `try`.
- HTML de `#simulador`: um `form.simulador` com `input#sim-nome[maxlength="40"]`, `select#sim-ramo`, os radios `name="sim-estilo"` e `name="sim-cor"` (com nomes visíveis e não só a cor), `div.simulador__tela` (mini-site do `telas.css`, com a prévia pronta "Sua empresa" no estado inicial) e `a[data-wa="simulador"]` "Quero um site assim" (mensagem `simulador` criada na Task 3; o JS troca o `href` pela mensagem de `montarMensagemSimulador`). A tela muda com `textContent` e variáveis CSS (`--sim-cor`, `data-tema`). Sem JS, aparecem a prévia pronta e o botão do WhatsApp.

- [ ] **Step 1: Escrever os testes node:**
  - `estadoDaPrevia` vazio → "Sua empresa".
  - Um nome de 60 caracteres sai com 40.
  - Um ramo inválido cai em `restaurante`.
  - `"<img src=x>"` sai literal no título.
  - Emoji é mantido.
  - A mensagem começa com "Olá! Vi o site da Upgrade Lab" e contém o nome da cor (não o hex).

  Python: `test_simulador_html` (os campos acima, `maxlength`, rótulos ligados por `for`, o botão `data-wa`); `simulador.js` não contém `innerHTML`.
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: Implementar** o simulador e o visual dele (seguindo `## Simulador` da direção de arte e `docs/usabilidade.md`).
- [ ] **Step 4: Rodar e ver passar.** Testes + `python scripts/conferir.py`.
- [ ] **Step 5: Commit** `feat: simulador de prévia do site`.

---

### Task 11: Movimento I (base, topo e transições de página)

Agente: `animador`.

**Files:**
- Create: `site/js/vendor/gsap.min.js`, `site/js/vendor/ScrollTrigger.min.js`, `site/js/vendor/lenis.min.js` (versões fixas, baixadas do npm, com a licença num comentário no topo de cada arquivo), `site/js/movimento.js`, `site/css/movimento.css`
- Modify: `site/index.html` (scripts e `<link>` do `movimento.css`), os 3 `site/exemplos/*/index.html` e `site/exemplos/exemplos.css` (transição de página), `scripts/conferir.py` (`ancora_visivel`, `sem_esconder`)

**Interfaces:**
- Produces (`movimento.js`): `iniciarMovimento()` roda no `DOMContentLoaded`. Se `window.gsap` faltar ou o `matchMedia('(prefers-reduced-motion: reduce)')` bater, ele não faz nada. Fora disso, coloca `movimento-ligado` no `<html>`, liga o Lenis (com âncoras respeitando `--altura-cabecalho`) e chama `montarTelasDoTopo()`, `animarEntradas()` e `inclinarComMouse()` (só com `(pointer: fine)`). A Task 12 acrescenta `fixarComoFunciona()` e `vitrine3D()`.
- `montarTelasDoTopo()`: uma vez, as camadas `rascunho → blocos → cores → conteudo` em até ~2,5 s no total, com o `h1` nunca animado (é o LCP). Depois, flutuação leve e contínua, e o celular rolando o próprio conteúdo devagar.
- `animarEntradas()`: elementos com `[data-entrada]` revelam ao entrar na tela (máscara ou subida com leve desfoque), e as linhas geométricas `[data-linha]` se desenham.
- Transição de página: `@view-transition { navigation: auto; }` no `movimento.css` e no `exemplos.css`, dentro de `@media (prefers-reduced-motion: no-preference)`. As telas do topo e o cabeçalho de cada exemplo compartilham o mesmo `view-transition-name` (`tela-arquitetura` etc.).

- [ ] **Step 1: Escrever os testes:**
  - `test_vendor_local`: os 3 arquivos existem, o índice carrega da pasta `js/vendor/` e nenhum script vem de CDN.
  - `test_movimento_respeita_reducao`: o `movimento.js` contém `prefers-reduced-motion` e `movimento-ligado`.
  - `test_view_transition_so_sem_reducao`.
  - `test_h1_sem_data_entrada`.
  - O `TestMovimentoSeguro` (Task 2) continua passando com o `movimento.css`.
  - `conferir.py` ganha:
    - `checar_ancora_visivel`: clica em cada link do menu; o título da seção fica com `top >= altura do cabeçalho` e dentro da tela.
    - `checar_sem_esconder`: com `--js off` e com `--movimento off`, todo `h2` e todo `.tela` têm opacidade computada 1.
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: Implementar** seguindo `## Movimento` da direção de arte.
- [ ] **Step 4: Rodar e ver passar.** Testes + `python scripts/conferir.py`, `python scripts/conferir.py --movimento off` e `python scripts/conferir.py --js off`. Esperado: nenhuma `FALHA:`.
- [ ] **Step 5: Commit** `feat: movimento do topo, entradas e transição de página`.

---

### Task 12: Movimento II (Como funciona e vitrine 3D)

Agente: `animador`.

**Files:**
- Modify: `site/js/movimento.js`, `site/css/movimento.css`

**Interfaces:**
- Consumes: `ol.etapas li[data-etapa]` e `div.tela-montagem` (Task 4); `div.vitrine article.projeto` (Task 4).
- Produces:
  - `fixarComoFunciona()`: no computador (`min-width: 900px`), a `tela-montagem` fica presa enquanto as 6 etapas passam, e a tela avança um estado por etapa (rascunho → cores → conteúdo → pronto → selo "no ar" → indicador "cuidado todo mês"). A etapa ativa ganha `aria-current="step"`. No celular, sem fixar: cada etapa entra com a própria mini-tela.
  - `vitrine3D()`: o notebook e o celular dos projetos giram e inclinam com a rolagem (no máximo ~12°), sem passar da largura da tela.

- [ ] **Step 1: Escrever os testes:**
  - `test_como_funciona_estado_final_no_html`: sem JS, a `tela-montagem` mostra o estado "pronto".
  - `conferir.py` ganha `checar_como_funciona`: a 1366 px, rolando até o fim da seção, a última etapa fica com `aria-current="step"`.
  - A checagem de rolagem horizontal (Task 2) passa em 320 px com a vitrine.
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar e ver passar.** Testes + as três execuções do `conferir.py`.
- [ ] **Step 5: Commit** `feat: Como funciona que se monta e vitrine 3D dos projetos`.

---

### Task 13: Revisão, desempenho, LEIAME e entrega

Agentes: `revisor`, depois `testador`. No máximo 2 voltas para quem corrige.

**Files:**
- Create: `docs/revisao.md`
- Rewrite: `LEIAME.md`
- Modify: `testes/test_site.py` (`TestLeiame`)
- Modify (fora do repositório): `segundo cerebro/upgrade-lab/site.md`, `painel.md`, `registro.md`

- [ ] **Step 1: Escrever o teste** `TestLeiame.test_leiame`. O LEIAME tem as seções:
  - "## Como ver o site no seu computador"
  - "## Como trocar textos"
  - "## Como trocar cores e letra"
  - "## Os sites de exemplo"
  - "## O simulador"
  - "## Como publicar no GitHub Pages"
  - "## Quando tiver domínio próprio" (lista os lugares do endereço: `config.js`, `index.html` head e JSON-LD, `sitemap.xml`, `robots.txt`, páginas legais)
  - "## O que ainda falta preencher" (E-mail, Instagram, CNPJ, domínio, preços)
  - "## Créditos das imagens" (aponta para `docs/creditos-imagens.md`)
- [ ] **Step 2: Rodar e ver falhar.**
- [ ] **Step 3: revisor** lê tudo contra a spec e as Global Constraints, escreve `docs/revisao.md` e manda as correções para o construtor ou o animador.
- [ ] **Step 4: Desempenho:** `python -m http.server 8000 --directory site` e `npx lighthouse http://localhost:8000/ --form-factor=mobile --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=testes/capturas/lh-index.json --chrome-flags="--headless"`. Repetir para `exemplos/arquitetura/`, `exemplos/servicos/` e `exemplos/catalogo/`. Esperado: as metas das Global Constraints. Abaixo da meta, corrigir e rodar de novo.
- [ ] **Step 5: testador** roda `python -m unittest discover -s testes -v`, `node --test testes/` e `python scripts/conferir.py` nos três modos, e olha as capturas.
- [ ] **Step 6: Reescrever o LEIAME** para o Marlon mexer sozinho e rodar os testes de novo. Esperado: OK, `fail 0`, nenhuma `FALHA:`.
- [ ] **Step 7: Commit** `docs: LEIAME do site novo e revisão final`.
- [ ] **Step 8: Cérebro:**
  - `upgrade-lab/site.md`: trocar a descrição das seções antigas pela nova.
  - `painel.md`: refação pronta, esperando a revisão do Marlon e o "sim" para publicar.
  - `registro.md`: uma linha com a data.
- [ ] **Step 9: Entregar ao Marlon:**
  - como abrir a prévia (`python -m http.server 8000` dentro de `site/`);
  - as capturas principais;
  - os nomes inventados dos exemplos;
  - o que ficou pendente.

  **Não publicar.** O envio para o `main` só acontece depois do "sim".
