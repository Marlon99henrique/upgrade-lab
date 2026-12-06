# Site da Upgrade Lab — Plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** construir o site estático de página única da Upgrade Lab (+ privacidade e termos), pronto para publicar no Cloudflare Pages e para servir de modelo aos sites de clientes.

**Arquitetura:** HTML + CSS + JS puro, sem build e sem bibliotecas. O site publicável fica todo em `site/`; documentação, testes e scripts ficam fora dela (o `docs/` tem preços internos e **nunca** pode ser publicado). JS em scripts clássicos com `defer` (não módulos), para funcionar também abrindo o `index.html` direto do disco.

**Ferramentas:** HTML5, CSS (variáveis), JavaScript (ES2020, sem dependências). Testes: Python 3.12 `unittest` + `html.parser` (estrutura e regras do HTML) e Node LTS `node --test` (funções do WhatsApp), ambos **sem pacotes externos**. Pillow só no script de gerar imagens.

**Spec:** `docs/superpowers/specs/2026-12-06-site-upgrade-lab-design.md` — leia antes de qualquer tarefa.

## Restrições globais

- Todo texto visível em português do Brasil, simples, sem jargão ("chatbot", "API", "SEO", "landing page" proibidos no texto visível).
- **Nenhum preço** no site: proibido `R$`, "adesão", "a partir de" em `site/**`.
- **Nada inventado:** nenhum depoimento, cliente, número ou resultado. Placeholders entre colchetes: `[NUMERO]`, `[NOME]`, `[EMAIL]`, `[INSTAGRAM]`, `[NOME/CPF ou CNPJ]`, `[FORNECEDOR DE IA — A CONFIRMAR]`, `[A CONFIRMAR]`, `[AGUARDANDO PRIMEIROS CLIENTES]`.
- Não citar iFood.
- Slogan exato: `Testado, medido, melhorado.`
- Cores exatas: azul-noite `#0B1B33`, laranja `#FF8A2B`, verde `#2ED3A0`, fundo `#F7F8FB`, texto `#1A2233`, cinza `#55607A`, WhatsApp `#25D366`. Texto sobre laranja sempre azul-noite.
- Fontes locais: Sora 600/700 (títulos), Inter 400/600 (texto), `.woff2`, `font-display: swap`. Proibido `fonts.googleapis.com`.
- Mobile-first a partir de 360px; texto ≥ 16px; áreas de toque ≥ 44px; foco visível; um único `<h1>`.
- Sem cookies, sem analytics, sem formulário que envie a servidor.
- Domínio canônico: `https://upgradelabdf.com.br/`.
- Código comentado em português (o dono está aprendendo).
- Commits locais apenas (sem push), terminando com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Foco da revisão

1. **Número com formatação** (`(61) 99999-9999`, `+55 61 9...`, `5561...`) → link `wa.me` correto, sem `55` duplicado. Teste na Tarefa 2.
2. **Formulário com acentos, emoji, `&`, `?`, ou só espaços** → mensagem codificada certa; campo opcional vazio some da mensagem; nome/negócio só com espaços é recusado. Teste na Tarefa 2.
3. **JS falhou ou desligado** → todo botão de WhatsApp continua funcionando (href de reserva), perguntas frequentes abrem (`<details>`), portfólio continua escondido. Teste na Tarefa 3 (e reforço na 5).
4. **Celular de 360px** → o botão flutuante não cobre o botão "Enviar" do formulário nem os links do rodapé. Verificação na Tarefa 6.
5. **Pessoa com "reduzir movimento" ativado** → a conversa da demonstração aparece inteira, sem animação. Verificação na Tarefa 5.

---

## Estrutura de arquivos

```
.gitignore
LEIAME.md                       ← guia do dono (Tarefa 8)
site/                           ← SÓ ISSO é publicado
  index.html
  privacidade.html
  termos.html
  robots.txt
  sitemap.xml
  css/cores-e-fontes.css        ← variáveis + @font-face (trocar por cliente)
  css/estilo.css                ← layout e componentes
  js/config.js                  ← CONFIG (número, mensagens, flags)
  js/whatsapp.js                ← funções puras de link/mensagem
  js/main.js                    ← liga tudo na página
  fonts/sora-600.woff2 sora-700.woff2 inter-400.woff2 inter-600.woff2
  img/logo.svg favicon.svg apple-touch-icon.png og-image.png foto-placeholder.svg
testes/
  test_site.py                  ← regras do HTML/CSS (Python)
  whatsapp.test.js              ← funções do WhatsApp (Node)
scripts/
  gerar_imagens.py              ← gera og-image.png e apple-touch-icon.png
```

