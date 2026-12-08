# "Como funciona" com tipos e demonstrações — plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cada aba de "Como funciona" ganha botões de tipo com uma demonstração que o visitante usa, acima da escada que já existe.

**Architecture:** Um componente genérico de "botões de tipo" (`iniciarTipos`) liga botões com `aria-pressed` a blocos com `id`. As demonstrações reaproveitam o código que já existe (`iniciarDemoAtendente`, `iniciarDemoAutomacao`) e ganham dois ajudantes novos: `iniciarDemoInstitucional` / `iniciarDemoCatalogo` para os sites e um executor genérico `iniciarDemoEtapas` para as três automações novas, cujos passos ficam no HTML.

**Tech Stack:** HTML, CSS e JavaScript puros (sem biblioteca), testes em Python `unittest` (`testes/test_site.py`) e `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-08-como-funciona-tipos-e-demos-design.md`

## Global Constraints

- Nada de preço e nada de "plataforma" (oficial ou não) em nenhum arquivo do site.
- Sem loja virtual, carrinho ou pagamento em nenhuma demonstração.
- Tudo o que o JS põe na página: `createElement` + `textContent` (o teste `test_o_que_a_pessoa_digita_nunca_vira_html` proíbe `innerHTML`).
- Cada função nova `iniciarX()` entra na lista `partes` de `iniciar()` em `site/js/main.js`, antes de `preencherAno`, e não faz nada se não achar o seu pedaço.
- Sem JS (classe `sem-js`): botões de tipo e botões das demonstrações somem; todos os tipos aparecem um embaixo do outro, no estado final, legíveis.
- `prefers-reduced-motion: reduce`: nada se mexe sozinho; o estado final aparece direto. Animação `infinite` só dentro de `@media (prefers-reduced-motion: no-preference)` (teste existente).
- Visual atual sem mudança: reaproveitar `lista-check`, `botao--contorno`, `zap`, `planilha`, `navegador`, `mini-site`.
- Comentários e nomes em português, no mesmo estilo de `main.js` e `estilo.css`.
- Empresas e pessoas dos exemplos são inventadas. Sites: "Pinturas e Reformas" (página única e institucional) e uma loja de tintas inventada (catálogo).
- Rodar os testes da raiz: `python -m unittest discover -s testes -v` e `node --test testes/`.

## Review Focus

1. **Trocar de aba de serviço com um tipo escondido aberto:** ao voltar para a aba, o tipo marcado continua o mesmo, e a escada acende normalmente (o `MutationObserver` de `iniciarEscada` observa só o `hidden` do `tabpanel`). → teste em Task 1 confere que os blocos de tipo não têm `role="tabpanel"`.
2. **Demonstração que dispara sozinha estando escondida:** a primeira pergunta automática do atendente e a automação que "roda ao aparecer" só podem começar quando o tipo fica visível (IntersectionObserver não dispara em `display:none`). → verificação manual em Task 5, passo 2.
3. **Sem JavaScript:** os 9 tipos aparecem empilhados, com o nome de cada um visível e as demonstrações no estado final. → teste em Task 1 (CSS `.sem-js`) e checagem em Task 5.
4. **Celular estreito (360 px):** botões de tipo quebram linha, demonstração embaixo do texto, nada vaza para os lados. → Task 5, passo 3.
5. **Clicar de novo enquanto roda:** "Rodar automação" apertado duas vezes não duplica linhas nem registro (trava com `aria-disabled`, igual à demo de notas). → teste de Task 4 confere `aria-disabled` em `iniciarDemoEtapas`.

---

### Task 1: Botões de tipo e aba "Site profissional"

**Files:**
- Modify: `site/index.html` (painel `#como-site`, linhas ~550–570)
- Modify: `site/css/estilo.css` (novo bloco depois de `.como__titulo`, ~1380; `.sem-js` ~1689; tablet ~1708; computador ~1740; `no-preference` ~1840)
- Modify: `site/js/main.js` (nova `iniciarTipos`, lista `partes`, lista `CONTEUDO` do fundo ~342)
- Test: `testes/test_site.py` (nova classe `TestTiposComoFunciona` no fim; ajustar `test_como_funciona`)

