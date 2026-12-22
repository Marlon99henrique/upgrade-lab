# Ajustes gerais: plano

> Executar com superpowers:executing-plans, na própria sessão (o Marlon aprovou a execução em 2026-12-22).

**Goal:** aplicar o pacote B sem publicar. **Spec:** `docs/superpowers/specs/2026-12-22-ajustes-geral-design.md`
**Stack:** HTML, CSS e JS puros; testes com unittest, node e Playwright (o de navegador é pulado se o Playwright faltar, como no GitHub).

## Global Constraints
- Textos exatamente como no spec. Nenhum preço. Mensagens começam com "Olá! Vi o site da Upgrade Lab".
- `site/prototipos/site-anterior/` usa o mesmo `estilo.css`: não pode mudar de cara.

## Review Focus
- Navegador sem ajuste automático de rolagem (Safari): o link direto ainda chega ao alvo.
- Quem já rolou a página durante a carga não é puxado de volta.
- Link direto para uma aba (#automacao) abre a aba certa.
- Sem JavaScript, o botão do menu ainda abre o WhatsApp.
- Âncora que não existe não dá erro.

### Task 1: Link direto
- [x] `testes/test_navegador.py`: alvo a 60–200 px do topo para #projetos, #contato, #automacao em computador, celular, sem `overflow-anchor` e vindo da Privacidade; rolagem do visitante respeitada; hash inexistente sem erro. Ver falhar.
- [x] `estilo.css`: `scroll-behavior: smooth` só em `html.rolagem-suave`. `main.js`: `iniciarAncora()` realinha uma vez no fim da carga, se a pessoa não mexeu, e depois liga a classe.
- [x] Ver passar; commit.

### Task 2: Textos, menu, balões e rodapé
- [x] Testes: texto novo da dúvida; "O que preciso:"; menu com `data-wa="padrao"`; sem `href="prototipos/"`; contraste dos balões >= 4,5.
- [x] Aplicar em `index.html` e `whatsapp.js`; commit.

### Task 3: Privacidade e Termos
- [x] `site/css/cores-atuais.css` recebe a parte comum do `<style>` do `index.html` (letras, cores, topo, botões, rolagem, rodapé); as três páginas usam o arquivo.
- [x] Testes: arquivo ligado nas três; textos novos dos Termos; commit.

### Task 4: Imagem de compartilhamento
- [x] `gerar_imagens.py` com cores, letras e textos atuais; `og:image` com `?v=2` para o WhatsApp não usar a cópia antiga; commit.

### Task 5: LEIAME, 320 px e conferência
- [x] LEIAME atualizado; medir 320 px; todos os testes; capturas; commit.