Comandos de teste (rodar da raiz do projeto):
- `python -m unittest discover -s testes -v`
- `node --test testes/`

---

### Tarefa 1: Repositório, estrutura, cores e fontes

**Arquivos:**
- Criar: `.gitignore`, `site/css/cores-e-fontes.css`, `site/fonts/*.woff2`, `testes/test_site.py`

**Interfaces:**
- Produz: variáveis CSS `--cor-azul-noite`, `--cor-laranja`, `--cor-verde`, `--cor-fundo`, `--cor-texto`, `--cor-cinza`, `--cor-whatsapp`, `--fonte-titulo` (`'Sora', system-ui, sans-serif`), `--fonte-texto` (`'Inter', system-ui, sans-serif`), espaçamentos `--espaco-1`…`--espaco-6`, `--raio`, `--largura-max` (1120px).
- Produz: em `testes/test_site.py`, os helpers `SITE` (Path de `site/`), `ler(caminho_relativo) -> str` e `analisar(caminho_relativo) -> Pagina` (subclasse de `HTMLParser` que guarda lista de `(tag, attrs_dict)` em `.tags`, texto visível em `.texto` e comentários em `.comentarios`). As tarefas seguintes acrescentam classes de teste nesse arquivo.

- [ ] **Passo 1: Preparar o ambiente.** `git init` na raiz; `.gitignore` com `__pycache__/`, `*.pyc`, `.DS_Store`, `Thumbs.db`. Confirmar `node --version`; se não existir, **pedir permissão ao dono** e instalar com `winget install OpenJS.NodeJS.LTS` (é uma ferramenta de desenvolvimento, não vai para o site).

- [ ] **Passo 2: Escrever o teste que falha** (`testes/test_site.py`, classe `TestCoresEFontes`):
  - `test_cores_exatas`: cada variável acima existe em `cores-e-fontes.css` com o hex exato da seção Restrições (comparar em minúsculas).
  - `test_fontes_locais_existem`: cada `url(...)` dentro de `@font-face` aponta para arquivo existente em `site/fonts/`; são exatamente os 4 arquivos; todo `@font-face` tem `font-display: swap`.

- [ ] **Passo 3: Rodar** `python -m unittest discover -s testes -v` → FALHA (arquivo CSS não existe).

- [ ] **Passo 4: Implementar.** Baixar as fontes (subconjunto latin, que cobre ã/ç/é):
  `https://cdn.jsdelivr.net/fontsource/fonts/sora@latest/latin-600-normal.woff2` (e `-700-`), `https://cdn.jsdelivr.net/fontsource/fonts/inter@latest/latin-400-normal.woff2` (e `-600-`), salvando como `sora-600.woff2` etc. Escrever `cores-e-fontes.css` com `:root` + 4 `@font-face`, cada bloco comentado ("troque aqui para o cliente").

- [ ] **Passo 5: Rodar os testes** → PASSA.

- [ ] **Passo 6: Commit** `chore: estrutura do projeto, cores e fontes`.

---

### Tarefa 2: Configuração e funções do WhatsApp

**Arquivos:**
- Criar: `site/js/config.js`, `site/js/whatsapp.js`, `testes/whatsapp.test.js`

**Interfaces:**
- Produz `CONFIG` (global em `config.js`; no fim, `if (typeof module !== 'undefined') module.exports = CONFIG;`):
  ```js
  const CONFIG = {
    geral: {          // vale para qualquer site (cliente troca aqui)
      nomeEmpresa: 'Upgrade Lab',
      whatsapp: '[NUMERO]',     // DDD + número, ex.: '61999999999'
      email: '[EMAIL]',
      instagram: '[INSTAGRAM]',
    },
    mensagens: {      // chave = valor de data-wa no HTML
      padrao, hero, flutuante, sites, marketing, whatsappIA, pacote, demo, final
    },
    upgradeLab: {     // só para o site da Upgrade Lab
      demoAoVivo: false,
      mostrarPortfolio: false,
    },
  };
  ```
  Textos das mensagens: curtos, em 1ª pessoa do visitante, ex. `sites: 'Olá! Vim pelo site e quero saber sobre um site para o meu negócio.'`
