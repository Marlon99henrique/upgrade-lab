# Novo foco dos serviços: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar marketing digital por automações sob medida e reposicionar a página para "tecnologia para pequenas empresas".

**Architecture:** O site é estático (HTML, CSS e JS sem build). Só mudam textos, um cartão com sua janela, as mensagens do `config.js`, os testes e a imagem de compartilhamento. O CSS e o JS das janelas não mudam.

**Tech Stack:** HTML/CSS/JS puro; testes com Python unittest e `node --test`; Pillow para a imagem.

**Spec:** docs/superpowers/specs/2026-12-07-novo-foco-servicos-design.md

## Global Constraints

- Nenhum preço no site. Não inventar clientes, depoimentos nem números.
- Todo `href` com `data-wa` deve ser igual a `montarLinkWhatsApp(CONFIG.geral.whatsapp, CONFIG.mensagens[chave])`. Para ver os links certos, use `node scripts/mostrar_links.js`.
- Nenhuma menção a anúncios ou marketing em `site/` (só o `<meta>` técnico pode ter "meta").
- Português simples. Slogan "Testado, validado, melhorado." sem mudança.

## Review Focus

- Um `href` reserva desatualizado depois da troca das mensagens: o teste do node pega.
- Restos de "anúncio" nas páginas legais e no rodapé: o novo teste pega.
- Painel novo sem `aria-labelledby` ou sem botão fechar: `TestPaineis` pega.
- A frase de Brasília na descrição do Google continua (teste existente).
- A imagem de compartilhamento gerada de novo com o texto novo.

---

### Task 1: Testes do novo foco

**Files:**
- Modify: `testes/test_site.py`, `testes/whatsapp.test.js`

- [ ] **Step 1:** Em `TestPaineis`, trocar `painel-marketing` → `painel-automacoes` com a chave `automacoes`. Conferir o conteúdo: "PDF", "planilha", "boletos" e "testo". Na lista de chaves de mensagens, trocar `marketing` → `automacoes` (Python e JS).
- [ ] **Step 2:** Criar o teste novo `test_sem_marketing`: o texto limpo de index/privacidade/termos não contém "anúncio" nem "marketing". O hero contém "Tecnologia para pequenas empresas". O index contém "Automações sob medida" e "Que tipo de tarefa dá para automatizar?".
- [ ] **Step 3:** Rodar `python -m unittest discover -s testes` e `node --test testes/`. Expected: FAIL nos testes novos.

### Task 2: Conteúdo novo

**Files:**
- Modify: `site/index.html`, `site/privacidade.html`, `site/termos.html`, `site/js/config.js`, `scripts/gerar_imagens.py`, `LEIAME.md`
- Regenerate: `site/img/og-image.png`

- [ ] **Step 1:** `config.js`: sai `marketing`; entra `automacoes: 'Olá! Vim pelo site e quero automatizar uma tarefa da minha empresa.'`; `pacote` vira "site, atendente de IA e automações".
- [ ] **Step 2:** `index.html`: aplicar os textos da spec (hero, intro, três cartões, painel de automações, pacote, passo 3, perguntas, sobre, title, description, ficha JSON-LD e rodapé). Atualizar os `href` com `mostrar_links.js`.
- [ ] **Step 3:** Rodapé e textos de privacidade e termos sem "anúncios". `LINHA` do gerar_imagens → "Sites, atendente de IA e automações para empresas"; rodar o script.
- [ ] **Step 4:** Rodar as duas suítes. Expected: tudo OK. Conferir as capturas de tela no desktop e no celular, com a janela de automações aberta.
- [ ] **Step 5:** Commit `feat: foco em site, atendente de IA e automações`.