**Interfaces:**
- Produces (HTML, usado por Tasks 2–4):
  ```html
  <div class="tipos" role="group" aria-label="Tipos de site" data-tipos>
    <button type="button" data-tipo aria-controls="tipo-pagina-unica" aria-pressed="true">Página única</button>
    ...
  </div>
  <div class="tipo" id="tipo-pagina-unica">
    <div class="tipo__texto">
      <h4 class="tipo__nome">Página única</h4>
      <p class="tipo__para">…para quem…</p>
      <ul class="lista-check">…2–3 itens…</ul>
    </div>
    <div class="tipo__demo">…demonstração…</div>
  </div>
  ```
  O nome do tipo é `<h4 class="tipo__nome">` (com classe), para não entrar no regex `<h4>(.*?)</h4>` de `test_como_funciona_conta_o_slogan`. Nenhum `.tipo` começa com `hidden` no HTML.
- Produces (JS): `iniciarTipos(): void` — para cada `[data-tipos]`, liga cada `[data-tipo]` ao elemento de `aria-controls`; clique marca `aria-pressed` só no botão clicado e põe `hidden` nos outros blocos; no início, esconde os blocos dos botões com `aria-pressed="false"`.
- Ids dos blocos (fixos, usados nos testes): `tipo-pagina-unica`, `tipo-institucional`, `tipo-catalogo`, `tipo-chatbot`, `tipo-agente`, `tipo-notas`, `tipo-relatorio`, `tipo-cobranca`, `tipo-formulario`.

- [ ] **Step 1: Write the failing tests** em `TestTiposComoFunciona` (usa `trecho`, `regra`, `corpo_da_funcao` que já existem):

```python
TIPOS = {
    "como-site": ["tipo-pagina-unica", "tipo-institucional", "tipo-catalogo"],
}  # Tasks 3 e 4 acrescentam "como-atendente" e "como-automacoes"

def test_cada_aba_tem_botoes_de_tipo(self):
    for painel, ids in TIPOS.items():
        p = trecho(painel)
        grupos = [a for a in p.todas("div") if "data-tipos" in a]
        self.assertEqual(len(grupos), 1, painel)
        self.assertEqual(grupos[0].get("role"), "group")
        botoes = [a for a in p.todas("button") if "data-tipo" in a]
        self.assertEqual([b["aria-controls"] for b in botoes], ids)
        self.assertEqual([b["aria-pressed"] for b in botoes], ["true"] + ["false"] * (len(ids) - 1))
        for id_ in ids:
            bloco = trecho(id_).tags[0][1]
            self.assertIn("tipo", bloco.get("class", "").split())
            self.assertNotIn("hidden", bloco, "sem JS todos aparecem")
            self.assertNotIn("role", bloco, "não é tabpanel: não confunde com as abas")

def test_tipos_vem_antes_da_escada(self):
    html = ler("index.html")
    for painel in TIPOS:
        trecho_html = html[html.index(f'id="{painel}"'):]
        self.assertLess(trecho_html.index("data-tipos"), trecho_html.index('class="passos escada"'))

def test_site_sem_loja_virtual(self):
    texto = trecho("como-site").texto_limpo.lower()
    for palavra in ("loja virtual", "carrinho", "pagamento"):
        self.assertNotIn(palavra, texto)

def test_js_e_sem_js_dos_tipos(self):
    self.assertIn("iniciarTipos", corpo_da_funcao(ler("js/main.js"), "iniciar"))
    self.assertRegex(ler("css/estilo.css"), r"\.sem-js \.tipos[^{]*\{[^}]*display:\s*none")
```

Ajustar `test_como_funciona` (TestConteudo): continuar exigindo 3 escadas com 4 passos, contando só dentro de `ol.passos`:

```python
s = trecho("como-funciona")
self.assertEqual(len(s.com_classe("escada")), 3)
self.assertEqual(len(s.com_classe("passo")), 12)
```

- [ ] **Step 2: Run** `python -m unittest testes.test_site.TestTiposComoFunciona -v` — Expected: FAIL (sem `data-tipos`).