- Produz em `whatsapp.js` (globais no navegador; `module.exports = { limparNumero, montarLinkWhatsApp, montarMensagemFormulario }` no Node):
  - `limparNumero(numero: string) -> string` — só dígitos; se tiver 12–13 dígitos começando com `55`, mantém; senão prefixa `55`. Sem dígitos → retorna `'55' + numero` sem mexer (placeholder `[NUMERO]` continua visível).
  - `montarLinkWhatsApp(numero: string, mensagem: string) -> string` — `https://wa.me/${limparNumero(numero)}?text=${encodeURIComponent(mensagem)}`.
  - `montarMensagemFormulario({ nome, negocio, precisa }) -> string | null` — `trim` em tudo; `null` se `nome` ou `negocio` ficarem vazios; formato: `Olá! Meu nome é ${nome} e tenho ${negocio}.` + (se `precisa`) ` Preciso de: ${precisa}`.

- [ ] **Passo 1: Escrever os testes que falham** (`testes/whatsapp.test.js`, `node:test` + `node:assert/strict`):
  - `limparNumero('(61) 99999-9999') === '5561999999999'`
  - `limparNumero('+55 61 99999-9999') === '5561999999999'`
  - `limparNumero('5561999999999') === '5561999999999'`
  - `limparNumero('61 3333-4444') === '556133334444'` (fixo, 10 dígitos)
  - `limparNumero('[NUMERO]') === '55[NUMERO]'`
  - `montarLinkWhatsApp('61999999999', 'Olá & tchau? 🚀')` === `'https://wa.me/5561999999999?text=' + encodeURIComponent('Olá & tchau? 🚀')`
  - `montarMensagemFormulario({ nome: ' Ana ', negocio: 'loja de celular', precisa: '' })` === `'Olá! Meu nome é Ana e tenho loja de celular.'`
  - com `precisa: 'site'` termina em `' Preciso de: site'`
  - `montarMensagemFormulario({ nome: '   ', negocio: 'x', precisa: '' }) === null` e idem para `negocio` vazio
  - `test_chaves_data_wa_existem`: lê `site/index.html` **se existir**, extrai todo `data-wa="(\w+)"` e confere que cada chave existe em `CONFIG.mensagens` (passa vazio até a Tarefa 3).

- [ ] **Passo 2: Rodar** `node --test testes/` → FALHA (módulos não existem).

- [ ] **Passo 3: Implementar** `config.js` e `whatsapp.js` com as assinaturas acima, comentados.

- [ ] **Passo 4: Rodar** `node --test testes/` → PASSA.

- [ ] **Passo 5: Commit** `feat: configuração e links do WhatsApp`.

---

### Tarefa 3: Página base — cabeçalho SEO, topo, hero, botão flutuante

**Arquivos:**
- Criar: `site/index.html`, `site/css/estilo.css`, `site/js/main.js`
- Modificar: `testes/test_site.py`

**Interfaces:**
- Consome: `CONFIG`, `montarLinkWhatsApp` (Tarefa 2); variáveis CSS (Tarefa 1).
- Produz (convenções que as tarefas 4–6 seguem):
  - Todo botão de WhatsApp: `<a data-wa="CHAVE" href="https://wa.me/55[NUMERO]?text=..." target="_blank" rel="noopener">` — o `href` é a reserva sem JS.
  - Cada seção envolvida por `<!-- ===== SEÇÃO: NOME ===== -->` … `<!-- ===== FIM: NOME ===== -->`.
  - Classes: `.secao`, `.secao--escura`, `.container`, `.botao` (laranja, texto azul-noite), `.botao--contorno`, `.cartao`.
  - `main.js`: `document.addEventListener('DOMContentLoaded', iniciar)`; `iniciar()` chama `aplicarLinksWhatsApp()`, `iniciarMenu()`, `iniciarDemo()`, `iniciarPortfolio()`, `iniciarFormulario()`, `preencherAno()`. **Cada função sai em silêncio se seu elemento não existir** (é o que permite apagar seções no site do cliente). Nesta tarefa, implementar só `aplicarLinksWhatsApp` e `iniciarMenu`; as outras ficam vazias com comentário "Tarefa N".
  - Ordem dos scripts no fim do `<head>`: `config.js`, `whatsapp.js`, `main.js`, todos com `defer`, **sem** `type="module"`.

