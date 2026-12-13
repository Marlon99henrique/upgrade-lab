# Revisão final do site novo (Task 13)

Data: 2026-12-12. Ramo `site-novo`. Revisor e testador da equipe.

A skill `impeccable` não está instalada nesta máquina. A revisão foi feita com o olhar do revisor, contra a spec (`docs/superpowers/specs/2026-12-12-site-novo-estudio-design.md`), as regras globais, `docs/direcao-de-arte.md` e `docs/usabilidade.md`, com Lighthouse, o `conferir.py` nos três modos e scripts de medição no Chrome.

## Lighthouse (celular)

`npx lighthouse` 13.8.0, modo celular, Chrome local sem janela. Os arquivos JSON ficam em `testes/capturas/` (fora do Git).

| Página | Desempenho | Acessibilidade | Boas práticas | SEO | Maior elemento (LCP) |
|---|---|---|---|---|---|
| Índice, antes | 91 | 96 | 100 | 100 | h1 do topo, 1,7 s |
| **Índice, depois** | **99** | **100** | **100** | **100** | **h1 do topo**, 1,7 s |
| Talude (arquitetura) | 100 | 100 | 100 | 69* | foto do topo, 1,8 s |
| Prumo (serviços) | 99 | 100 | 100 | 69* | foto do topo, 2,2 s |
| Ondalta (catálogo) | 100 | 100 | 100 | 69* | foto do topo, 1,7 s |

\* O SEO dos exemplos fica fora da meta de propósito: eles têm `noindex` (a única nota baixa é "a página pode ser indexada").

- **LCP é o h1 do índice**, mesmo com a montagem das telas (o título não espera a animação).
- **Letra legível (mini-telas de 5 a 7 px):** o Lighthouse 13 não tem mais a checagem `font-size` (saiu do SEO). O SEO do índice deu 100. As letras pequenas ficam só dentro das telas de enfeite, que são `aria-hidden`; o texto de verdade tem 12 px ou mais (legendas) e 16 px no corpo.
- O CLS do índice caiu de 0,179 para 0 (veja "Grave 1").

## Problemas encontrados e o que foi feito

### Grave

1. **O topo pulava 160 px no celular ao terminar de carregar** (CLS 0,179). Sem JS, o menu fica aberto; com JS, ele fechava só quando o `main.js` tirava o `sem-js`, e todo o topo subia. **Corrigido** em `site/css/estilo.css`: com o JavaScript ligado no navegador (`@media (scripting: enabled)`), o menu já nasce fechado. Sem JavaScript (`scripting: none`), o menu continua aberto, como antes. Conferido no Chrome com JS ligado e desligado. Limite: se o `main.js` não carregar de jeito nenhum, o botão "Menu" aparece mas não abre (os links do topo e o rodapé continuam lá).

### Médio

