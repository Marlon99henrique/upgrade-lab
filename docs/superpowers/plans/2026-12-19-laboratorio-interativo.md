# Laboratório interativo (11 estações) — plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the home page (`site/index.html`) into 11 stations in 3 zones. Each station's text appears only when the 3D camera parks there, and each station has its own interaction.

**Architecture:**
- The scroll math moves into a small pure module, `site/js/estacoes.js`. It works in the browser and under Node, the same way `whatsapp.js` does.
- The inline script in `index.html` uses that module to set P (0–10), show and hide panels, and pick the active inner step.
- Panels use CSS `position: sticky`, so the page reads top to bottom without JS.
- `laboratorio.js` gets 11 camera stops and a way to show a site capture on the zone 01 screen.

**Tech Stack:**
- Static HTML, CSS and JS.
- Three.js r187 (ES module) and GSAP + ScrollTrigger, both local and already in `site/js/vendor/`.
- Tests: Python `unittest`, `node --test`, and Playwright through `scripts/conferir.py`.

**Spec:** `docs/superpowers/specs/2026-12-19-laboratorio-interativo-design.md` (approved 2026-12-19). Read it first. It lists the 11 stations and what each one contains.

## Global Constraints

- **Station order and ids** (`data-k` 0–10):
  - `inicio`, `presenca`, `formatos`, `metodo`
  - `atendimento`, `automacao`
  - `contratar`, `projetos`, `quem`, `duvidas`, `contato`
- **Zones:** 01 Sites = k 0–3, 02 WhatsApp e automação = k 4–5, 03 Núcleo = k 6–10. "Ecossistema" is removed.
- **Prices:** none on screen. No "R$", no "reais".
- **Selling terms:** sites and atendimento say "adesão + mensalidade"; automação says "orçamento por problema".
- **WhatsApp:** every message starts with "Olá! Vi o site da Upgrade Lab". Number `61981788041`.
- **Words to avoid:**
  - Do not cite Brasília as a limit.
  - Never "formado", never a semester.
  - iFood is OK; never the bike.
- **Without JS:** every section is a normal block with all content visible:
  - tabs become a list;
  - the before/after shows both sides;
  - the chat shows every message;
  - the form becomes a direct WhatsApp link.
- **Reduced motion:** no scroll animation. The camera jumps to the station, and all inner steps are visible.
- **Screen sizes:** must fit 1366×768 and phones held upright (390×800). No horizontal scroll from 320 px.
- **Kept as they are:**
  - The effects button (`#fx`, modes full/lite/off, key `ul-fx2`).
  - The poster `img/laboratorio/poster.webp`.
  - The palette: obsidian and amber (`#0E1113 #181C20 #22272D #E5A93C #38BDF8 #F3F4F6 #9CA3AF #2E343B`).
  - The lab's current fonts, Space Grotesk and Inter. The spec says "Manrope", but the live lab uses these two and `test_fontes_locais` checks them. Ask Marlon before changing them.
- **Example content** (chat, numbers, testimonials) shows only while `CONFIG.modo === 'prototipo'`, together with the banner "Prévia: fotos, textos e depoimentos de exemplo". `modo` stays `'prototipo'`.
- **No new libraries.** No framework, no fetch from outside.
- **Git:**
  - Commit by path only. Never stage `contato.png` or `test-results/`.
  - End commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Publishing:** not part of this plan. It needs Marlon's "sim".
- **Commands:**
  - Python tests: `python -m unittest discover -s testes -v`
  - JS tests: `node --test testes/`

## Review Focus

These are the five cases the spec implies but its tests do not obviously cover. Each one has its test inside the task that owns the code.

1. **Short laptop (1366×768).** A pinned panel taller than the window would hide its own bottom.
   - Expected: the panel's bottom edge stays at or above `innerHeight`, or the panel scrolls inside itself.
   - Test: `checar_estacoes`, Task 6.