- [ ] **Passo 1: Escrever os testes que falham** (classe `TestIndexBase`):
  - `test_lang`: `<html lang="pt-BR">`.
  - `test_um_h1`: exatamente 1 `<h1>`.
  - `test_head_seo`: `<title>` e `meta[name=description]` contêm "Brasília"; existem `og:title`, `og:description`, `og:image` (termina em `og-image.png`), `og:url`, `twitter:card`; `link[rel=canonical]` = `https://upgradelabdf.com.br/`; `meta[name=viewport]`.
  - `test_jsonld`: `script[type="application/ld+json"]` faz `json.loads`, `@type` = `ProfessionalService`, tem `name` = `Upgrade Lab`, `areaServed` contendo "Brasília", `url`, `telephone`.
  - `test_slogan`: texto contém `Testado, medido, melhorado.`
  - `test_links_whatsapp_tem_reserva`: todo `a[data-wa]` tem `href` começando com `https://wa.me/55`, `target="_blank"` e `rel` contendo `noopener`; existe pelo menos um com `data-wa="flutuante"` e um com `data-wa="hero"`.
  - `test_scripts_classicos`: nenhum `<script type="module">`; `config.js`, `whatsapp.js`, `main.js` nessa ordem, todos com `defer`.
  - `test_marcadores_de_secao`: para cada `SEÇÃO: X` existe `FIM: X` depois dele.
  - `test_sem_google_fonts`: `fonts.googleapis` ausente em todos os `site/*.html`.

- [ ] **Passo 2: Rodar** `python -m unittest discover -s testes -v` → FALHA.

- [ ] **Passo 3: Implementar.** `index.html` com `<head>` completo (title ex.: "Upgrade Lab | Sites, anúncios e WhatsApp com IA em Brasília"), pré-carregamento de `sora-700.woff2`, favicon/apple-touch (arquivos chegam na Tarefa 7), seção TOPO (`id="topo"`: logo, menu Serviços/Como funciona/Demonstração/Perguntas com botão abre/fecha `aria-expanded` no celular, botão "Chamar no WhatsApp") e seção INÍCIO (`id="inicio"`: `<h1>`, subtítulo dizendo site + anúncios + WhatsApp que atende sozinho, botão `data-wa="hero"`, slogan). Botão flutuante `data-wa="flutuante"` com `aria-label`, fundo `--cor-whatsapp`, ícone e contorno azul-noite. `estilo.css` mobile-first (base 360px, `@media (min-width: 768px)` e `(min-width: 1024px)`), `:focus-visible` visível, `scroll-behavior: smooth` só sem `prefers-reduced-motion`, `scroll-margin-top` nas seções por causa do topo fixo.

- [ ] **Passo 4: Rodar os dois comandos de teste** → PASSA.

- [ ] **Passo 5: Conferir no navegador.** Em `site/`, `python -m http.server 8000`; abrir `http://localhost:8000`, modo celular 360px: menu abre/fecha, botões abrem `wa.me` com a mensagem certa. Também abrir o `index.html` direto do disco (duplo clique) e confirmar que os botões funcionam.

- [ ] **Passo 6: Commit** `feat: topo, hero e botão flutuante`.

---

### Tarefa 4: Seções de conteúdo — problema, serviços, como funciona, sobre, perguntas

**Arquivos:**
- Modificar: `site/index.html`, `site/css/estilo.css`, `site/js/config.js` (só se faltar mensagem), `testes/test_site.py`

**Interfaces:**
- Consome: convenções da Tarefa 3.
- Ids das seções: `problema`, `servicos`, `como-funciona`, `sobre`, `perguntas`.