2. **Contraste:** "seusite" na barra da tela de "Como funciona" (#667085 sobre #E4E7EC, 4,0:1) e as lacunas "seu nome" e "sua empresa" na prévia da mensagem (#667085 sobre #E9EFFF, 4,3:1). **Corrigido:** a barra de endereço ficou branca com borda (4,8:1) e as lacunas ficaram em azul royal (6,5:1), com o tracejado embaixo.
3. **A 6ª etapa de "Como funciona" não ficava ativa em 1920×1080:** no fim da seção, a última etapa parava 1 px abaixo do meio da tela. **Corrigido** em `site/js/movimento.js` (`etapaAtiva`): no computador, quando o fim da lista já está na tela, a última etapa é a ativa. Teste novo em `testes/movimento.test.js`. Conferido: em 1920×1080 a tela termina em "cuidado"; em 1366 continua como antes.
4. **LEIAME descrevia o site antigo.** **Reescrito** do zero para o Marlon (seções da Task 13, testes, `conferir.py`, WhatsApp, `mostrarPortfolio`, exemplos, simulador, domínio, créditos, montagem uma vez por aba). Teste `TestLeiame` novo.

### Detalhe

5. **Foco do teclado nas telas do topo:** conferido em 1366×768 e 1920×1080: o contorno das três telas aparece inteiro. Em 1280 px, a tela do catálogo passa 17 px da borda direita de propósito (o topo corta as telas sem criar rolagem), então o lado direito do contorno dela fica cortado; os outros três lados aparecem. **Aceito.**
6. **Vitrine 3D em 1280 px:** `conferir.py` agora passa também em 1280 px. Medido de 900 a 1920 px, com as telas giradas na entrada, no meio e na saída: nenhuma quina sai da tela. **OK.**
7. **Ctrl+clique num produto do catálogo** abria a janela em vez de abrir a ficha em outra aba. **Corrigido** em `catalogo.js` (Ctrl, Shift, Cmd, Alt e botão do meio seguem o link).
8. **Três seções com `class="secao "`** (espaço sobrando). **Corrigido.**
9. **Docs diferentes do código:** a faixa dos exemplos gruda a partir de 720 px (não 600), a limpeza usa a lista `LIMPAR` (não `clearProps: "all"`) e as linhas do topo vão de 0,2 s a 1,4 s com o quadradinho até 1,60 s. **Corrigido** em `docs/direcao-de-arte.md`.
10. **`label-content-name-mismatch` nas telas do topo** (Lighthouse, peso 0): o nome do link ("Ver o site de exemplo de arquitetura") não contém o texto da mini-tela. O conteúdo da tela é enfeite com `aria-hidden`, e o nome diz o que o link faz. **Aceito.**

## Achados adiados das tarefas anteriores

| Tarefa | Achado | Decisão |
|---|---|---|
| 1 | Regra de linhas do título em 320 px (usabilidade × piso de 38 px) | Aceito: o `conferir.py` confirma que o título e o botão cabem em 320 e 360 px. |
| 1 | Texto do `data-wa` ambíguo na direção de arte | Aceito: o LEIAME explica que `data-wa` é o nome da mensagem no `config.js`. |
| 1 | 4 camadas por tela no topo (DOM pesado) | Aceito: desempenho 99, bloqueio 50 ms. |
| 1 | Archivo de ~90 KB no exemplo | Aceito: Talude com desempenho 100. |
| 1 | `test_docs.py` raso | Aceito: os testes do site e o `conferir.py` cobrem o comportamento. |
| 1 | Cor "Dourado" #B8892B do simulador parece âmbar | **Para o Marlon.** |
| 1 | Linhas do topo 1,4 s × 1,60 s | Corrigido na direção de arte (item 9). |
| 1 | `.flutuante[data-escondido]` fora do `movimento-ligado` | Aceito como exceção: o atributo só existe quando o JS o coloca; sem JS o botão nunca some. |
| 1 | Botão flutuante com "reduzir movimento" (usabilidade × direção) | Aceito: vale a direção de arte. |
| 1 | Linha do tempo do celular: ≤ 599 px × "sem ponteiro fino" | Aceito: o código usa a largura; conferido em 320 a 768 px. |
| 2 | Servidor do `conferir.py` sem `try/finally` | Corrigido (`finally` com `shutdown` e `server_close`). |
| 2 | Teste "Inter" pegava qualquer palavra | Corrigido (palavra inteira). |
| 2 | Polígono sem suavização nos ícones (PIL) | Aceito: só a borda inclinada do símbolo, imperceptível em 180 px. |
| 3 | Regex do teste de CSS juntava `@media` ao seletor | Já resolvido na Task 4. |
| 3 | Link "Projetos" das páginas legais | OK: tem `data-depende="projetos"` e some junto com a seção. |
| 3 | Espaço em `class="secao "`, CSS sem uso | Espaço corrigido. CSS sem uso (11 KB, inclui estados de JS): aceito. |
| 4 | Frase "seguimos a LGPD" | **Para o Marlon.** |
| 4 | Teste de preço sem "mil reais" e "$" | Corrigido. |
| 5 | Letra de 5 a 7 px nas mini-telas | Aceito (veja Lighthouse). |
| 5 | Foco cortado nas telas do topo | Conferido (item 5). |
| 5 | Créditos das imagens no LEIAME | Corrigido. |
| 6 | Comentário do `window.open`, -64 px fixo, recorte do teste, prévia `aria-hidden` | Aceito: sem efeito para quem usa. |
| 7 | Faixa presa a partir de 720 px | Docs corrigidos (item 9). Lighthouse dos exemplos rodado. |
| 8 | Exceção de `visualmente-escondido` por substring | Aceito. |
| 8 | Menu sem JS fica aberto depois do toque; `scroll-padding` +330 px fixo | Aceito (limite do modo sem JS). |
| 9 | Ctrl+clique no catálogo | Corrigido (item 7). |
| 9 | Fechar arrastando no fundo, botão fechar não fixo, foco vermelho forte no título, sem teste de DOM | Aceito. |
| 9 | Foto da "Caixa Cubo" parece desenho 3D | **Para o Marlon.** |
| 10 | Aviso do simulador poderia ser `<noscript>`, resumo duplicado, `input`+`change`, `role=group` | Aceito. |
| 11 | Lista `LIMPAR` em vez de "all" | Docs corrigidos (item 9). |
| 11 | Corte × traço, foco depois de âncora interrompida, "reduzir movimento" lido uma vez, medidas no carregamento, teste de transição, aba que abre com `#` | Aceito. |
| 11 | LCP continua sendo o h1 com a montagem | Confirmado no Lighthouse. |
| 12 | Etapa 1 marcada antes de chegar à seção | Aceito (é a etapa inicial). |
| 12 | 1280 px no `conferir.py` | Feito (item 6). |
| 12 | `matchMedia` que engole erro; `assertIn("hidden")` fraco | Aceito. |
| 12 | Tela pisca ao recarregar no meio da seção | Aceito; avisado no LEIAME. |
| 12 | 6ª etapa tarde em 1080 px | Corrigido (item 3). |

## Para o Marlon decidir

1. **Cor "Dourado" do simulador (#B8892B):** é a cor de destaque que o visitante pode escolher para a prévia dele. Fica perto do âmbar/laranja. Não é cor da Upgrade Lab, mas se quiser zero tom alaranjado no site, dá para trocar por outra.
2. **"Seguimos a LGPD"** na resposta sobre segurança dos dados, em Perguntas frequentes (veio do site antigo, que você aprovou). É uma promessa legal: vale confirmar com um contador ou advogado.
3. **Foto da "Caixa Cubo"** no exemplo Ondalta parece um desenho 3D, não uma foto. Se incomodar, trocar por outra do Unsplash (`scripts/preparar_fotos.py`).
4. **Textos de apoio** (Por que site, Serviços, Assinatura, Como funciona, Perguntas) foram escritos pela equipe e esperam a sua leitura.

## Testador: o que foi rodado

- `python -m unittest discover -s testes -v`: OK.
- `node --test testes/`: `fail 0`.
- `python scripts/conferir.py` (normal, `--movimento off` e `--js off`), de 320 a 1920 px, agora com 1280: `Tudo certo.` nos três.
- Capturas olhadas: índice em 390 e 1366, catálogo em 390, vitrine em 1280. Nenhum erro no console.

## Correções finais (2026-12-12)
- "Dourado" #B8892B trocado por "Petróleo" #0E7490 (azul-esverdeado; branco sobre ele dá 5,4:1). Vinho já existia no simulador, por isso não foi repetido.
- Menu do celular agora é nativo (atributo popover): abre e fecha sem o main.js.