- [ ] **Step 3: HTML da aba Site.** Em `#como-site`, entre `<h3 class="como__titulo">` e `<ol class="passos escada">`, os botões e os 3 blocos. Textos (o construtor pode polir, mantendo o sentido):
  - **Página única** — "Para quem quer ser achado no Google e receber o contato direto no WhatsApp." Itens: tudo numa página só, do que você faz até o contato · botão de WhatsApp sempre à mão · o mais rápido de ficar pronto. Demo: `navegador` + `mini-site` com uma página alta dentro de `.demo-pagina__rolo` (topo, serviços, fotos, depoimento, contato com botão "Pedir orçamento no WhatsApp").
  - **Site institucional** — "Para a empresa com vários serviços, que precisa de mais de uma página." Itens: uma página para cada serviço · menu simples para o cliente achar tudo · espaço para fotos de trabalhos feitos. Demo: `navegador` com menu `Início · Serviços · Contato` (os três são `<button type="button" data-pagina="…">`, o primeiro com `aria-pressed="true"`) e três `<div data-pagina-conteudo="…">`; Task 2 liga o JS.
  - **Catálogo / vitrine** — "Para quem vende produtos e recebe o pedido pelo WhatsApp." Itens: seus produtos com foto e descrição · o cliente escolhe e já chama no WhatsApp · fácil de trocar produto. Demo: `navegador` com grade de 4 produtos da loja de tintas inventada (nome, sem preço), cada um com `<button type="button" data-produto="Tinta acrílica fosca 18L">Pedir no WhatsApp</button>` e uma área `<p class="demo-catalogo__msg" data-catalogo-msg aria-live="polite"></p>`; Task 2 liga o JS.

  Toda demonstração de site tem `aria-hidden="true"` no desenho e um `<p class="demo__dica">` acima, como nos cartões ("Exemplo: …").

- [ ] **Step 4: CSS.** `.tipos` igual ao visual de `.demo-site__trocar` (pílulas; `[aria-pressed="true"]` com `--cor-gelo` de fundo), quebra linha (`flex-wrap: wrap`). `.tipo`: grade com `.tipo__texto` e `.tipo__demo`, uma coluna no celular, duas a partir de 1024 px. `.tipo__nome` com a fonte de título. `.demo-pagina__rolo`: animação `pagina-rola` (desce até o contato, pausa, volta) com `infinite` **só dentro** de `@media (prefers-reduced-motion: no-preference)`; fora dele, mostra o fim (contato visível). `.sem-js .tipos { display: none; }` e `.sem-js .tipo[hidden] { display: grid; }`. Acrescentar `.tipos, .tipo__demo` à string `CONTEUDO` em `iniciarFundo`.

- [ ] **Step 5: JS.** `iniciarTipos()` como descrito em Interfaces, logo depois de `iniciarAbas` em `main.js`, com comentário no padrão da casa; registrar em `partes` depois de `iniciarAbas`.

- [ ] **Step 6: Run** `python -m unittest discover -s testes -v` — Expected: todos passam.

- [ ] **Step 7: Commit**
```bash
git add site/index.html site/css/estilo.css site/js/main.js testes/test_site.py
git commit -m "feat: botões de tipo em Como funciona e tipos de site"
```

---

### Task 2: Demonstrações do site institucional e do catálogo

**Files:**
- Modify: `site/js/main.js` (novas `iniciarDemoInstitucional`, `iniciarDemoCatalogo`, depois de `iniciarDemoSite`; lista `partes`)
- Modify: `site/css/estilo.css` (estado das páginas e da mensagem)
- Test: `testes/test_site.py` (`TestTiposComoFunciona`)

**Interfaces:**
- Consumes: marcação `data-pagina` / `data-pagina-conteudo` e `data-produto` / `data-catalogo-msg` da Task 1.
- Produces: `iniciarDemoInstitucional(): void` — clique num `[data-pagina]` marca `aria-pressed` e mostra só o `[data-pagina-conteudo]` de mesmo valor (os outros com `hidden`; sem JS todos aparecem). `iniciarDemoCatalogo(): void` — clique num `[data-produto]` escreve em `[data-catalogo-msg]` (via `textContent`) `Olá! Vi no site e quero: <produto>.` no estilo de balão de WhatsApp.

- [ ] **Step 1: Write the failing test**
```python
def test_demos_de_site_tem_js(self):
    js = ler("js/main.js")
    iniciar = corpo_da_funcao(js, "iniciar")
    for nome in ("iniciarDemoInstitucional", "iniciarDemoCatalogo"):
        self.assertIn(nome, iniciar)
    inst = trecho("tipo-institucional")
    self.assertEqual([a["data-pagina"] for a in inst.todas("button") if "data-pagina" in a],
                     ["inicio", "servicos", "contato"])
    cat = trecho("tipo-catalogo")
    self.assertGreaterEqual(len([a for a in cat.todas("button") if "data-produto" in a]), 3)
    self.assertIn("Vi no site e quero", corpo_da_funcao(js, "iniciarDemoCatalogo"))
```
- [ ] **Step 2: Run** `python -m unittest testes.test_site.TestTiposComoFunciona.test_demos_de_site_tem_js -v` — Expected: FAIL.
- [ ] **Step 3: Implementar** as duas funções e o CSS (balão da mensagem com as cores de `.zap__msg--voce`; vazio mostra "Toque em Pedir no WhatsApp" via `:empty::before`). `.sem-js [data-pagina], .sem-js .demo-catalogo__msg { display: none; }` e `.sem-js [data-pagina-conteudo][hidden] { display: block; }`.
- [ ] **Step 4: Run** `python -m unittest discover -s testes -v` — Expected: todos passam.
- [ ] **Step 5: Commit** `git commit -am "feat: demonstrações do site institucional e do catálogo"`