- [ ] **Passo 1: Escrever os testes que falham** (classe `TestConteudo`):
  - `test_ids_secoes`: os 5 ids existem, cada um com marcadores SEÇÃO/FIM.
  - `test_servicos`: em `#servicos` há 3 `.cartao`, com `data-wa` `sites`, `marketing`, `whatsappIA`, mais um botão `data-wa="pacote"`.
  - `test_como_funciona`: 4 passos (`<ol>` com 4 `<li>`), e o texto da página contém "10 dias".
  - `test_perguntas`: `#perguntas` tem exatamente 6 `<details>`; os `<summary>` contêm, nesta ordem, "Quanto custa", "Quanto tempo", "oficial", "trocar meu número", "fidelidade", "só uma parte".
  - `test_sem_preco_nem_ifood`: em todos os `site/**/*.html` e `site/js/*.js`, nenhuma ocorrência (sem diferenciar maiúsculas) de `R$`, `adesão`, `a partir de`, `ifood`, `chatbot`, `landing page`.
  - `test_sobre_placeholders`: `#sobre` contém `[NOME]` e uma `<img>` com `alt` não vazio apontando para `img/foto-placeholder.svg`.

- [ ] **Passo 2: Rodar** os testes Python → FALHA.

- [ ] **Passo 3: Implementar** as seções seguindo a seção 8 do spec (itens 3, 4, 5, 9, 10). Textos das respostas das perguntas: usar **os fatos** da seção 8.10 do spec, com redação livre. "Quem está por trás": exatamente os fatos do spec (celular desde 2010; 5 anos e meio em loja de celular fazendo de tudo; Ciência de Dados; iniciação científica júnior na Universidade Católica de Brasília, 4 aprovados de 10). Ícones em SVG inline com `aria-hidden="true"`. Seção "problema" em fundo claro, "serviços" alternando, "como funciona" em `.secao--escura`.

- [ ] **Passo 4: Rodar** os dois comandos de teste → PASSA.

- [ ] **Passo 5: Commit** `feat: seções de conteúdo e perguntas frequentes`.

---

### Tarefa 5: Demonstração e portfólio escondido

**Arquivos:**
- Modificar: `site/index.html`, `site/css/estilo.css`, `site/js/main.js`, `testes/test_site.py`

**Interfaces:**
- Consome: `CONFIG.upgradeLab.demoAoVivo`, `CONFIG.upgradeLab.mostrarPortfolio`.
- Produz: `iniciarDemo()` e `iniciarPortfolio()` em `main.js`.
- Marcação: `#demonstracao` contém `.demo-celular` com `<ol class="demo-chat">` de mensagens `<li class="msg msg--cliente|msg--robo">`; botão `data-wa="demo"` com `[data-demo-botao]`. `#resultados` com atributo `hidden` e cartões `.case`.

- [ ] **Passo 1: Escrever os testes que falham** (classe `TestDemoEPortfolio`):
  - `test_demo_rotulo`: `#demonstracao` contém o texto `Exemplo de conversa`.
  - `test_demo_mensagens_no_html`: `.demo-chat` tem ≥ 6 `<li>` já no HTML (sem JS a conversa aparece inteira), alternando cliente/robô, sobre um pedido de orçamento de pintura de um cliente fictício.
  - `test_portfolio_escondido`: a seção `#resultados` tem o atributo `hidden`; contém `[AGUARDANDO PRIMEIROS CLIENTES]`; nenhum dígito seguido de `%` nem `+` seguido de dígito dentro dela (nada de números de resultado).

- [ ] **Passo 2: Rodar** os testes Python → FALHA.

- [ ] **Passo 3: Implementar.**
  - `iniciarDemo()`: se `demoAoVivo`, troca o texto de `[data-demo-botao]` para "Teste você mesmo". Se `matchMedia('(prefers-reduced-motion: reduce)')` → não anima (tudo visível). Senão, adiciona a classe `demo--animando` (CSS esconde as mensagens) e, quando a seção entra na tela (`IntersectionObserver`, uma vez), revela uma mensagem a cada ~900 ms.
  - `iniciarPortfolio()`: se `mostrarPortfolio`, remove `hidden` de `#resultados`.
  - Cartão `.case` modelo: negócio, ramo, desafio, o que foi feito, "antes" e "depois" — tudo `[AGUARDANDO PRIMEIROS CLIENTES]`.

- [ ] **Passo 4: Rodar** os dois comandos de teste → PASSA.

- [ ] **Passo 5: Conferir no navegador:** a conversa anima ao rolar; com "reduzir movimento" (DevTools → Rendering → `prefers-reduced-motion: reduce`) aparece inteira e parada; mudando `demoAoVivo: true` o botão vira "Teste você mesmo"; mudando `mostrarPortfolio: true` a seção aparece. Voltar as duas para `false`.