2. **Jumping by anchor** (a rail link, a menu link, an entrance door, or `index.html#contato`).
   - Expected: the panel for that station is visible, and P equals that k.
   - Test: `checar_estacoes`, Task 6.
3. **Effects off, or reduced motion.**
   - Expected: every panel and every inner step is visible without a camera, and the text never sits at opacity 0.
   - Test: `checar_estacoes` run with `--movimento off` and with `--js off`, Task 6.
4. **Resize or phone rotation mid-page.**
   - Expected: the station bands are measured again, and P stays on the same station.
   - Test: `progressoDe` with re-measured bands in `estacoes.test.js`, Task 2; plus the resize hook test, Task 4.
5. **Form with empty fields or special characters** (`&`, `#`, accents, emoji).
   - Expected: the link opens WhatsApp with a correctly encoded message that starts with the prefix.
   - Test: `montarMensagemFormulario` cases in `whatsapp.test.js`, Task 4.

---

### Task 1: Art direction and texts for the 11 stations (diretor-de-arte → redator)

**Files:**
- Modify: `docs/direcao-de-arte.md` (add a section "Laboratório interativo (2026-12-19)").
- Create: `docs/textos-laboratorio.md`.
- Test: `testes/test_docs.py` (new class `TestTextosLaboratorio`).

**Interfaces:**
- Produces: `docs/textos-laboratorio.md`. It has one `## k · Nome` heading per station, from `## 0 · Entrada` to `## 10 · Contato`.
  - Each station lists its kicker, title, body, inner steps or tabs, and button labels with their `data-wa` text (the part after "Olá! Vi o site da Upgrade Lab e ").
  - The rail names are the station names.
  - Task 4 copies the texts from this file word for word.

- [ ] **Step 1: Write the failing test** in `testes/test_docs.py`:
  - `test_onze_estacoes_em_ordem`: the 11 headings `## 0 · Entrada` … `## 10 · Contato` exist, in order. The names are Entrada, Presença, Formatos, Método, Atendimento 24h, Automação, Como contratar, Projetos, Quem está por trás, Dúvidas, Contato.
  - `test_sem_preco_e_termos_proibidos`: the file has no "R$", no `\d\s*reais`, no "formado", no "semestre", no "bike", and no "Brasília".
  - `test_modelos_de_cobranca`: the text includes "adesão + mensalidade", "orçamento por problema" and "até 10 dias corridos".
- [ ] **Step 2:** Run `python -m unittest testes.test_docs -v`. Expected: FAIL (the file is missing).
- [ ] **Step 3: The `diretor-de-arte` agent writes the direction.** It covers:
  - the panel layout on desktop and on mobile (panel at the bottom, camera on top);
  - how each interaction looks: tabs, the 6-step timeline, the phone chat, the before/after switch, the 2 contract cards, the form;
  - how a panel enters and leaves;
  - the grouped rail;
  - the preview banner.
  It keeps the current palette and fonts.
- [ ] **Step 4: The `redator` agent writes `docs/textos-laboratorio.md`.**
  - It starts from `site/prototipos/site-anterior/index.html`, covering every topic in the spec's station list.
  - "Quem está por trás" reuses the old "sobre" paragraphs, which are in `SOBRE_PARAGRAFOS` in `test_site.py`.
  - The atendimento chat has 5–7 messages and is labelled as an example.
  - The automação part has 2–3 before/after cases.
  - The FAQ includes "e a automação, como cobra?".
- [ ] **Step 5:** Run the test. Expected: PASS.
- [ ] **Step 6: Commit** `docs/direcao-de-arte.md`, `docs/textos-laboratorio.md` and `testes/test_docs.py`.

### Task 2: Scroll engine `site/js/estacoes.js` (construtor)

**Files:**
- Create: `site/js/estacoes.js`. Classic script: it puts `window.Estacoes = {…}` in the browser and uses `module.exports` under Node, the same pattern as `whatsapp.js`.
- Test: `testes/estacoes.test.js`.