---

### Task 3: Aba WhatsApp — chatbot e agente, novo nome e sem "plataforma"

**Files:**
- Modify: `site/index.html` (cartão ~274, painel ~428, aba ~547, painel `#como-atendente` ~571–591, perguntas ~709–755)
- Test: `testes/test_site.py` (`TestTiposComoFunciona`, `test_perguntas`, `test_sem_preco`)

**Interfaces:**
- Consumes: componente de tipos (Task 1); `iniciarDemoAtendente` existente (funciona para qualquer `[data-demo-atendente]` com botões `data-resposta`, sem mudar o JS).
- Produces: blocos `tipo-chatbot` e `tipo-agente`, cada um com um `.demo-zap[data-demo-atendente]` próprio.

- [ ] **Step 1: Write the failing tests**
```python
# em TIPOS:
"como-atendente": ["tipo-chatbot", "tipo-agente"],

def test_whatsapp_sem_plataforma_e_com_novo_nome(self):
    for arquivo in arquivos_do_site():
        self.assertNotIn("plataforma", arquivo.read_text(encoding="utf-8").lower(), arquivo.name)
    html = ler("index.html")
    self.assertNotIn("Atendente de IA 24h no WhatsApp", html)
    self.assertGreaterEqual(html.count("Atendimento 24h no WhatsApp"), 4)  # cartão, painel, aba, título da aba

def test_chatbot_tem_menu_e_agente_entende_texto_solto(self):
    bot = trecho("tipo-chatbot")
    opcoes = [a for a in bot.todas("button") if "data-resposta" in a]
    self.assertGreaterEqual(len(opcoes), 3)
    self.assertIn("Chatbot de mensagens automáticas", bot.texto_limpo)
    agente = trecho("tipo-agente")
    self.assertIn("Agente de IA", agente.texto_limpo)
    self.assertGreaterEqual(len([a for a in agente.todas("button") if "data-resposta" in a]), 3)
    for t in (bot, agente):
        self.assertEqual(len(t.com_classe("demo-zap")), 1)
        self.assertNotIn("textarea", [tag for tag, _ in t.tags], "sem caixa de texto livre")
```
Ajustes em testes existentes (decisões do Marlon em 2026-12-08):
- `test_sem_preco`: tirar `"chatbot"` da lista `proibidos` (o chatbot virou um tipo vendido); manter os outros.
- `test_perguntas`: 8 `details`; lista esperada sem `"oficial"`; `assertIn("O agente de IA é mensal", texto)` no lugar de `"O atendente de IA é mensal"`.
- [ ] **Step 2: Run** `python -m unittest testes.test_site -v` — Expected: FAIL nos testes novos e ajustados.
- [ ] **Step 3: HTML.**
  - Renomear para "Atendimento 24h no WhatsApp": h3 do cartão, h2 `#titulo-painel-whatsapp`, texto da aba `#aba-atendente`, `h3.como__titulo` de `#como-atendente`.
  - `#como-atendente`: botões "Chatbot de mensagens automáticas" e "Agente de IA" + 2 blocos.
    - **Chatbot** — "A opção mais simples, para quem recebe sempre as mesmas perguntas." Itens: menu com opções numeradas · respostas prontas, na hora · passa a conversa para você quando precisa. Demo: `.zap` "Pinturas e Reformas" com a primeira mensagem já no HTML: "Olá! Escolha uma opção: 1 – Orçamento, 2 – Horários, 3 – Falar com uma pessoa". Botões `data-resposta`: "1 – Orçamento", "2 – Horários", "3 – Falar com uma pessoa" (resposta da 3 contém "responsável").
    - **Agente de IA** — "O completo: entende o que o cliente escreve e responde como uma pessoa." Itens: entende frase solta e erro de digitação · agenda visitas e anota pedidos · passa a conversa para você quando não sabe. Demo: botões com frases do jeito do cliente, ex.: "qnto fica pra pintar 3 quarto?", "vcs vem sabado?", "quero marcar uma visita pra semana q vem", "posso falar c alguem?" (resposta da última contém "responsável"); respostas corretas e naturais.
    - `p.demo__dica` acima de cada um: "Simulação: toque numa opção…" / "Simulação: toque numa mensagem…".
  - Degrau "Validado" de `#como-atendente`: tirar ", pela plataforma oficial".
  - Perguntas: apagar o `<details>` "O atendente de IA é oficial e seguro?"; nas respostas de "Quanto custa" e "Quanto tempo", "o atendente de IA" → "o atendimento no WhatsApp"; na de fidelidade, "O atendente de IA é mensal" → "O agente de IA é mensal".