- [ ] **Passo 6: Commit** `feat: demonstração animada e portfólio escondido`.

---

### Tarefa 6: Contato com formulário, rodapé e páginas legais

**Arquivos:**
- Modificar: `site/index.html`, `site/css/estilo.css`, `site/js/main.js`, `testes/test_site.py`
- Criar: `site/privacidade.html`, `site/termos.html`

**Interfaces:**
- Consome: `montarMensagemFormulario`, `montarLinkWhatsApp`, `CONFIG.geral`.
- Produz: `iniciarFormulario()` e `preencherAno()` em `main.js`.
- Formulário: `<form id="form-contato">` com `#campo-nome` (required), `#campo-negocio` (required), `#campo-precisa` (opcional, textarea), `.form-erro` com `aria-live="polite"`.

- [ ] **Passo 1: Escrever os testes que falham** (classe `TestContatoELegais`):
  - `test_form_labels`: cada `input`/`textarea` do formulário tem `<label for>` correspondente; nome e negócio têm `required`; o `<form>` **não** tem `action` nem `method="post"`.
  - `test_rodape`: o rodapé tem links para `privacidade.html` e `termos.html`, o slogan, `Brasília-DF`, `[EMAIL]`, `[INSTAGRAM]` e um `<span data-ano>`.
  - `test_paginas_legais`: `privacidade.html` e `termos.html` existem, `lang="pt-BR"`, 1 `<h1>`, usam `css/cores-e-fontes.css` e `css/estilo.css`, têm link de volta para `index.html`; `privacidade.html` contém `[NOME/CPF ou CNPJ]`, `[FORNECEDOR DE IA — A CONFIRMAR]`, a palavra "LGPD" e diz que o formulário só abre o WhatsApp.
  - `test_links_externos_seguros`: em todas as páginas, todo `a[target=_blank]` tem `rel` com `noopener`.

- [ ] **Passo 2: Rodar** os testes Python → FALHA.

- [ ] **Passo 3: Implementar.**
  - `iniciarFormulario()`: no `submit`, `preventDefault`; monta a mensagem; se `null`, mostra "Preencha seu nome e o tipo do seu negócio." em `.form-erro` e foca o primeiro campo vazio; senão, `window.location.href = montarLinkWhatsApp(CONFIG.geral.whatsapp, mensagem)` (abre o app no celular sem bloqueio de pop-up).
  - Seção CONTATO (`id="contato"`, `.secao--escura`): chamada curta, formulário, botão direto `data-wa="final"`.
  - Rodapé conforme o spec, seção 8.12; `preencherAno()` coloca o ano atual em `[data-ano]`.
  - `privacidade.html` e `termos.html`: mesmo topo simplificado e rodapé; conteúdo conforme a seção 9 do spec (Páginas legais); linguagem clara.
  - Garantir espaço no fim da página (`padding-bottom` no rodapé ≥ altura do botão flutuante + margem) para o flutuante não cobrir nada.

- [ ] **Passo 4: Rodar** os dois comandos de teste → PASSA.

- [ ] **Passo 5: Conferir no navegador em 360px:** enviar o formulário vazio mostra o erro; preenchido com "João & Cia 🚀" abre `wa.me` com o texto certo; rolando até o fim, o botão flutuante não cobre o "Enviar" nem os links do rodapé.

- [ ] **Passo 6: Commit** `feat: formulário de contato, rodapé e páginas legais`.

---

### Tarefa 7: Imagens, robots e sitemap

**Arquivos:**
- Criar: `site/img/logo.svg`, `site/img/favicon.svg`, `site/img/foto-placeholder.svg`, `scripts/gerar_imagens.py`, `site/img/og-image.png`, `site/img/apple-touch-icon.png`, `site/robots.txt`, `site/sitemap.xml`
- Modificar: `testes/test_site.py`

**Interfaces:**
- Consome: cores e fontes da Tarefa 1; referências a imagens criadas nas Tarefas 3–6.

