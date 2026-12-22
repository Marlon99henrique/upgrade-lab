# Demo chatbot × agente de IA — plano

**Spec:** docs/superpowers/specs/2026-12-22-demo-chatbot-x-agente-design.md
**Execução:** nativa, nesta sessão (o Marlon disse "pode montar assim").

## Restrições
Sem preço · sem JS mostra "Horários" já respondido · reduzir movimento sem animação · mexer só em `#atendimento`.

### Tarefa 1 — teste
`testes/test_site.py`: `test_demo_atendimento` — HTML tem `class="sv-demo"`, 4 `data-opcao`, os 4 textos de resposta do chatbot, o balão "Tô com dor nas costas", as 2 legendas; `js/sv-demo.js` carregado com defer, contém `prefers-reduced-motion` e não usa `innerHTML`. Rodar: falha.

### Tarefa 2 — HTML + CSS
Trocar `.sv-topo__visual` da aba por texto em largura cheia; inserir `.sv-demo` (2 celulares) entre `.sv-topo` e `.sv-tipos`. Respostas do chatbot em `<template>`/atributos `data-resposta`; no HTML inicial, a troca "Horários" já está visível (sem JS).

### Tarefa 3 — JS `js/sv-demo.js`
Ao ligar: limpa a troca inicial, deixa só a saudação. Clique em `[data-opcao]` → acrescenta balão do cliente (texto do botão) + balão do bot (resposta) com `textContent`, rola a área do chat para o fim. Animação leve só sem reduzir movimento.

### Tarefa 4 — conferir e salvar
Capturas 1366 e 390, clique nas 4 opções, sem JS; `python -m unittest discover -s testes` e `node --test testes/`; commit local (sem publicar).