- [ ] **Step 4: Run** `python -m unittest discover -s testes -v` — Expected: todos passam.
- [ ] **Step 5: Commit** `git commit -am "feat: chatbot e agente de IA em Como funciona; serviço vira Atendimento 24h no WhatsApp"`

---

### Task 4: Aba Automações — 4 exemplos com executor genérico

**Files:**
- Modify: `site/index.html` (painel `#como-automacoes` ~592–612)
- Modify: `site/js/main.js` (nova `iniciarDemoEtapas` depois de `iniciarDemoAutomacao`; lista `partes`)
- Modify: `site/css/estilo.css` (resumo com barras, mensagens enviadas, ficha/agenda, `.sem-js`)
- Modify: `LEIAME.md` (seção "## Como mudar as demonstrações": um parágrafo sobre os tipos e o `data-etapa`)
- Test: `testes/test_site.py` (`TestTiposComoFunciona`)

**Interfaces:**
- Consumes: componente de tipos (Task 1); `iniciarDemoAutomacao` existente (já usa `querySelectorAll('[data-demo-automacao]')`; a cópia da marcação de notas funciona sem mudar o JS).
- Produces (HTML de cada automação nova):
  ```html
  <div class="demo-etapas" data-demo-etapas>
    …desenho: cada parte que "aparece" tem data-etapa="frase do registro"…
    <div class="demo-auto__comandos">
      <button class="botao botao--contorno demo-auto__rodar" type="button" data-rodar>Rodar automação</button>
      <ol class="demo-auto__registro" role="log" aria-live="polite" aria-label="Registro da automação" data-registro></ol>
    </div>
  </div>
  ```
- Produces (JS): `iniciarDemoEtapas(): void` — para cada `[data-demo-etapas]`: `rodar()` trava o botão (`aria-disabled="true"`, ignora clique enquanto roda), limpa o registro, tira `etapa--feita` de todos os `[data-etapa]` e, em ordem de documento, a cada ~700 ms põe `etapa--feita` no elemento e anota `dataset.etapa` no registro (classe `registro--feito`, igual à demo de notas). No fim, botão vira "Rodar de novo". Roda sozinha uma vez via `quandoAparecer(demo, …, 0.5)` se ninguém clicou. Com reduzir movimento: não roda sozinha e o clique preenche tudo de uma vez. O CSS esconde `[data-etapa]:not(.etapa--feita)` **só** dentro de `.demo-etapas--esperando`, classe que o JS põe no início (sem JS e com reduzir movimento, tudo aparece).

