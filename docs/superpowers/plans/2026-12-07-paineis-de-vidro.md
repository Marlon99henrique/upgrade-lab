# Painéis de vidro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Todas as caixas do site (cartões dos serviços, "Não sabe qual serviço…", cartão do projeto, lista de perguntas, formulário) passam a ter o mesmo estilo de vidro escuro, com texto claro, quando o fundo contínuo está ligado.

**Architecture:** Só CSS, num bloco novo de `site/css/estilo.css` logo depois do bloco "TESTE: fundo contínuo". Toda regra começa com `.fundo-continuo`, então desligar a classe no `<body>` devolve o visual anterior. Os testes são de texto: `testes/test_site.py` lê o CSS e confere as regras.

**Tech Stack:** HTML e CSS puros; testes em Python `unittest` (`python -m unittest discover -s testes -v`) e Node (`node --test testes/whatsapp.test.js`).

**Spec:** `docs/superpowers/specs/2026-12-07-paineis-de-vidro-design.md`

## Global Constraints

- Vidro: fundo `rgba(11, 27, 51, 0.55)`, `backdrop-filter: blur(14px)` e `-webkit-backdrop-filter: blur(14px)`, borda `1px solid rgba(255, 255, 255, 0.12)`, cantos `var(--raio)` (14px).
- Sem desfoque no navegador: fundo `rgba(11, 27, 51, 0.88)` (dentro de `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))`).
- Borda laranja em cima em todas as caixas: `border-top: 4px solid var(--cor-laranja)`.
- Texto dentro do vidro: títulos e perguntas `var(--cor-branco)`; texto de apoio `var(--cor-texto-claro)` (#C9D3E3); vistos das listas `var(--cor-verde)` (#2ED3A0); linhas divisórias `rgba(255, 255, 255, 0.12)`.
- Ícone "?": fundo `rgba(255, 255, 255, 0.1)`, "?" em `var(--cor-verde)`.
- Toda regra nova começa com `.fundo-continuo`. Nenhuma regra para `.painel` (as janelas dos serviços ficam brancas).
- Nenhum texto do HTML muda. Comentários do CSS em português simples, como o resto do arquivo.

## Review Focus

- Navegador sem `backdrop-filter`: a caixa tem que ficar quase sólida, para o texto não ficar por cima da rede de pontos. Teste: `test_vidro_tem_reserva_sem_desfoque` (Task 1).
- Fundo contínuo desligado: as caixas voltam ao visual anterior. Teste: `test_vidro_so_com_fundo_continuo` (Task 1).
- Janelas dos serviços (`dialog.painel`): continuam brancas. Teste: `test_janelas_dos_servicos_continuam_brancas` (Task 1).
- Mouse em cima do botão de contorno dentro de uma caixa: o botão se preenche de branco e o texto tem que ficar azul-noite, não branco sobre branco. Teste: `test_botao_de_contorno_no_vidro` (Task 2).
- Texto cinza-escuro (#55607A) que sobra dentro do vidro fica ilegível no fundo escuro: todo texto de apoio das caixas precisa de cor clara. Teste: `test_texto_claro_dentro_do_vidro` (Task 2), mais a conferência visual da Task 2.

---

### Task 1: As caixas viram vidro

**Files:**
- Modify: `site/css/estilo.css` (bloco novo logo depois da regra `.fundo-continuo .rodape { ... }`; apagar a regra antiga `.fundo-continuo .cartao, .fundo-continuo .case, .fundo-continuo .perguntas__lista, .fundo-continuo .servicos__ajuda { color: var(--cor-texto); }`)
- Test: `testes/test_site.py` (classe nova `TestPaineisDeVidro`, no fim do arquivo)

**Interfaces:**
- Produces: a lista de seletores das caixas, usada também pela Task 2:
  `.fundo-continuo .cartao`, `.fundo-continuo .servicos__ajuda`, `.fundo-continuo .case`, `.fundo-continuo .perguntas__lista`, `.fundo-continuo .formulario`.
  No teste, ela fica em `TestPaineisDeVidro.CAIXAS` (tupla com esses 5 textos), e o CSS do arquivo em `self.css = ler("css/estilo.css")` no `setUp`.

- [ ] **Step 1: Escrever os testes que falham**

Em `testes/test_site.py`, classe `TestPaineisDeVidro(unittest.TestCase)` com `CAIXAS` e `setUp`, e uma função auxiliar `regra(self, seletor)` que devolve o texto entre `{` e `}` do primeiro bloco cuja lista de seletores contém `seletor` (busca com `re`, separando a lista de seletores por vírgula e tirando espaços).

```python
def test_todas_as_caixas_sao_vidro(self):
    for caixa in self.CAIXAS:
        corpo = self.regra(caixa)
        self.assertIn("rgba(11, 27, 51, 0.55)", corpo, caixa)
        self.assertIn("backdrop-filter: blur(14px)", corpo, caixa)
        self.assertIn("-webkit-backdrop-filter: blur(14px)", corpo, caixa)
        self.assertIn("1px solid rgba(255, 255, 255, 0.12)", corpo, caixa)
        self.assertIn("border-top: 4px solid var(--cor-laranja)", corpo, caixa)
        self.assertIn("var(--raio)", corpo, caixa)

def test_vidro_tem_reserva_sem_desfoque(self):
    i = self.css.index("@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))")
    bloco = self.css[i:i + 600]
    self.assertIn("rgba(11, 27, 51, 0.88)", bloco)
    for caixa in self.CAIXAS:
        self.assertIn(caixa, bloco)

def test_vidro_so_com_fundo_continuo(self):
    # o vidro só existe com .fundo-continuo na frente: sem a classe, nada muda
    sem_classe = re.findall(r"(?m)^\.(cartao|case|perguntas__lista|formulario|servicos__ajuda)\s*\{[^}]*backdrop-filter", self.css)
    self.assertEqual(sem_classe, [])
    # a regra antiga que deixava o texto das caixas escuro saiu
    self.assertNotIn("color: var(--cor-texto); }", self.regra(".fundo-continuo .servicos__ajuda"))

def test_janelas_dos_servicos_continuam_brancas(self):
    self.assertNotIn(".fundo-continuo .painel", self.css)
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `python -m unittest testes.test_site.TestPaineisDeVidro -v`
Expected: FAIL em `test_todas_as_caixas_sao_vidro` e `test_vidro_tem_reserva_sem_desfoque` (a regra/`@supports` não existe).

- [ ] **Step 3: Escrever o bloco "Caixas de vidro" no CSS**

Uma regra com os 5 seletores e os valores das Global Constraints (`background`, `-webkit-backdrop-filter`, `backdrop-filter`, `border`, `border-top`, `border-radius`). Comentário em português acima explicando a regra "o que a pessoa lê em grupo ou clica fica numa caixa de vidro". Depois o `@supports not (...)` com os mesmos 5 seletores e `background: rgba(11, 27, 51, 0.88)`. Apagar a regra antiga de `color: var(--cor-texto)`. A regra `.vivo--claro .perguntas__lista` (fundo branco do painel de perguntas) perde para a nova porque `.fundo-continuo .perguntas__lista` vem depois e tem o mesmo peso: conferir no navegador que o painel ficou escuro.

- [ ] **Step 4: Rodar e ver passar**

Run: `python -m unittest discover -s testes -v`
Expected: todos OK (48 antigos + 4 novos).

- [ ] **Step 5: Commit**

```bash
git add site/css/estilo.css testes/test_site.py
git commit -m "feat: caixas do site em vidro escuro"
```

### Task 2: Texto, botões e detalhes dentro do vidro

**Files:**
- Modify: `site/css/estilo.css` (continua o bloco "Caixas de vidro" da Task 1)
- Test: `testes/test_site.py` (mais testes em `TestPaineisDeVidro`)

**Interfaces:**
- Consumes: `TestPaineisDeVidro.CAIXAS`, `self.css`, `self.regra(seletor)` da Task 1.

- [ ] **Step 1: Escrever os testes que falham**

```python
def test_texto_claro_dentro_do_vidro(self):
    claros = {
        ".fundo-continuo .cartao p": "var(--cor-texto-claro)",
        ".fundo-continuo .case dd": "var(--cor-texto-claro)",
        ".fundo-continuo .case__ramo": "var(--cor-texto-claro)",
        ".fundo-continuo .perguntas__lista details p": "var(--cor-texto-claro)",
        ".fundo-continuo .servicos__ajuda p": "var(--cor-texto-claro)",
        ".fundo-continuo .cartao .cartao__dor": "var(--cor-branco)",
        ".fundo-continuo .cartao__dica": "var(--cor-branco)",
        ".fundo-continuo .servicos__ajuda strong": "var(--cor-branco)",
    }
    for seletor, cor in claros.items():
        self.assertIn("color: " + cor, self.regra(seletor), seletor)
    for caixa in self.CAIXAS:
        self.assertIn("color: var(--cor-branco)", self.regra(caixa), caixa)

def test_vistos_e_divisorias_no_vidro(self):
    self.assertIn("var(--cor-verde)", self.regra(".fundo-continuo .lista-check li::before"))
    self.assertIn("rgba(255, 255, 255, 0.12)", self.regra(".fundo-continuo .perguntas__lista details"))
    icone = self.regra(".fundo-continuo .servicos__ajuda-icone")
    self.assertIn("rgba(255, 255, 255, 0.1)", icone)
    self.assertIn("var(--cor-verde)", icone)

def test_botao_de_contorno_no_vidro(self):
    hover = self.regra(".fundo-continuo .cartao .botao--contorno:hover")
    self.assertIn("var(--cor-branco)", hover)          # preenche de branco
    self.assertIn("color: var(--cor-azul-noite)", hover)  # texto não some
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `python -m unittest testes.test_site.TestPaineisDeVidro -v`
Expected: FAIL nos 3 testes novos.

- [ ] **Step 3: Escrever as regras de texto no CSS**

Nas 5 caixas, acrescentar `color: var(--cor-branco)` à regra da Task 1. Regras novas com os seletores e cores do teste. A borda das perguntas: `border-color: rgba(255, 255, 255, 0.12)` em `.fundo-continuo .perguntas__lista details` (as bordas de cima e de baixo já existem). O visto: `border-color: var(--cor-verde)` em `.fundo-continuo .lista-check li::before`. O hover do botão de contorno: cobrir também `.fundo-continuo .case .botao--contorno:hover` na mesma regra, com `background` e `border-color` em `var(--cor-branco)` e `color: var(--cor-azul-noite)`. Os campos do formulário e a arte dos serviços não mudam.

- [ ] **Step 4: Rodar todos os testes**

Run: `python -m unittest discover -s testes -v` e `node --test testes/whatsapp.test.js`
Expected: tudo OK.

- [ ] **Step 5: Conferir no navegador**

Capturas com o Edge sem janela, em janela 1280×900, subindo o conteúdo com `#conteudo{margin-top:-Npx}` numa cópia em pasta de rascunho (rolar a página não funciona no modo sem janela), nas posições dos serviços, do projeto, das perguntas e do contato; e uma captura em 492 px de largura (o menor que o Edge sem janela desenha). Conferir: nenhum texto cinza-escuro sobrando dentro de uma caixa, perguntas legíveis com a rede atrás, campos do formulário visíveis.

- [ ] **Step 6: Commit**

```bash
git add site/css/estilo.css testes/test_site.py
git commit -m "feat: texto claro e detalhes dentro das caixas de vidro"
```