**Interfaces:**
- Produces, all pure (no DOM):
  - `faixasDe(medidas: {topo:number, altura:number}[], alturaJanela:number) → {ini:number, fim:number}[]`
    - Station k is "parked" while the scroll position `y` (the page's `scrollY`) is in `[ini, fim]`.
    - `ini = topo` (the section's top reaches the top of the window).
    - `fim = max(ini, topo + altura − alturaJanela)`.
  - `progressoDe(y:number, faixas) → number` in `[0, faixas.length−1]`:
    - inside band k → exactly `k`;
    - between `fim_k` and `ini_{k+1}` → a straight-line fraction from k to k+1;
    - before the first band → 0; after the last → the last k.
  - `passoAtivo(y:number, faixa, total:int) → int` in `[0, total−1]`: splits `[ini, fim]` into `total` equal parts. A band with zero length returns `total−1`, so every step is shown.
  - `painelVisivel(P:number, k:int, interagindo:boolean) → boolean`: `interagindo || Math.abs(P−k) < 0.35`.
  - `LIMIAR = 0.35`.

- [ ] **Step 1: Write the failing tests** in `testes/estacoes.test.js`, with `require(path.join(SITE,'js','estacoes.js'))`:
  - **Bands:** with sections `[{topo:0,altura:1600},{topo:2000,altura:800}]` and `alturaJanela=800`, `faixasDe` returns `[{ini:0,fim:800},{ini:2000,fim:2000}]`.
  - **Progress:** with those bands, `progressoDe` gives:
    - `0` at y=0 and at y=800 (held);
    - `0.5` at y=1400;
    - `1` at y=2000 and at y=9999 (clamped);
    - `0` at y=−50.
  - **Re-measure:** after re-measuring with `alturaJanela=600` (phone rotated), y=2000 is still exactly 1.
  - **Active step:** `passoAtivo(0,{ini:0,fim:900},3)===0`, `passoAtivo(450,…)===1`, `passoAtivo(900,…)===2`, and `passoAtivo(5,{ini:5,fim:5},6)===5`.
  - **Panel visibility:**
    - `painelVisivel(3.2,3,false)===true`
    - `painelVisivel(3.5,3,false)===false`
    - `painelVisivel(5,3,true)===true`
  - **Monotonic:** over the y range 0–3000 in steps of 10, P never goes down.
- [ ] **Step 2:** Run `node --test testes/estacoes.test.js`. Expected: FAIL (the module is not found).
- [ ] **Step 3:** Write `site/js/estacoes.js` with the signatures above. Comments in Portuguese.
- [ ] **Step 4:** Run `node --test testes/`. Expected: every test passes, including the existing `whatsapp`, `catalogo` and `movimento` tests.
- [ ] **Step 5: Commit** `site/js/estacoes.js` and `testes/estacoes.test.js`.

### Task 3: Prototype mode and the form message (construtor)

**Files:**
- Modify: `site/js/config.js`. Add the top-level key `modo: 'prototipo'`, with a Portuguese comment explaining what `'real'` does. Add the messages `atendimento`, `automacao`, `valores` and `contato`, each starting with "Olá! Vi o site da Upgrade Lab".
- Modify: `site/js/whatsapp.js`. `montarMensagemFormulario` accepts `servico`.
- Test: `testes/whatsapp.test.js`.

**Interfaces:**
- Produces:
  - `CONFIG.modo: 'prototipo' | 'real'`.
  - `montarMensagemFormulario({nome='', negocio='', servico='', precisa=''}) → string`:
    - It always starts with "Olá! Vi o site da Upgrade Lab".
    - Empty fields leave no blank lines and no "undefined".
  - `montarLinkWhatsApp(numero, mensagem)` is unchanged and already encodes the message.

- [ ] **Step 1: Write the failing tests** in `whatsapp.test.js`:
  - Add the 4 new keys to `CHAVES`, so they get the existing prefix check.
  - `CONFIG.modo === 'prototipo'`.
  - **Service in the message:** `montarMensagemFormulario({nome:'Ana', servico:'Automação', precisa:'planilha & pedidos #2 ✅'})` contains "Automação" and "planilha & pedidos #2 ✅".
  - **Encoding:** `montarLinkWhatsApp('61981788041', thatMessage)` contains `%26` and `%23`, and decodes back to the same text.
  - **All fields empty:** the message is non-empty, starts with the prefix, and has no "undefined" and no `\n\n\n`.
- [ ] **Step 2:** Run `node --test testes/whatsapp.test.js`. Expected: FAIL.
- [ ] **Step 3:** Implement the changes in `config.js` and `whatsapp.js`.
- [ ] **Step 4:** Run `node --test testes/`. Expected: PASS.
- [ ] **Step 5: Commit** these 3 files.

### Task 4: The 11 stations in HTML and CSS, and the scroll wiring (construtor)

**Files:**
- Modify: `site/index.html`:
  - The new sections.
  - The script tags `js/config.js`, `js/whatsapp.js` and `js/estacoes.js`, classic and `defer`, loaded before the inline script.
  - The inline script is rewritten.
- Create: `site/css/estacoes.css`. It holds the station, panel, interaction and preview-banner styles. The current inline `<style>` keeps the base styles.
- Modify: `testes/test_site.py`, class `TestLaboratorio`.

**Interfaces:**
- Consumes:
  - `Estacoes.faixasDe`, `progressoDe`, `passoAtivo`, `painelVisivel` (Task 2).
  - `CONFIG.modo`, `montarMensagemFormulario`, `montarLinkWhatsApp` (Task 3).
- Produces, for Tasks 5 and 6:
  - **Sections:** each is `<section class="stage" id="…" data-k="N" data-zona="1|2|3">` with one `.panel` inside.
  - **Sticky panels:** stations 0–5 add the class `fixa` to the section; their panel is sticky. Stations 6–10 scroll normally, while the camera holds at k for as long as the section is on screen.
  - **Inner steps:** each step has `data-passo="i"`. Its section has `data-passos="N"`.
  - **Formatos tabs:** each tab is `<button role="tab" data-captura="prumo|talude|ondalta">`.
  - **Before/after switch:** `<button aria-pressed>` with the id `antesdepois`.
  - **Form:** `<form id="form-contato">`, with a `<noscript>` direct link next to it.
  - **Classes the script sets:**
    - `html.js` when JS runs;
    - `.ativo` on the visible panel and on the active step;
    - `html[data-modo]` taken from `CONFIG.modo`;
    - `.so-prototipo` content is hidden when `data-modo="real"`.
  - **Calls into the 3D lab:**
    - `window.__lab.mostrarCaptura(nome)` when a Formatos tab changes. Call it only if `__lab` exists.
    - `window.__onP` is not needed: the lab keeps reading `ctx.P()`.

- [ ] **Step 1: Write the failing tests** in `TestLaboratorio`. They replace `test_sete_etapas`, `test_textos_do_briefing` and `test_topo_e_abertura`. Keep the asserts of those tests that still hold; the old texts give way to the ones in `docs/textos-laboratorio.md`.
  - **`test_onze_estacoes`:**
    - The section ids follow the Global Constraints order.
    - `data-k` runs `"0"` to `"10"`.
    - `data-zona` is `1,1,1,1,2,2,3,3,3,3,3`.
    - No `id="ecossistema"`.
  - **`test_textos_da_redacao`:** every station title in `docs/textos-laboratorio.md` (each line starting with `Título:`) appears in `index.html`.
  - **`test_sem_js_tudo_visivel`:**
    - The inline CSS and `css/estacoes.css` hide nothing (no `opacity:0` and no `display:none`) unless the selector starts with `html.js` or `[data-modo="real"]`.
    - The 3 Formatos captures, all chat messages and both automação sides are in the HTML.
    - At least 7 `<details>` blocks are present.
    - A `<noscript>` block holds a `wa.me/5561981788041` link.
  - **`test_modo_prototipo`:** the class `so-prototipo` appears on the chat and the banner, and the text "Prévia: fotos, textos e depoimentos de exemplo" is present.
  - **`test_cobranca_sem_preco`:**
    - There is no "R$" and no `\d\s*reais`.
    - "adesão + mensalidade" and "orçamento por problema" are present.
    - The deadline phrase "até 10 dias corridos" is followed within 200 characters by "pode variar".
  - **`test_rolagem_pelas_estacoes`:**
    - The inline script calls `Estacoes.progressoDe` and `Estacoes.painelVisivel`.
    - It does not contain `top 92%`.
    - Its `resize` listener re-measures the bands.
  - **`test_scripts_locais`:** update it to the 5 local scripts: the 2 vendor scripts plus `config.js`, `whatsapp.js` and `estacoes.js`.
  - **`test_trilho_agrupado`:** the script's `NAMES` has 11 entries, and the zone labels "Zona 01", "Zona 02" and "Zona 03" appear.
- [ ] **Step 2:** Run `python -m unittest testes.test_site.TestLaboratorio -v`. Expected: FAIL.
- [ ] **Step 3: Write the 11 sections** with the texts from `docs/textos-laboratorio.md`, following the art direction from Task 1.
  - The entrance has 3 doors: links to `#presenca`, `#atendimento` and `#automacao`.
  - Projetos keeps the current cards: Upgrade Lab, Reforlar with `https://marlon99henrique.github.io/reforlar/`, and "o próximo pode ser o seu".
- [ ] **Step 4: Rewrite the inline script.**
  - **Measuring the bands:** `layout()` builds the bands with `Estacoes.faixasDe`. It runs on load, on `resize`, on `document.fonts.ready` and on `ScrollTrigger` `refresh`.
  - **On scroll:**
    - set `P = Estacoes.progressoDe(scrollY, faixas)`;
    - toggle `.ativo` on each panel with `painelVisivel(P, k, interagindo(k))`;
    - pick the active step with `passoAtivo`.
  - **`interagindo(k)` is true when:**
    - focus is inside that section; or
    - a tab or the before/after switch in it was used less than 4 s ago; or
    - a `<details>` in it is open.
  - **The rail** uses `Math.round(P)` and groups the station names under the 3 zone labels.
  - **Reduced motion:** add `.ativo` to every panel and step once, and skip the toggling.
  - **Tabs:** arrow keys move between tabs, Enter and Space pick one.
  - **The form:** on submit, build the message with `montarMensagemFormulario` and open `montarLinkWhatsApp` in a new tab. Show "Nada fica guardado no site." near the button.
  - **Remove** the GSAP `.rv` reveal. Panel entry and exit are CSS transitions on `.ativo`, disabled under `prefers-reduced-motion`.
- [ ] **Step 5:** Run `python -m unittest discover -s testes -v` and `node --test testes/`. Expected: PASS. The old-site test classes still read `prototipos/site-anterior/` and stay green.
- [ ] **Step 6: Commit** `site/index.html`, `site/css/estacoes.css` and `testes/test_site.py`.

### Task 5: Camera with 11 stops and the capture on the zone 01 screen (animador)

**Files:**
- Modify: `site/js/laboratorio.js`.
- Modify: `testes/test_site.py`, class `TestLaboratorio`.

**Interfaces:**
- Consumes: `ctx.P()` in the range 0–10 (Task 4); `data-captura` names.
- Produces: `window.__lab = {setMode, mostrarCaptura}`.
  - `mostrarCaptura(nome: 'prumo'|'talude'|'ondalta') → void` swaps the texture on one zone 01 screen to `img/capturas/<nome>.webp`.
  - Each texture is loaded once and cached.
  - An unknown name is ignored.

- [ ] **Step 1: Write the failing test** `test_camera_onze_paradas`:
  - With a regex, take the text of `const KP=[...]` and of `const FOCO=[...]`.
  - Assert FOCO has 11 `V(` and KP has 22.
  - Assert `mostrarCaptura` appears in `laboratorio.js` and in the `window.__lab` object.
- [ ] **Step 2:** Run it. Expected: FAIL (7 stops today).
- [ ] **Step 3: Set the camera stops.**
  - Write the new `KP` and `FOCO` with 11 stops:
    - k 0–3 inside zone 01 (z from 55 to −19);
    - k 4–5 in zone 02;
    - k 6 at the room entrance, (0,0,−47);
    - k 7 at the core, (0,0,−53);
    - k 8 at the gallery, (10.5,0,−49);
    - k 9 at a side view of the room;
    - k 10 at the contact point, (−10,0,−50).
  - `KPm` keeps being built from `KP` + `FOCO`.
  - No stop may sit inside a wall. Check from above in a screenshot.
  - Add `mostrarCaptura`.
- [ ] **Step 4:** Open the page in a browser at 1366×768 and at 390×800, and check every station.
  - Run `python -m unittest testes.test_site -v`. Expected: PASS.
- [ ] **Step 5: Commit** `site/js/laboratorio.js` and `testes/test_site.py`.

### Task 6: Visual check, polish, review and docs (lapidador → revisor → testador)

**Files:**
- Modify: `scripts/conferir.py`. Add `checar_estacoes` to `CHECAGENS`.
- Modify: `LEIAME.md`:
  - Line ~98 must stop forbidding announcing AI and automation.
  - Add a part on how to change station texts, `CONFIG.modo`, and the list of example items to swap.
- Create: `docs/lapidacao.md` (Lighthouse before and after) and `docs/revisao.md`.
- Modify: `testes/test_site.py`. The `TestLeiame` checks change only if the LEIAME headings change.

**Interfaces:**
- Consumes: everything above. `checar_estacoes(page, url) → list[str]` (a list of failure texts), following the `conferir.py` convention.

- [ ] **Step 1: Write `checar_estacoes`.** For each k from 0 to 10, at every size in `LARGURAS`:
  - Scroll to `faixas[k].ini + 1`, wait until things settle, and check:
    - `.panel.ativo` exists inside `[data-k=k]`;
    - its `getBoundingClientRect().bottom <= innerHeight + 1`, or the panel has `overflow-y:auto`;
    - its computed opacity is at least 0.99.
  - Then load `index.html#contato` directly and check that the contact panel is active.
  - Add a test in `TestMovimento` that `checar_estacoes` is listed in `conferir.CHECAGENS`.
- [ ] **Step 2:** Run `python scripts/conferir.py`, then `python scripts/conferir.py --movimento off`, then `python scripts/conferir.py --js off`.
  - Expected: no failures.
  - With `--js off`, `checar_estacoes` only checks that every section's text is visible.
  - Fix in the owning task's files and run again.
- [ ] **Step 3: The `lapidador` agent** cleans up and records the Lighthouse scores (mobile) before and after in `docs/lapidacao.md`. The mobile performance score must not drop by more than 5 points from today's.
- [ ] **Step 4: The `revisor` agent** writes `docs/revisao.md` and fixes what it finds, including the `hallmark` audit. Art-direction problems go back to the `diretor-de-arte`. Allow at most 2 rounds.
- [ ] **Step 5: The `testador` agent** runs both test suites and all three `conferir.py` runs.
  - Expected: all pass.
  - Give screenshots of k = 0, 2, 4, 5, 6 and 10 at 1366×768 and 390×800 to Marlon.
- [ ] **Step 6:** Update `LEIAME.md` and add one dated line in `docs/direcao-de-arte.md`.
- [ ] **Step 7: Commit** the files changed in this task by path.
  - Do not push. Publishing waits for Marlon's "sim".