- [ ] **Passo 1: Escrever os testes que falham** (classe `TestArquivos`):
  - `test_referencias_locais_existem`: em todas as páginas, todo `href`/`src` local (que não começa com `http`, `#`, `mailto:`, `tel:`) aponta para arquivo existente em `site/`; idem para todo `url(...)` dos dois CSS.
  - `test_imagens_com_alt`: toda `<img>` tem atributo `alt`.
  - `test_og_image`: `og-image.png` existe e tem 1200×630 (ler largura/altura do cabeçalho PNG: bytes 16–24, `struct.unpack('>II', ...)`); `apple-touch-icon.png` é 180×180.
  - `test_robots_sitemap`: `robots.txt` contém `Sitemap: https://upgradelabdf.com.br/sitemap.xml`; `sitemap.xml` é XML válido (`xml.etree`) e lista as 3 páginas com o domínio canônico.

- [ ] **Passo 2: Rodar** os testes Python → FALHA.

- [ ] **Passo 3: Implementar.**
  - `logo.svg`: logotipo provisório de texto "Upgrade Lab" (Sora não fica embutida no SVG: usar `<text>` com `font-family` da página quando inline, ou desenhar o texto como caminhos). Detalhe de identidade em laranja (degrau que sobe). Com `<title>` para acessibilidade.
  - `favicon.svg`: monograma "U" ou o degrau, azul-noite + laranja.
  - `foto-placeholder.svg`: silhueta neutra com o texto "[FOTO]".
  - `scripts/gerar_imagens.py`: com Pillow (`pip install pillow` se faltar; só para desenvolvimento) gera `og-image.png` 1200×630 (fundo `#0B1B33`, "Upgrade Lab" + slogan + "Sites, anúncios e WhatsApp com IA em Brasília", destaque laranja) e `apple-touch-icon.png` 180×180. Usar a Sora TTF de `https://github.com/google/fonts/raw/main/ofl/sora/Sora%5Bwght%5D.ttf` baixada para uma pasta temporária (não commitar a TTF).
  - `robots.txt` e `sitemap.xml`.

- [ ] **Passo 4: Rodar** os dois comandos de teste → PASSA.

- [ ] **Passo 5: Commit** `feat: logo provisório, imagens de compartilhamento, robots e sitemap`.

---

### Tarefa 8: LEIAME do dono e verificação final

**Arquivos:**
- Criar: `LEIAME.md`
- Modificar: `testes/test_site.py`

- [ ] **Passo 1: Escrever o teste que falha** (classe `TestLeiame`): `LEIAME.md` existe e tem as seções `## Como ver o site no seu computador`, `## Como publicar no Cloudflare Pages`, `## Como ligar o domínio`, `## Como reaproveitar para um cliente`, `## O que ainda falta preencher`; a última lista todos os placeholders das Restrições globais.

- [ ] **Passo 2: Rodar** → FALHA.

- [ ] **Passo 3: Escrever o `LEIAME.md`** em linguagem simples, passo a passo:
  - ver localmente (extensão Live Server do VS Code ou `python -m http.server` dentro de `site/`);
  - rodar os testes (os dois comandos);
  - publicar: Cloudflare Pages → envio direto da pasta **`site/`** (ou via GitHub com "diretório de saída" = `site`), **nunca a raiz** (o `docs/` tem preços internos);
  - ligar o domínio `upgradelabdf.com.br` (registro.br → servidores DNS da Cloudflare);
  - reaproveitar para um cliente: copiar `site/`, trocar `cores-e-fontes.css`, `config.js`, `img/`, textos do `index.html`; apagar seções inteiras pelos marcadores SEÇÃO/FIM (ex.: Demonstração no site de reformas) e adicionar uma galeria; rodar os testes de novo (alguns testes são específicos da Upgrade Lab e podem ser removidos no projeto do cliente);
  - aviso: as páginas legais são modelo, não aconselhamento jurídico; atualizar a privacidade se adicionar Google Analytics/pixel de anúncios;
  - lista "o que falta preencher" (busca por `[` no projeto).

- [ ] **Passo 4: Rodar** os dois comandos de teste → tudo PASSA.

- [ ] **Passo 5: Verificação final no Chrome** (`python -m http.server` em `site/`): DevTools → Lighthouse → Mobile → Performance e Acessibilidade **≥ 90**. Anotar as notas. Corrigir o que estiver abaixo e repetir. Conferir também em 360px, 768px e 1280px.

- [ ] **Passo 6: Commit** `docs: guia do dono e verificação final`.