- [ ] **Step 1: Write the failing tests**
```python
# em TIPOS:
"como-automacoes": ["tipo-notas", "tipo-relatorio", "tipo-cobranca", "tipo-formulario"],

def test_automacoes_tem_quatro_exemplos_e_a_frase_final(self):
    p = trecho("como-automacoes")
    self.assertEqual(len(trecho("tipo-notas").com_classe("demo-auto")), 1)
    for id_ in ("tipo-relatorio", "tipo-cobranca", "tipo-formulario"):
        t = trecho(id_)
        self.assertEqual(len(t.com_classe("demo-etapas")), 1, id_)
        self.assertGreaterEqual(len([a for _, a in t.tags if "data-etapa" in a]), 3, id_)
        self.assertEqual(len([a for a in t.todas("button") if "data-rodar" in a]), 1, id_)
    self.assertIn("E qualquer outra tarefa repetida da sua empresa", p.texto_limpo)

def test_executor_de_etapas(self):
    js = ler("js/main.js")
    self.assertIn("iniciarDemoEtapas", corpo_da_funcao(js, "iniciar"))
    corpo = corpo_da_funcao(js, "iniciarDemoEtapas")
    for trecho_js in ("prefers-reduced-motion", "aria-disabled", "quandoAparecer", "etapa--feita"):
        self.assertIn(trecho_js, corpo)
    self.assertRegex(ler("css/estilo.css"), r"\.demo-etapas--esperando \[data-etapa\]")
```
- [ ] **Step 2: Run** `python -m unittest testes.test_site.TestTiposComoFunciona -v` — Expected: FAIL.
- [ ] **Step 3: HTML** de `#como-automacoes` (botões + 4 blocos + `<p class="tipos__mais">E qualquer outra tarefa repetida da sua empresa.</p>` depois do último bloco, antes da escada):
  - **Notas fiscais → planilha** — "As notas chegam em PDF e viram a planilha de contas a pagar." Demo: cópia da marcação `demo-auto` do cartão.
  - **Relatório que se monta sozinho** — "As vendas da semana viram um resumo pronto, sem montar nada na mão." Demo: tabela de vendas seg–sáb (`data-etapa` em cada linha: "Vendas de segunda lidas" …), depois o bloco de resumo (`data-etapa="Resumo da semana montado"`) com total, dia que mais vendeu e 6 barras (altura por `style="--altura: 70%"`).
  - **Aviso de cobrança automático** — "Quem vence amanhã recebe um lembrete educado no WhatsApp." Demo: lista de 3 clientes inventados com vencimento amanhã; cada mensagem de lembrete (balão `zap__msg--empresa`) tem `data-etapa="Lembrete enviado para <nome>"` e um visto.
  - **Pedido do formulário → cadastro** — "O pedido do site vira ficha na planilha e horário na agenda." Demo: formulário de exemplo (nome, telefone, serviço, dia — campos como texto, não `input`) com `data-etapa="Pedido recebido do site"`, linha na planilha de clientes com `data-etapa="Ficha criada na planilha"`, cartão na agenda com `data-etapa="Visita marcada na agenda"`.
- [ ] **Step 4: JS e CSS** conforme Interfaces. `.sem-js .demo-etapas .demo-auto__comandos { display: none; }`.
- [ ] **Step 5: LEIAME** — em "## Como mudar as demonstrações", acrescentar: os tipos de "Como funciona" ficam em `#como-site`, `#como-atendente`, `#como-automacoes`; para criar um tipo, copiar um botão `data-tipo` + um bloco `.tipo` com id novo; nas automações novas, cada parte com `data-etapa="frase"` aparece na ordem do HTML e a frase vai para o registro.
- [ ] **Step 6: Run** `python -m unittest discover -s testes -v` e `node --test testes/` — Expected: todos passam.
- [ ] **Step 7: Commit** `git commit -am "feat: quatro exemplos de automação em Como funciona"`

---

### Task 5: Conferência no navegador

**Files:** nenhum, a não ser correções que a conferência encontrar (cada correção com teste quando for regra, não visual).

- [ ] **Step 1:** Servir `cd site && python -m http.server 8000` e abrir `http://localhost:8000/#como-funciona`.
- [ ] **Step 2: Computador (1280 px).** Em cada aba, clicar em cada tipo: só um bloco aparece, a demonstração funciona, a escada embaixo acende ao trocar de aba. Abrir "Agente de IA" pela primeira vez: a primeira mensagem automática só começa nesse momento. Abrir "Relatório": roda sozinho ao aparecer; "Rodar automação" apertado duas vezes seguidas não duplica nada.
- [ ] **Step 3: Celular (360 px, F12 → Ctrl+Shift+M).** Botões de tipo quebram linha; texto em cima e demo embaixo; nada vaza para os lados; a aba não ficou tão longa que a escada some (no máximo ~2 telas até a escada).
- [ ] **Step 4: Reduzir movimento** (DevTools → Rendering → `prefers-reduced-motion: reduce`): nada se mexe sozinho; a página única mostra o contato; as automações mostram o resultado final.
- [ ] **Step 5: Sem JavaScript** (DevTools → desativar JavaScript): abas e botões de tipo somem; os 9 tipos aparecem empilhados com nome e demonstração parada e legível.
- [ ] **Step 6:** Rodar os testes de novo e fazer commit de qualquer correção: `git commit -am "fix: ajustes da conferência de Como funciona"`.
